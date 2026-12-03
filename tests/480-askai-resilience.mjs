#!/usr/bin/env node
/* v55.4.1 Ask-AI resilience suite (Node.js only · no network · no Playwright)
   ตรวจบั๊กที่แก้ใน v55.4.1 hotfix:
   - ทุกคำขอ Gemini มี timeout (AbortController) และมีเพดานเวลารวม 60 วินาที
   - 429/408/5xx/เครือข่าย → retry แบบ exponential backoff + jitter แล้วสลับโมเดลสำรอง (รวมถึง 503 คิวเต็ม)
   - 404/403 → สลับโมเดลทันที · คีย์ผิด (400 API key) → หยุด ไม่ retry
   - thinkingConfig ถูกปฏิเสธ → ปิดแล้วลองใหม่เอง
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

/* fetch ปลอม: บันทึกทุกคำขอ และเคารพ AbortSignal เหมือนของจริง */
function makeFetch(handler) {
  const calls = [];
  const fetch = (url, init) => {
    const model = decodeURIComponent(String(url).split('/models/')[1].split(':')[0]);
    const call = { url, init, model, body: JSON.parse(init.body) };
    calls.push(call);
    return new Promise((resolve, reject) => {
      const signal = init.signal;
      const onAbort = () => { const err = new Error('The operation was aborted'); err.name = 'AbortError'; reject(err); };
      if (signal) {
        if (signal.aborted) return onAbort();
        signal.addEventListener('abort', onAbort, { once: true });
      }
      handler(call, resolve, reject);
    });
  };
  return { fetch, calls };
}

function makeCtx({ handler, storage = {}, navigator = { onLine: true } }) {
  const clock = makeClock();
  const { fetch, calls } = makeFetch(handler);
  const store = new Map(Object.entries(storage));
  const doc = {
    readyState: 'complete',
    body: { appendChild() {} },
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    createElement() { return { className: '', id: '', innerHTML: '', hidden: false, appendChild() {}, setAttribute() {} }; },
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
    setTimeout: clock.setTimeout,
    clearTimeout: clock.clearTimeout,
    Date: { now: () => clock.now() },
  };
  win.window = win;
  return { win, clock, calls, store };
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

console.log('=== v55.4.1 Ask-AI Resilience Tests ===');

/* 1-2: happy path + รูปร่างคำขอ */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'TEST-KEY' },
    handler: (call, resolve) => resolve(makeResponse(200, answer('พร้อมติว TGAT1 แล้ว'))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('ทดสอบ'), ctx.clock);
  const g = ctx.calls[0].body.generationConfig;
  ok('1) success on first try: exactly 1 request, text + model returned',
    res.ok === true && res.text === 'พร้อมติว TGAT1 แล้ว' && res.model === 'gemini-3.8-flash' && ctx.calls.length === 1, JSON.stringify(res));
  ok('2) request is well-formed: key header, abort signal, no temperature, thinkingLevel LOW',
    ctx.calls[0].init.headers['x-goog-api-key'] === 'TEST-KEY' && !!ctx.calls[0].init.signal &&
    g.temperature === undefined && g.maxOutputTokens === 900 && g.thinkingConfig.thinkingLevel === 'LOW', JSON.stringify(g));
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
    handler: (call, resolve) => resolve(call.model === 'gemini-3.8-flash' ? makeResponse(503, OVERLOAD) : makeResponse(200, answer('ok from ' + call.model))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('4) overloaded model (503 twice) → falls back to Gemini 4 Hydrogen automatically',
    res.ok && res.model === 'gemini-4-hydrogen' && ctx.calls.length === 3, `calls=${ctx.calls.length} model=${res.model}`);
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
    handler: (call, resolve) => resolve(call.model === 'gemini-3.8-flash'
      ? makeResponse(404, { error: { message: 'models/gemini-3.8-flash is not found for API version v1beta' } })
      : makeResponse(200, answer('ok'))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('7) model not found (404) → next model immediately, no backoff',
    res.ok && ctx.calls.length === 2 && ctx.clock.now() === 0, `calls=${ctx.calls.length} now=${ctx.clock.now()}`);
}

/* 8: คำขอค้าง → ตัดที่ 20 วิ แล้วไปโมเดลถัดไป */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { if (call.model !== 'gemini-3.8-flash') resolve(makeResponse(200, answer('ok'))); },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('8) hanging request is aborted at 20s and the next model answers',
    res.ok && res.model === 'gemini-4-hydrogen' && ctx.calls.length === 2 && ctx.calls[0].init.signal.aborted === true && ctx.clock.now() === 20000,
    `calls=${ctx.calls.length} now=${ctx.clock.now()} model=${res.model}`);
}

/* 8b: headers มาแล้วแต่ body ค้าง → ตัดที่ 20 วิ เช่นกัน */
{
  const stalledBody = signal => ({
    ok: true,
    status: 200,
    json: () => new Promise((_, reject) => {
      const onAbort = () => { const err = new Error('The operation was aborted'); err.name = 'AbortError'; reject(err); };
      if (signal.aborted) return onAbort();
      signal.addEventListener('abort', onAbort, { once: true });
    }),
  });
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K' },
    handler: (call, resolve) => { if (call.model !== 'gemini-3.8-flash') resolve(makeResponse(200, answer('ok'))); else resolve(stalledBody(call.init.signal)); },
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('8b) stalled response body is also cut off at 20s and the next model answers',
    res.ok && res.model === 'gemini-4-hydrogen' && ctx.calls.length === 2 && ctx.clock.now() === 20000,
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

/* 10: thinkingConfig ถูกปฏิเสธ → ปิดเอง */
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
    handler: (call, resolve) => resolve(call.model === 'gemini-3.8-flash'
      ? makeResponse(429, { error: { message: 'Resource has been exhausted (e.g. check quota).' } })
      : makeResponse(200, answer('ok'))),
  });
  const ai = loadAskAi(ctx);
  const res = await settle(ai.ask('q'), ctx.clock);
  ok('11) 429 quota on the chosen model → retry, then fall back',
    res.ok && res.model === 'gemini-4-hydrogen' && ctx.calls.length === 3, `calls=${ctx.calls.length}`);
}

/* 12-13: โมเดลที่บันทึกไว้ + โมเดลที่ปลดระวาง */
{
  const ctx = makeCtx({
    storage: { tgat1_gemini_key_v1: 'K', tgat1_gemini_model_v1: 'gemini-3.5-flash-lite' },
    handler: (call, resolve) => resolve(makeResponse(503, OVERLOAD)),
  });
  const ai = loadAskAi(ctx);
  await settle(ai.ask('q'), ctx.clock);
  const order = ctx.calls.map(c => c.model).join(',');
  ok('12) saved model preference is tried first; the chain is the 3 free-tier models only',
    ai.getModel() === 'gemini-3.5-flash-lite' &&
    order === 'gemini-3.5-flash-lite,gemini-3.5-flash-lite,gemini-3.8-flash,gemini-3.8-flash,gemini-4-hydrogen,gemini-4-hydrogen', order);

  const ctx2 = makeCtx({ storage: { tgat1_gemini_key_v1: 'K', tgat1_gemini_model_v1: 'gemini-2.5-flash' }, handler: () => {} });
  const ai2 = loadAskAi(ctx2);
  ok('13) a retired saved model (gemini-2.5-flash) falls back to the default', ai2.getModel() === 'gemini-3.8-flash', ai2.getModel());
}

/* 14-15: ไม่มีคีย์ / ออฟไลน์ */
{
  const ctx = makeCtx({ storage: {}, handler: () => {} });
  const ai = loadAskAi(ctx);
  const r = await settle(ai.ask('q'), ctx.clock);
  ok('14) no key → needKey, zero requests', r.needKey === true && ctx.calls.length === 0, JSON.stringify(r));

  const ctx2 = makeCtx({ storage: { tgat1_gemini_key_v1: 'K' }, navigator: { onLine: false }, handler: () => {} });
  const ai2 = loadAskAi(ctx2);
  const r2 = await settle(ai2.ask('q'), ctx2.clock);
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
  resolveAsk({ ok: true, model: 'gemini-3.8-flash', text: 'พร้อมติวแล้ว' });
  await flush(); await flush();
  ok('17) Settings "ทดสอบ": 3 presses while busy → only 1 request; button disabled then re-enabled',
    during === 1 && disabledDuring === true && btn.disabled === false && /^✓ เชื่อมต่อสำเร็จ/.test(status.textContent),
    `during=${during} disabled=${disabledDuring} status=${status.textContent}`);
  click();
  ok('18) after the test finishes, a new press starts a new request', asks === 2, `asks=${asks}`);
}

/* 19-23: static guards */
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
}

console.log(`\nSummary: ${pass} passed, ${fail} failed.`);
process.exit(fail > 0 ? 1 : 0);
