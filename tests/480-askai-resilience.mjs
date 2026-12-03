#!/usr/bin/env node
/* v55.4.1 Ask-AI resilience + speed suite (Node.js only · no network · no Playwright)
   ตรวจบั๊กที่แก้ใน v55.4.1 hotfix และการเร่งความเร็ว:
   - ทุกคำขอ Gemini มี timeout (AbortController) และมีเพดานเวลารวม 60 วินาที
   - 429/408/5xx/เครือข่าย → retry แบบ exponential backoff + jitter แล้วสลับโมเดลสำรอง (รวมถึง 503 คิวเต็ม)
   - 404/403 → สลับโมเดลทันที · คีย์ผิด (400 API key) → หยุด ไม่ retry
   - streaming: คำตอบไหลออกมาทีละชิ้น (SSE) · ตัดเมื่อคำแรกไม่มาใน 12 วิ / ข้อมูลหยุดไหล 15 วิ
   - คำทักทายตอบจากเครื่องทันที · คำตอบที่เคยถามแล้วดึงจาก cache ในเครื่อง
   - ปุ่ม "ทดสอบ" ในศูนย์ปรับแต่ง กดซ้ำระหว่างรอไม่ได้
   รัน:  node tests/480-askai-resilience.mjs */
import fs from 'node:fs';
import vm from 'node:vm';

let pass = 0, fail = 0;
function ok(name, cond, detail = '') {
  if (cond) { pass++; console.log(`  PASS  ${name}`); }
  else { fail++; console.error(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
}

const flush = () => new Promise(r => setImmediate(r));
const OVERLOAD = { error: { code: 503, message: 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', status: 'UNAVAILABLE' } };
const BAD_KEY = { error: { code: 400, message: 'API key not valid. Please pass a valid API key.', status: 'INVALID_ARGUMENT' } };
const answer = text => ({ candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] });
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const SECOND_MODEL = 'gemini-3.8-flash';
const THIRD_MODEL = 'gemini-4-hydrogen';

/* นาฬิกาปลอม: ควบคุมเวลาเองได้ ไม่ต้องรอจริง */
function makeClock() {
  let now = 0, seq = 0;
  const timers = new Map();
  return {
    now: () => now,
    setTimeout(fn, ms) { const id = ++seq; timers.set(id, { fn, at: now + (Number(ms) || 0) }); return id; },
    clearTimeout(id) { timers.delete(id); },
    fireNext() {
      let bestId = null, best = null;
      for (const [id, t] of timers) if (!best || t.at < best.at) { best = t; bestId = id; }
      if (!best) return false;
      timers.delete(bestId);
      now = Math.max(now, best.at);
      best.fn();
      return true;
    },
    pending: () => timers.size,
  };
}

function makeResponse(status, json) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => (json === undefined ? Promise.reject(new Error('no body')) : Promise.resolve(json)),
  };
}

const abortError = () => { const e = new Error('The operation was aborted'); e.name = 'AbortError'; return e; };
const sse = obj => 'data: ' + JSON.stringify(obj) + '\n\n';
const sseText = (text, finishReason) => sse({ candidates: [{ content: { parts: [{ text }] }, finishReason }] });

/* SSE response ปลอม: ส่งชิ้นข้อมูลตามลำดับผ่าน reader.read() · เคารพ AbortSignal · หยุดค้างได้ (stallAfter) · หน่วงเวลาได้ (delayMs) */
function makeStreamResponse(chunks, { clock, signal, stallAfter, delayMs = 0 } = {}) {
  const enc = new TextEncoder();
  let i = 0;
  return {
    ok: true,
    status: 200,
    body: {
      getReader() {
        return {
          read() {
            if (signal && signal.aborted) return Promise.reject(abortError());
            if (stallAfter != null && i >= stallAfter) {
              return new Promise((_, reject) => { if (signal) signal.addEventListener('abort', () => reject(abortError()), { once: true }); });
            }
            if (i >= chunks.length) return Promise.resolve({ done: true });
            const piece = chunks[i++];
            const value = typeof piece === 'string' ? enc.encode(piece) : piece;
            if (!delayMs) return Promise.resolve({ value, done: false });
            return new Promise((resolve, reject) => {
              const id = clock.setTimeout(() => resolve({ value, done: false }), delayMs);
              if (signal) signal.addEventListener('abort', () => { clock.clearTimeout(id); reject(abortError()); }, { once: true });
            });
          },
          cancel() {},
        };
      },
    },
  };
}

/* fetch ปลอม: บันทึกทุกคำขอ และเคารพ AbortSignal เหมือนของจริง */
function makeFetch(handler) {
  const calls = [];
  const fetch = (url, init) => {
    const model = decodeURIComponent(String(url).split('/models/')[1].split(':')[0]);
    const call = { url, init, model, body: JSON.parse(init.body) };
    calls.push(call);
    return new Promise((resolve, reject) => {
      const signal = init.signal;
      const onAbort = () => reject(abortError());
      if (signal) {
        if (signal.aborted) return onAbort();
        signal.addEventListener('abort', onAbort, { once: true });
      }
      handler(call, resolve, reject);
    });
  };
  return { fetch, calls };
}

/* DOM ปลอมแบบเล็กพอสำหรับลิ้นชักถาม AI */
function makeEl(tag) {
  return {
    tagName: tag, className: '', id: '', hidden: false, open: false, children: [], parentNode: null, _text: '', _html: '',
    appendChild(c) { c.parentNode = this; this.children.push(c); return c; },
    removeChild(c) { this.children = this.children.filter(x => x !== c); c.parentNode = null; },
    remove() { if (this.parentNode) this.parentNode.removeChild(this); },
    querySelector() { return null; },
    setAttribute() {},
    get textContent() { return this._text; },
    set textContent(v) { this._text = String(v); this.children = []; },
    get innerHTML() { return this._html; },
    set innerHTML(v) { this._html = String(v); this.children = []; },
  };
}

function makeCtx({ handler, storage = {}, navigator = { onLine: true } }) {
  const clock = makeClock();
  const { fetch, calls } = makeFetch(handler);
  const store = new Map(Object.entries(storage));
  const out = makeEl('div');
  out.id = 'askAiOut';
  const doc = {
    readyState: 'complete',
    body: makeEl('body'),
    getElementById: id => (id === 'askAiOut' ? out : null),
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    createElement: tag => makeEl(tag),
  };
  const win = {
    document: doc,
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    navigator,
    fetch,
    AbortController,
    TextEncoder,
    TextDecoder,
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    Date: { now: () => clock.now() },
  };
  win.window = win;
  return { win, clock, calls, store, out };
}

/* เดินนาฬิกาปลอมจนกว่า promise จะ settle (หรือหมดรอบ) */
async function settle(promise, clock, maxSteps = 400) {
  let done = false, value, err;
  promise.then(v => { done = true; value = v; }, e => { done = true; err = e; });
  for (let i = 0; i < maxSteps && !done; i++) {
    await flush();
    if (done) break;
    if (!clock.fireNext()) { await flush(); if (!done && clock.pending() === 0) break; }
    await flush();
  }
  await flush();
  if (!done) throw new Error('promise did not settle within ' + maxSteps + ' steps');
  if (err) throw err;
  return value;
}

function loadAskAi(ctx) {
  vm.runInNewContext(fs.readFileSync('learn/ask-ai.js', 'utf8'), ctx.win, { filename: 'learn/ask-ai.js' });
  return ctx.win.TGAT1AskAI;
}

console.log('=== v55.4.1 Ask-AI Resilience & Speed Tests ===');

/* ---------- 1-15: โหมดไม่ stream (TGAT1AskAI.ask) ---------- */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'TEST-KEY' },
    handler: (call, resolve) => resolve(makeResponse(200, answer('พร้อมติว TGAT1 แล้ว'))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('ทดสอบ'), ctx.clock);
  const g = ctx.calls[0].body.generationConfig;
  ok('1) success on first try: exactly 1 request, text + model returned',
    res.ok === true && res.text === 'พร้อมติว TGAT1 แล้ว' && res.model === DEFAULT_MODEL && ctx.calls.length === 1, JSON.stringify(res));
  ok('2) request is well-formed: key header, abort signal, no temperature, fastest model with MINIMAL thinking',
    ctx.calls[0].init.headers['x-goog-api-key'] === 'TEST-KEY' && !!ctx.calls[0].init.signal && /:generateContent$/.test(ctx.calls[0].url) &&
    g.temperature === undefined && g.maxOutputTokens === 512 && g.thinkingConfig.thinkingLevel === 'MINIMAL', JSON.stringify(g));
}

/* 3: 503 แล้วลองซ้ำโมเดลเดิม */
{
  let n = 0;
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { n++; resolve(n === 1 ? makeResponse(503, OVERLOAD) : makeResponse(200, answer('ok'))); },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('3) 503 → retries the same model after backoff (≥1s) and succeeds',
    res.ok && ctx.calls.length === 2 && ctx.calls[0].model === ctx.calls[1].model && ctx.clock.now() >= 1000 && ctx.clock.now() < 2000,
    `calls=${ctx.calls.length} now=${ctx.clock.now()}`);
}

/* 3b: ตอบกลับเป็น HTML (ไม่ใช่ JSON) → ไม่พัง และถือเป็น transient */
{
  let n = 0;
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { n++; resolve(n === 1 ? makeResponse(502) : makeResponse(200, answer('ok'))); },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('3b) non-JSON 502 body → treated as transient, retried, succeeds',
    res.ok && ctx.calls.length === 2, `calls=${ctx.calls.length} ${JSON.stringify(res)}`);
}

/* 4: 503 ซ้ำ → สลับไปโมเดลสำรอง */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(call.model === DEFAULT_MODEL ? makeResponse(503, OVERLOAD) : makeResponse(200, answer('ok from ' + call.model))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('4) overloaded model (503 twice) → falls back to the next model automatically',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 3, `calls=${ctx.calls.length} model=${res.model}`);
}

/* 5: ทุกโมเดล 503 */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeResponse(503, OVERLOAD)),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('5) every model 503 → friendly Thai error, all 3 models tried (2 attempts each)',
    !res.ok && res.status === 503 && /คิวเต็ม/.test(res.error) && res.tried.length === 3 && ctx.calls.length === 6 && /high demand/.test(res.detail),
    `calls=${ctx.calls.length} err=${res.error}`);
}

/* 6: คีย์ผิด → ไม่ retry */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'BAD' },
    handler: (call, resolve) => resolve(makeResponse(400, BAD_KEY)),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('6) invalid key (400) → stops immediately: no retry, no fallback',
    !res.ok && ctx.calls.length === 1 && /คีย์/.test(res.error), `calls=${ctx.calls.length} err=${res.error}`);
}

/* 7: 404 → สลับทันที */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(call.model === DEFAULT_MODEL
      ? makeResponse(404, { error: { message: 'models/' + call.model + ' is not found for API version v1beta' } })
      : makeResponse(200, answer('ok'))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('7) model not found (404) → next model immediately, no backoff',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 2 && ctx.clock.now() === 0, `calls=${ctx.calls.length} now=${ctx.clock.now()}`);
}

/* 8: คำขอค้าง → ตัดที่ 20 วิ แล้วไปโมเดลถัดไป */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { if (call.model !== DEFAULT_MODEL) resolve(makeResponse(200, answer('ok'))); },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('8) hanging request is aborted at 20s and the next model answers',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 2 && ctx.calls[0].init.signal.aborted === true && ctx.clock.now() === 20000,
    `calls=${ctx.calls.length} now=${ctx.clock.now()} model=${res.model}`);
}

/* 8b: headers มาแล้วแต่ body ค้าง → ตัดที่ 20 วิ เช่นกัน */
{
  const stalledBody = signal => ({
    ok: true,
    status: 200,
    json: () => new Promise((_, reject) => {
      const onAbort = () => reject(abortError());
      if (signal.aborted) return onAbort();
      signal.addEventListener('abort', onAbort, { once: true });
    }),
  });
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { if (call.model !== DEFAULT_MODEL) resolve(makeResponse(200, answer('ok'))); else resolve(stalledBody(call.init.signal)); },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('8b) stalled response body is also cut off at 20s and the next model answers',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 2 && ctx.clock.now() === 20000,
    `calls=${ctx.calls.length} now=${ctx.clock.now()} ${JSON.stringify(res)}`);
}

/* 9: ค้างทุกโมเดล → จบที่เพดาน 60 วิ (ไม่ค้างตลอดกาล) */
{
  const ctx = makeCtx({ storage: { tgat1_gemini_key_v1: 'K' }, handler: () => {} });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('9) everything hangs → resolves with a timeout error at the 60s budget (never hangs forever)',
    !res.ok && /นานผิดปกติ/.test(res.error) && ctx.clock.now() === 60000 && ctx.calls.length === 3,
    `calls=${ctx.calls.length} now=${ctx.clock.now()} err=${res.error}`);
}

/* 10: 400 ทั้งที่เพิ่งส่ง thinkingConfig → ปิดเอง */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(call.body.generationConfig.thinkingConfig
      ? makeResponse(400, { error: { message: 'Invalid argument: unsupported generation setting.' } })
      : makeResponse(200, answer('ok'))),
  });
  const ai = loadAskAi(ctx);
  const r1 = await settle(ai.ask('q1'), ctx.clock);
  const r2 = await settle(ai.ask('q2'), ctx.clock);
  ok('10) API answers 400 while thinkingConfig was sent → self-heals (retries without it; later calls omit it)',
    r1.ok && r2.ok && ctx.calls.length === 3 && ctx.calls[1].body.generationConfig.thinkingConfig === undefined &&
    ctx.calls[2].body.generationConfig.thinkingConfig === undefined, `calls=${ctx.calls.length}`);
}

/* 11: 429 โควตาเต็ม */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(call.model === DEFAULT_MODEL
      ? makeResponse(429, { error: { message: 'Resource has been exhausted (e.g. check quota).' } })
      : makeResponse(200, answer('ok'))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('11) 429 quota on the chosen model → retry, then fall back',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 3, `calls=${ctx.calls.length}`);
}

/* 12-13: โมเดลที่บันทึกไว้ + โมเดลที่ปลดระวาง */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K', tgat1_gemini_model_v1: THIRD_MODEL },
    handler: (call, resolve) => resolve(makeResponse(503, OVERLOAD)),
  });
  const ai = loadAskAi(ctx);
  await settle(ai.ask('q'), ctx.clock);
  const order = ctx.calls.map(c => c.model).join(',');
  ok('12) saved model preference is tried first; the chain is the 3 free-tier models only',
    ai.getModel() === THIRD_MODEL &&
    order === [THIRD_MODEL, THIRD_MODEL, DEFAULT_MODEL, DEFAULT_MODEL, SECOND_MODEL, SECOND_MODEL].join(','), order);

  const ctx2 = makeCtx({ storage: { tgat1_gemini_key_v1: 'K', tgat1_gemini_model_v1: 'gemini-2.5-flash' }, handler: () => {} });
  const ai2 = loadAskAi(ctx2);
  ok('13) a retired saved model (gemini-2.5-flash) falls back to the default', ai2.getModel() === DEFAULT_MODEL, ai2.getModel());
}

/* 14-15: ไม่มีคีย์ / ออฟไลน์ */
{
  const ctx = makeCtx({ storage: {}, handler: () => {} });
  const ai = loadAskAi(ctx);
  const r = await settle(ai.ask('ช่วยแปลคำว่า internal'), ctx.clock);
  ok('14) no key → needKey, zero requests', r.needKey === true && ctx.calls.length === 0, JSON.stringify(r));

  const ctx2 = makeCtx({ storage: { tgat1_gemini_key_v1: 'K' }, navigator: { onLine: false }, handler: () => {} });
  const ai2 = loadAskAi(ctx2);
  const r2 = await settle(ai2.ask('ช่วยแปลคำว่า internal'), ctx2.clock);
  ok('15) offline → friendly error, zero requests', !r2.ok && /ออฟไลน์/.test(r2.error) && ctx2.calls.length === 0, JSON.stringify(r2));
}

/* 16: Sentence Studio (learn/generate.js) ใช้กลไกเดียวกัน */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(call.model === 'gemini-3.8-flash'
      ? makeResponse(503, OVERLOAD)
      : makeResponse(200, answer('{"ok":true,"thaiNote":"ประโยคถูกต้อง","better":"We discussed an internal problem."}'))),
  });
  vm.runInNewContext(fs.readFileSync('learn/generate.js', 'utf8'), ctx.win, { filename: 'learn/generate.js' });
  const g = ctx.win.TGAT1Generate;
  const res = await settle(g.checkOnlineGemini('internal', 'We discussed an internal problem.'), ctx.clock);
  const gc = ctx.calls[0].body.generationConfig;
  ok('16) Sentence Studio: 503 → retry → fallback → JSON answer parsed',
    res.ok === true && res.isGood === true && res.thaiNote === 'ประโยคถูกต้อง' && res.better === 'We discussed an internal problem.' &&
    ctx.calls.length === 3 && ctx.calls[2].model === 'gemini-4-hydrogen' &&
    gc.temperature === undefined && gc.thinkingConfig.thinkingLevel === 'LOW' && !!ctx.calls[0].init.signal,
    JSON.stringify(res));
}

/* 17-18: ปุ่ม "ทดสอบ" ในศูนย์ปรับแต่ง กดซ้ำระหว่างรอไม่ได้ */
{
  const listeners = {};
  const status = { textContent: '' };
  const btn = { disabled: false, closest: sel => (sel === '[data-cz-gem-test]' ? btn : null) };
  const doc = {
    readyState: 'complete',
    documentElement: { setAttribute() {}, removeAttribute() {}, style: { setProperty() {} } },
    getElementById: id => (id === 'czGemStatus' ? status : null),
    querySelector: sel => (sel === '[data-cz-gem-test]' ? btn : null),
    querySelectorAll: () => [],
    addEventListener: (type, fn) => { (listeners[type] ||= []).push(fn); },
    createElement: () => ({ className: '', id: '', innerHTML: '', appendChild() {}, setAttribute() {} }),
  };
  let asks = 0, resolveAsk = null;
  const win = {
    document: doc,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    setTimeout, clearTimeout,
    TGAT1AskAI: { ask: () => { asks++; return new Promise(r => { resolveAsk = r; }); } },
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync('custom/custom.js', 'utf8'), win, { filename: 'custom/custom.js' });
  const click = () => (listeners.click || []).forEach(fn => fn({ target: btn, preventDefault() {} }));

  click(); click(); click();
  const during = asks, disabledDuring = btn.disabled;
  resolveAsk({ ok: true, model: DEFAULT_MODEL, text: 'พร้อมติวแล้ว' });
  await flush(); await flush();
  ok('17) Settings "ทดสอบ": 3 presses while busy → only 1 request; button disabled then re-enabled',
    during === 1 && disabledDuring === true && btn.disabled === false && /^✓ เชื่อมต่อสำเร็จ/.test(status.textContent),
    `during=${during} disabled=${disabledDuring} status=${status.textContent}`);
  click();
  ok('18) after the test finishes, a new press starts a new request', asks === 2, `asks=${asks}`);
}

/* ---------- S1-S9: streaming (TGAT1AskAI.askStream) ---------- */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse(
      [sseText('คำแปล: '), sseText('ภายใน'), sseText(' (ภายในองค์กร)', 'STOP')], { signal: call.init.signal })),
  });
  const ai = loadAskAi(ctx);
  const deltas = [];
  const res = await settle(ai.askStream('internal', d => deltas.push(d)), ctx.clock);
  ok('S1) streaming: text arrives chunk by chunk; the final text equals the joined deltas',
    res.ok && deltas.length === 3 && deltas.join('') === res.text && res.text === 'คำแปล: ภายใน (ภายในองค์กร)' && !res.truncated,
    JSON.stringify({ res, deltas }));
  ok('S2) streaming uses streamGenerateContent?alt=sse with the key header and an abort signal',
    /:streamGenerateContent\?alt=sse$/.test(ctx.calls[0].url) && ctx.calls[0].init.headers['x-goog-api-key'] === 'K' &&
    !!ctx.calls[0].init.signal && ctx.calls.length === 1, ctx.calls[0].url);
}

/* S3: กรอบ SSE ที่ขาดกลางคัน / หลาย event ต่อชิ้น / CRLF / [DONE] / ข้อความที่เป็นการคิด */
{
  const raw = Buffer.concat([
    Buffer.from('data: {"candidates":[{"content":{"parts":[{"text":"ก","thought":true},{"text":"สวัสดี"}]}}]}\r\n\r\n'),
    Buffer.from('data: {"candidates":[{"content":{"parts":[{"text":"ครับ"},{"text":" ทดสอบ"}]}}]}\n\ndata: {"candidates":[{"content":{"parts":[{"text":" จบ"}],"role":"model"},"finishReason":"STOP"}]}\n\n'),
    Buffer.from('data: [DONE]\n\n'),
  ]);
  const pieces = [];
  for (let i = 0; i < raw.length; i += 7) pieces.push(new Uint8Array(raw.subarray(i, i + 7))); /* ตัดกลางตัวอักษรไทย 3 ไบต์ */
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse(pieces, { signal: call.init.signal })),
  });
  const ai = loadAskAi(ctx);
  const deltas = [];
  const res = await settle(ai.askStream('q', d => deltas.push(d)), ctx.clock);
  ok('S3) SSE framing: split UTF-8 lines, several events per chunk, CRLF and [DONE] all parse; thought parts are hidden',
    res.ok && deltas.join('|') === 'สวัสดี|ครับ| ทดสอบ| จบ' && res.text === 'สวัสดีครับ ทดสอบ จบ', JSON.stringify({ res, deltas }));
}

/* S4: 503 บน stream → retry → fallback แล้วส่งสถานะให้ UI */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => {
      if (call.model === DEFAULT_MODEL) return resolve(makeResponse(503, OVERLOAD));
      resolve(makeStreamResponse([sseText('ตอบจากสำรอง', 'STOP')], { signal: call.init.signal }));
    },
  });
  const ai = loadAskAi(ctx);
  const deltas = [], statuses = [];
  const res = await settle(ai.askStream('q', d => deltas.push(d), k => statuses.push(k)), ctx.clock);
  ok('S4) 503 on the stream endpoint → retry → fallback model streams the answer; status callbacks fire',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 3 && deltas.join('') === 'ตอบจากสำรอง' && statuses.join(',') === 'retry,fallback',
    `calls=${ctx.calls.length} model=${res.model} statuses=${statuses}`);
}

/* S5: คำแรกไม่มาใน 12 วิ → ตัดแล้วสลับโมเดล */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => {
      if (call.model === DEFAULT_MODEL) return resolve(makeStreamResponse([], { signal: call.init.signal, stallAfter: 0 }));
      resolve(makeStreamResponse([sseText('ok', 'STOP')], { signal: call.init.signal }));
    },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.askStream('q', () => {}), ctx.clock);
  ok('S5) no first token within 12s → request aborted and the next model answers',
    res.ok && res.model === SECOND_MODEL && ctx.calls.length === 2 && ctx.clock.now() === 12000 && ctx.calls[0].init.signal.aborted === true,
    `calls=${ctx.calls.length} now=${ctx.clock.now()} model=${res.model}`);
}

/* S6: ได้คำตอบมาบางส่วนแล้วข้อมูลหยุดไหล 15 วิ → เก็บส่วนที่ได้ไว้ ไม่ค้าง */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse([sseText('คำตอบครึ่ง')], { signal: call.init.signal, stallAfter: 1 })),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.askStream('q', () => {}), ctx.clock);
  ok('S6) stream goes quiet for 15s after partial text → aborted, partial answer kept and flagged truncated',
    res.ok && res.text === 'คำตอบครึ่ง' && res.truncated === true && ctx.clock.now() === 15000 && ctx.calls.length === 1,
    `calls=${ctx.calls.length} now=${ctx.clock.now()} ${JSON.stringify(res)}`);
}

/* S7-S9: MAX_TOKENS · error event กลาง stream · error event ตั้งแต่ต้น */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse([sseText('ตอบไม่ครบ', 'MAX_TOKENS')], { signal: call.init.signal })),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.askStream('q', () => {}), ctx.clock);
  ok('S7) finishReason MAX_TOKENS → answer kept and flagged truncated', res.ok && res.text === 'ตอบไม่ครบ' && res.truncated === true, JSON.stringify(res));

  const ctx2 = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse([sseText('ได้บางส่วน'), sse({ error: { code: 500, message: 'boom' } })], { signal: call.init.signal })),
  });
  const ai2 = loadAskAi(ctx2);
  const res2 = await settle(ai2.askStream('q', () => {}), ctx2.clock);
  ok('S8) error event mid-stream → partial answer kept, flagged truncated, no second request',
    res2.ok && res2.text === 'ได้บางส่วน' && res2.truncated === true && ctx2.calls.length === 1, JSON.stringify(res2));

  const ctx3 = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse([sse({ error: { code: 500, message: 'boom' } })], { signal: call.init.signal })),
  });
  const ai3 = loadAskAi(ctx3);
  const res3 = await settle(ai3.askStream('q', () => {}), ctx3.clock);
  ok('S9) error event before any text → treated as transient: retried and falls back through all models',
    !res3.ok && ctx3.calls.length === 6, `calls=${ctx3.calls.length} ${JSON.stringify(res3)}`);
}

/* S10: เบราว์เซอร์เก่าไม่มี body stream → ขอใหม่แบบไม่ stream */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(/:streamGenerateContent/.test(call.url)
      ? { ok: true, status: 200, json: () => Promise.resolve(answer('unused')) } /* ไม่มี .body */
      : makeResponse(200, answer('คำตอบแบบไม่ stream'))),
  });
  const ai = loadAskAi(ctx);
  const deltas = [];
  const res = await settle(ai.askStream('q', d => deltas.push(d)), ctx.clock);
  ok('S10) browser without streaming support → falls back to a normal request and still answers',
    res.ok && res.text === 'คำตอบแบบไม่ stream' && deltas.length === 0 && ctx.calls.length === 2 && /:generateContent$/.test(ctx.calls[1].url),
    `calls=${ctx.calls.length} ${JSON.stringify(res)}`);
}

/* ---------- Q1-Q2: คำทักทายตอบจากเครื่องทันที ---------- */
{
  const ctx = makeCtx({ storage: {}, handler: () => { throw new Error('fetch must not be called'); } });
  const ai = loadAskAi(ctx);
  const r1 = await settle(ai.ask('สวัสดี'), ctx.clock);
  const r2 = await settle(ai.ask('  สวัสดีครับ!  '), ctx.clock);
  const r3 = await settle(ai.ask('ขอบคุณค่ะ'), ctx.clock);
  ok('Q1) Thai greetings ("สวัสดี", "สวัสดีครับ!", "ขอบคุณค่ะ") are answered instantly on-device: zero requests, zero wait, no key needed',
    r1.ok && r1.instant && r1.model === 'local' && /สวัสดี/.test(r1.text) && r2.ok && r2.instant && /สวัสดี/.test(r2.text) &&
    r3.ok && r3.instant && /ยินดี/.test(r3.text) && ctx.calls.length === 0 && ctx.clock.now() === 0, JSON.stringify([r1, r2, r3]));

  const ctx2 = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeResponse(200, answer('คำแปล: ภายใน'))),
  });
  const ai2 = loadAskAi(ctx2);
  const r4 = await settle(ai2.ask('สวัสดี ช่วยแปลคำว่า internal หน่อย'), ctx2.clock);
  const afterQ2 = ctx2.calls.length;
  const r5 = await settle(ai2.ask('hello'), ctx2.clock);
  const r6 = await settle(ai2.ask('yes'), ctx2.clock);
  ok('Q2) a real question that merely starts with a greeting still goes to the AI',
    r4.ok && !r4.instant && r4.model === DEFAULT_MODEL && afterQ2 === 1, JSON.stringify(r4));
  ok('Q3) single English words (hello, yes) are never intercepted — they may be vocabulary questions',
    r5.ok && !r5.instant && r6.ok && !r6.instant && ctx2.calls.length === 3, JSON.stringify([r5, r6]));
}

/* ---------- C1-C3: cache คำตอบในเครื่อง ---------- */
{
  let n = 0;
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { n++; resolve(makeResponse(200, answer('คำตอบครั้งที่ ' + n))); },
  });
  const ai = loadAskAi(ctx);
  const a1 = await settle(ai.ask('internal แปลว่าอะไร'), ctx.clock);
  const a2 = await settle(ai.ask('Internal แปลว่าอะไร'), ctx.clock);
  ok('C1) the same question twice → 1 request; the second answer comes from the on-device cache',
    a1.ok && !a1.cached && a2.ok && a2.cached && a2.text === a1.text && ctx.calls.length === 1, JSON.stringify([a1, a2]));
  ai.setModel(SECOND_MODEL);
  const a3 = await settle(ai.ask('internal แปลว่าอะไร'), ctx.clock);
  ok('C2) switching model asks again (the cache is per model)',
    a3.ok && !a3.cached && a3.model === SECOND_MODEL && ctx.calls.length === 2, JSON.stringify(a3));
  const b1 = await settle(ai.ask('internal แปลว่าอะไร'), ctx.clock);
  const b2 = await settle(ai.ask('internal แปลว่าอะไร', null, null, true), ctx.clock);
  ok('C4) noCache (used by the Settings "ทดสอบ" button) always asks the AI again',
    b1.cached === true && b2.ok && !b2.cached && ctx.calls.length === 3, JSON.stringify([b1, b2]));

  const ctx2 = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeResponse(200, answer('ok'))),
  });
  const ai2 = loadAskAi(ctx2);
  for (let i = 0; i < 45; i++) await settle(ai2.ask('คำถามที่ ' + i), ctx2.clock);
  const cached = JSON.parse(ctx2.store.get('tgat1_askai_cache_v1'));
  ok('C3) the cache is capped at 40 entries', Object.keys(cached).length === 40, String(Object.keys(cached).length));
}

/* ---------- U1-U4: ลิ้นชักถาม AI (UI) ---------- */
{
  const ctx = makeCtx({ storage: {}, handler: () => { throw new Error('fetch must not be called'); } });
  const ai = loadAskAi(ctx);
  ai.open('สวัสดี', true);
  await flush(); await flush();
  const kids = ctx.out.children.map(c => c.className).join(',');
  ok('U1) greeting in the drawer: answer shown at once, "ตอบจากเครื่องทันที · ใช้เวลา 0.0 วิ", no request',
    kids === 'askai-ans,askai-meta' && /สวัสดี/.test(ctx.out.children[0].innerHTML) &&
    /^ตอบจากเครื่องทันที · ใช้เวลา 0\.0 วิ/.test(ctx.out.children[1].textContent) && ctx.calls.length === 0,
    kids + ' | ' + ctx.out.children[1].textContent);
}
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => resolve(makeStreamResponse(
      [sseText('คำแปล: '), sseText('ภายใน'), sseText(' (ภายในองค์กร)', 'STOP')],
      { clock: ctx.clock, signal: call.init.signal, delayMs: 300 })),
  });
  const ai = loadAskAi(ctx);
  ai.open('ช่วยแปลคำว่า internal', true);
  await flush();
  const before = ctx.out.children.map(c => c.className).join(',');
  ctx.clock.fireNext(); /* คำแรกมาถึงที่ 0.3 วิ */
  await flush();
  const afterFirst = ctx.out.children.map(c => c.className).join(',');
  const firstText = ctx.out.children[0].innerHTML;
  while (ctx.clock.pending()) { ctx.clock.fireNext(); await flush(); }
  await flush(); await flush();
  const finalText = ctx.out.children[0].innerHTML;
  const meta = ctx.out.children[1].textContent;
  ok('U2) the drawer paints the first words as soon as they arrive (loading line removed), then keeps appending',
    before === 'askai-loading,askai-ans,askai-meta' && afterFirst === 'askai-ans,askai-meta' &&
    firstText === 'คำแปล: ' && finalText === 'คำแปล: ภายใน (ภายในองค์กร)',
    `${before} → ${afterFirst} | first="${firstText}" final="${finalText}"`);
  ok('U3) the drawer shows which model answered and the real elapsed time',
    /^ตอบโดย gemini-3\.5-flash-lite · AI อาจคลาดเคลื่อน ให้ยึดเฉลยเป็นหลัก · ใช้เวลา 0\.9 วิ$/.test(meta), meta);
}
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'BAD' },
    handler: (call, resolve) => resolve(makeResponse(400, BAD_KEY)),
  });
  const ai = loadAskAi(ctx);
  ai.open('ช่วยแปลคำว่า internal', true);
  for (let i = 0; i < 6; i++) await flush();
  const kids = ctx.out.children.map(c => c.className).join(',');
  ok('U4) a failure shows a plain-text Thai error (no HTML injection from the API message)',
    kids === 'askai-err' && /^เรียก AI ไม่สำเร็จ: คีย์ Gemini ไม่ถูกต้อง/.test(ctx.out.children[0].textContent) &&
    ctx.out.children[0].innerHTML === '', kids + ' | ' + ctx.out.children[0].textContent);
}

/* ---------- static guards ---------- */
{
  const askSrc = fs.readFileSync('learn/ask-ai.js', 'utf8');
  const genSrc = fs.readFileSync('learn/generate.js', 'utf8');
  const custom = fs.readFileSync('custom/custom.js', 'utf8');
  const hub = fs.readFileSync('learning-hub.js', 'utf8');
  const all = askSrc + genSrc + custom + hub;
  ok('19) deprecated gemini-2.5-flash is gone and no temperature is sent to Gemini',
    !/gemini-2\.5-flash/.test(all) && !/temperature\s*:/.test(askSrc) && !/temperature\s*:/.test(genSrc) && !/generationConfig:\{temperature/.test(hub));
  ok('20) every Gemini call site has a timeout (AbortController)',
    /AbortController/.test(askSrc) && /AbortController/.test(genSrc) && /AbortController/.test(hub));
  ok('21) Gemini 4 Hydrogen is offered as a free-tier option in all four files',
    /gemini-4-hydrogen/.test(askSrc) && /gemini-4-hydrogen/.test(genSrc) && /gemini-4-hydrogen/.test(custom) && /gemini-4-hydrogen/.test(hub));
  ok('22) Learning Hub AI retries transient errors and falls back on 503',
    /aiIsTransient/.test(hub) && /aiIsTransient\(e\.status\)/.test(hub));
  ok('23) still zero hardcoded API keys in all four files',
    !/AIza[0-9A-Za-z_-]{20,}/.test(all) && !/AQ\.[0-9A-Za-z_-]{20,}/.test(all));
  ok('24) Ask AI streams (streamGenerateContent?alt=sse + getReader) and the fastest free model is listed first',
    /streamGenerateContent\?alt=sse/.test(askSrc) && /getReader\(\)/.test(askSrc) && /var MODELS = \[\s*\{ id: 'gemini-3\.5-flash-lite'/.test(askSrc));
  ok('25) the tutor is told to answer briefly (fewer tokens = faster)',
    /ไม่เกิน 4 บรรทัด/.test(askSrc));
}

console.log(`\nSummary: ${pass} passed, ${fail} failed.`);
process.exit(fail > 0 ? 1 : 0);
