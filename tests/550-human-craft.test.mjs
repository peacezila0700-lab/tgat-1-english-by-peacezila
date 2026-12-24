import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function makeSandbox() {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(String(k), String(v)); },
    removeItem: k => { store.delete(String(k)); },
    clear: () => { store.clear(); },
  };
  const ctx = {
    console,
    Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Map, Set, Error,
    localStorage,
    speechSynthesis: null,
    document: { addEventListener() {}, getElementById() { return null; } },
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  const code = fs.readFileSync(path.join(ROOT, 'learn/human-craft.js'), 'utf8');
  vm.runInNewContext(code, ctx, { filename: 'learn/human-craft.js' });
  return { ctx, HC: ctx.TGAT1HumanCraft, store };
}

test('All 30 CHAPTER_HOOKS exist, are unique, and contain concise Thai memory tricks', () => {
  const { HC } = makeSandbox();
  assert.ok(HC && HC.CHAPTER_HOOKS);
  const seen = new Set();
  for (let n = 1; n <= 30; n++) {
    const h = HC.getChapterHook(n);
    assert.ok(typeof h === 'string' && h.length >= 15, `Chapter ${n} hook must be non-empty Thai memory trick`);
    assert.ok(!seen.has(h), `Chapter ${n} hook must be unique`);
    seen.add(h);
  }
});

test('getHumanGreeting varies by time of day, uses nickname, and shows calm countdown', () => {
  const { HC } = makeSandbox();
  const morning = HC.getHumanGreeting({ name: 'บีม' }, 20, 8);
  const night = HC.getHumanGreeting({ name: 'บีม' }, 20, 23);
  const anon = HC.getHumanGreeting({}, null, 14);
  assert.ok(morning.headline.includes('บีม'));
  assert.notEqual(morning.headline, night.headline);
  assert.ok(morning.sub.includes('20'));
  assert.ok(anon.headline.length > 5);
});

test('pickHumanFeedback returns natural varied Thai messages for streak, fast, calm, and miss', () => {
  const { HC } = makeSandbox();
  const streakMsg = HC.pickHumanFeedback({ ok: true, streak: 4, elapsedSec: 5, seed: 1 });
  const fastMsg = HC.pickHumanFeedback({ ok: true, streak: 1, elapsedSec: 3, seed: 2 });
  const missA = HC.pickHumanFeedback({ ok: false, streak: 0, elapsedSec: 12, seed: 0 });
  const missB = HC.pickHumanFeedback({ ok: false, streak: 0, elapsedSec: 12, seed: 1 });
  assert.ok(streakMsg.includes('4'));
  assert.ok(fastMsg.length > 5);
  assert.notEqual(missA, missB);
});

test('rankDistractorsByLength prefers distractors close in length to target', () => {
  const { HC } = makeSandbox();
  const ranked = HC.rankDistractorsByLength('ความรับผิดชอบต่อสังคม', [
    'ใช่',
    'การตัดสินใจอย่างรอบคอบ',
    'ความร่วมมือระหว่างองค์กร',
    'คำอธิบายยาวมากๆ เกินเหตุจนสังเกตได้ง่ายว่าเป็นตัวหลอกหรือไม่ใช่ตัวหลอกในข้อสอบจริง',
  ]);
  assert.ok(ranked[0].length >= 14 && ranked[0].length <= 32, 'closest-length distractor ranked first');
  assert.equal(ranked[ranked.length - 1].slice(0, 8), 'คำอธิบาย');
});

test('Personal Notes & Bookmarks round-trip cleanly into localStorage and listNotebook', () => {
  const { HC } = makeSandbox();
  assert.equal(HC.isBookmarked('word:mitigate'), false);
  const on = HC.toggleBookmark('word:mitigate', { label: 'mitigate', sub: 'บรรเทา', kind: 'word' });
  assert.equal(on, true);
  assert.equal(HC.isBookmarked('word:mitigate'), true);
  HC.setNote('word:mitigate', 'จำว่า มิติ-เกต = ลดความรุนแรง', { label: 'mitigate', sub: 'บรรเทา', kind: 'word' });
  assert.equal(HC.getNote('word:mitigate'), 'จำว่า มิติ-เกต = ลดความรุนแรง');
  const list = HC.listNotebook();
  assert.equal(list.length, 1);
  assert.equal(list[0].label, 'mitigate');
  assert.equal(list[0].pinned, true);
  assert.ok(list[0].note.includes('ลดความรุนแรง'));
});

test('TTS preferences persist rate and accent cleanly', () => {
  const { HC } = makeSandbox();
  const p0 = HC.getSpeechPrefs();
  assert.equal(p0.rate, 1.0);
  assert.equal(p0.accent, 'en-US');
  HC.setSpeechRate(0.85);
  HC.setSpeechAccent('en-GB');
  const p1 = HC.getSpeechPrefs();
  assert.equal(p1.rate, 0.85);
  assert.equal(p1.accent, 'en-GB');
  // Invalid rate/accent safely ignored
  HC.setSpeechRate(9.9);
  HC.setSpeechAccent('xx-XX');
  const p2 = HC.getSpeechPrefs();
  assert.equal(p2.rate, 0.85);
  assert.equal(p2.accent, 'en-GB');
});

test('buildGentleFiveItems produces 5 valid 4-option review questions', () => {
  const { HC } = makeSandbox();
  const sampleWords = [
    { w: 'mitigate', th: 'บรรเทา ลดความรุนแรง', ex: 'Trees help mitigate heat.' },
    { w: 'allocate', th: 'จัดสรร แบ่งปันทรัพยากร', ex: 'Allocate funds carefully.' },
    { w: 'sustain', th: 'รักษาให้คงอยู่ต่อเนื่อง', ex: 'Sustain long-term growth.' },
    { w: 'feasible', th: 'เป็นไปได้ ทำได้จริง', ex: 'A feasible plan.' },
    { w: 'reluctant', th: 'ลังเล ไม่เต็มใจทำ', ex: 'Reluctant to speak.' },
    { w: 'coherent', th: 'เชื่อมโยงสอดคล้องกัน', ex: 'A coherent argument.' },
    { w: 'scrutinize', th: 'ตรวจสอบอย่างละเอียดถี่ถ้วน', ex: 'Scrutinize every detail.' },
  ];
  const items = HC.buildGentleFiveItems({ STUDIO_DATA: { words: sampleWords } });
  assert.equal(items.length, 5);
  for (const it of items) {
    assert.equal(it.opts.length, 4);
    assert.ok(it.ans >= 0 && it.ans < 4);
    assert.equal(it.opts[it.ans], it.th);
  }
});

test('World milestone detection and dismiss persistence work cleanly', () => {
  const { HC } = makeSandbox();
  const mockChapters = Array.from({ length: 10 }, (_, idx) => ({
    n: idx + 1,
    worldId: 'w1',
    isLab: idx >= 8,
    coreUnit: 'u' + (idx + 1),
  }));
  const units = {};
  for (let i = 1; i <= 8; i++) units['u' + i] = { st: 'done' };
  const labDone = { '9': { done: true }, '10': { done: true } };
  const mockEnv = {
    TGAT1HubV57: { getAllChapters: () => mockChapters },
  };
  const milestones = HC.getCompletedWorldMilestones({ units }, labDone, mockEnv);
  assert.equal(milestones.length, 1);
  assert.equal(milestones[0].id, 'w1');
  assert.equal(HC.isMilestoneDismissed('w1'), false);
  HC.dismissMilestone('w1');
  assert.equal(HC.isMilestoneDismissed('w1'), true);
});

test('Exam Day Playbook has 4 sections and Maker Note renders warm Thai story', () => {
  const { HC } = makeSandbox();
  assert.equal(HC.EXAM_PLAYBOOK.length, 4);
  const makerHtml = HC.renderMakerNoteHtml();
  assert.ok(makerHtml.includes('hc-maker'));
  assert.ok(makerHtml.includes('TGAT1'));
});

test('Coach voice uses พี่ติว and stale curriculum numbers are absent in index.html & ask-ai.js', () => {
  const askAi = fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const hubJs = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  assert.ok(askAi.includes('พี่ติว'), 'ask-ai.js uses พี่ติว label');
  assert.ok(askAi.includes('30 วัน') && askAi.includes('30 บท'), 'ask-ai.js uses 30 วัน / 30 บท count');
  assert.ok(!askAi.includes('28 บท'), 'ask-ai.js has no stale 28 บท count');
  assert.ok(!askAi.includes('50 บท'), 'ask-ai.js has no stale 50 บท count');
  assert.ok(!askAi.includes('48 บท'), 'ask-ai.js has no stale 48 บท count');
  assert.ok(!askAi.includes('12 บทพิเศษ'), 'ask-ai.js has no stale 12 บทพิเศษ count');
  assert.ok(!askAi.includes('22 บทอ่าน'), 'ask-ai.js has no stale 22 บทอ่าน count');
  assert.ok(html.includes('learn/human-craft.js'), 'index.html loads learn/human-craft.js');
  assert.ok(html.includes('30 วัน'), 'index.html has updated 30-day label');
  assert.ok(!html.includes('28 บท'), 'index.html has no stale 28-chapter label');
  assert.ok(!html.includes('50 บท'), 'index.html has no stale 50-chapter label');
  assert.ok(!hubJs.includes('Pareto'), 'learning-hub.js removed Pareto jargon');
});
