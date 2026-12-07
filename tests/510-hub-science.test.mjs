import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Minimal in-memory localStorage mock for pure logic tests
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
  clear: () => { store.clear(); }
};

const Science = require('../learn/hub-science.js');

test('1. Certainty-Based Marking (CBM) classifies Danger Misconception & Lucky Guess accurately', () => {
  localStorage.clear();
  const solid = Science.classifyCbm(true, 'sure');
  assert.equal(solid.code, 'calibrated_mastery');
  assert.equal(solid.points, 3);
  assert.equal(solid.advanceSrs, true);

  const lucky = Science.classifyCbm(true, 'guess');
  assert.equal(lucky.code, 'lucky_guess');
  assert.equal(lucky.advanceSrs, false);

  const danger = Science.classifyCbm(false, 'sure');
  assert.equal(danger.code, 'danger_misconception');
  assert.equal(danger.urgency, 3);
  assert.equal(danger.advanceSrs, false);

  Science.recordCbm({ ok: true, conf: 'sure', label: 'issue', cat: 'tc' });
  Science.recordCbm({ ok: true, conf: 'guess', label: 'book', cat: 'tc' });
  Science.recordCbm({ ok: false, conf: 'sure', label: 'subject', cat: 'tc', why: 'be subject to = ขึ้นอยู่กับ' });
  const sum = Science.getCbmSummary();
  assert.equal(sum.total, 3);
  assert.equal(sum.sureWrong, 1);
  assert.equal(sum.luckyCount, 1);
  assert.equal(sum.dangerItems[0].label, 'subject');
});

test('2. Post-Error Root-Cause Autopsy tracks 4 one-tap causes and ranks top cause', () => {
  localStorage.clear();
  assert.equal(Object.keys(Science.AUTOPSY_REASONS).length, 4);
  Science.recordAutopsy('vocab', { cat: 'tc', word: 'fair' });
  Science.recordAutopsy('vocab', { cat: 'reading', word: 'conduct' });
  Science.recordAutopsy('grammar', { cat: 'tc', word: 'despite' });
  const sum = Science.getAutopsySummary();
  assert.equal(sum.total, 3);
  assert.equal(sum.counts.vocab, 2);
  assert.equal(sum.topReason.id, 'vocab');
});

test('3. 1-Minute Exam Pacing Metronome resolves TGAT1 part targets and evaluates speed bands', () => {
  localStorage.clear();
  assert.equal(Science.resolvePacingPart('qr.social'), 'speaking');
  assert.equal(Science.resolvePacingPart('tc.connector'), 'reading');
  assert.equal(Science.resolvePacingPart('rc.infer'), 'reading');
  assert.equal(Science.resolvePacingPart('vocab.core'), 'vocab');

  const ok = Science.evaluatePace('speaking', 32);
  assert.equal(ok.zone, 'ok');
  const warn = Science.evaluatePace('speaking', 55);
  assert.equal(warn.zone, 'warn');
  const slow = Science.evaluatePace('reading', 95);
  assert.equal(slow.zone, 'slow');

  Science.recordPace('speaking', 30);
  Science.recordPace('reading', 95);
  const pSum = Science.getPacingSummary();
  const spPart = pSum.parts.find((p) => p.part === 'speaking');
  const rdPart = pSum.parts.find((p) => p.part === 'reading');
  assert.equal(spPart.n, 1);
  assert.equal(rdPart.slowCount, 1);
});

test('4. TGAT1 50/50 Blueprint Score-Gain ROI Simulator & 14 Subtypes', () => {
  assert.equal(Science.BLUEPRINT_PARTS.length, 5);
  assert.equal(Science.SUBTYPE_BLUEPRINT.length, 14);
  const totalPartItems = Science.BLUEPRINT_PARTS.reduce((acc, p) => acc + p.items, 0);
  assert.equal(totalPartItems, 60);
  const speakingItems = Science.BLUEPRINT_PARTS.filter((p) => p.group === 'Speaking').reduce((a, p) => a + p.items, 0);
  const readingItems = Science.BLUEPRINT_PARTS.filter((p) => p.group === 'Reading').reduce((a, p) => a + p.items, 0);
  assert.equal(speakingItems, 30);
  assert.equal(readingItems, 30);

  const mockState = {
    concepts: {
      'qr.social': { a: 20, k: 18 },
      'sc.tone': { a: 10, k: 8 },
      'tc.vocab': { a: 20, k: 8 },
      'tc.tense': { a: 10, k: 4 },
      'rc.detail': { a: 15, k: 9 }
    }
  };
  const roi = Science.computeBlueprintROI(mockState, 80);
  assert.equal(roi.parts.length, 5);
  assert.equal(roi.subtypes.length, 14);
  assert.ok(roi.projectedScore >= 0 && roi.projectedScore <= 100);
  assert.equal(roi.topRoi.length, 3);
  assert.ok(roi.topRoi[0].roiScore >= roi.topRoi[1].roiScore);
});

test('5. Contrastive Thai-English L1 Interference Shield maps 14 traps across chapters', () => {
  assert.equal(Science.THAI_L1_TRAPS.length, 14);
  const ch1 = Science.getL1TrapsForChapter(1);
  assert.ok(ch1.length >= 2);
  const ch36 = Science.getL1TrapsForChapter(36);
  assert.ok(ch36.length >= 2);
});

test('6. Sentence X-Ray parser tags [S] Subject, [V] Main Verb, and (Mod) Modifier', () => {
  const res = Science.analyzeSentenceXRay('The list of scholarship applicants who submitted their essays yesterday was approved by the committee.');
  assert.ok(res.segments.length >= 3);
  const roles = new Set(res.segments.map((s) => s.role));
  assert.ok(roles.has('subj'));
  assert.ok(roles.has('verb'));
  assert.ok(roles.has('mod'));
});

test('7. Curated Phase B & C Labs datasets are complete, valid, and well-formed', () => {
  assert.ok(Science.WORD_FORM_ITEMS.length >= 16);
  assert.ok(Science.COLLOCATION_CHUNKS.length >= 16);
  assert.ok(Science.CONTEXT_GUESS_ITEMS.length >= 10);
  assert.ok(Science.SPEAKING_TONE_ITEMS.length >= 12);
  assert.ok(Science.INTERLEAVE_TRAPS.length >= 12);
  assert.equal(Science.PLACEMENT_ITEMS.length, 15);

  const checkMcq = (list, label) => {
    list.forEach((it, idx) => {
      assert.equal(it.options.length, 4, `${label}[${idx}] must have 4 options`);
      assert.ok(it.ans >= 0 && it.ans < 4, `${label}[${idx}] ans out of bounds`);
      assert.ok(String(it.why || '').length > 5, `${label}[${idx}] must include explanation`);
    });
  };
  checkMcq(Science.WORD_FORM_ITEMS, 'WORD_FORM_ITEMS');
  checkMcq(Science.COLLOCATION_CHUNKS, 'COLLOCATION_CHUNKS');
  checkMcq(Science.CONTEXT_GUESS_ITEMS, 'CONTEXT_GUESS_ITEMS');
  checkMcq(Science.SPEAKING_TONE_ITEMS, 'SPEAKING_TONE_ITEMS');
  checkMcq(Science.INTERLEAVE_TRAPS, 'INTERLEAVE_TRAPS');
  checkMcq(Science.PLACEMENT_ITEMS, 'PLACEMENT_ITEMS');

  // Collocation lookup helper works for word cards
  const cols = Science.getCollocationsForWord('responsible');
  assert.ok(cols.length >= 1);
  assert.match(cols[0].chunk, /responsible/i);

  // Speaking register classifier returns structured tag & tip
  const reg = Science.classifySpeakingRegister('Would you mind if I opened the window?');
  assert.ok(reg.tag.length > 0 && reg.tip.length > 0);
});

test('8. Timed Reading Fluency (WPM x Accuracy) & Reading Evidence Locator work end-to-end', () => {
  localStorage.clear();
  assert.equal(Science.TIMED_PASSAGES.length, 3);
  const p0 = Science.TIMED_PASSAGES[0];
  const wc = Science.countWords(p0.text);
  assert.ok(wc > 80);
  const wpm = Science.computeWPM(wc, 60000);
  assert.equal(wpm, wc);

  const eff = Science.recordWpmSession(p0.id, 160, 100);
  assert.equal(eff.efficiency, 160);
  const sum = Science.getWpmSummary();
  assert.equal(sum.count, 1);
  assert.equal(sum.avgWpm, 160);

  const ev = Science.extractEvidenceSentence(p0.text, p0.questions[1].stem, p0.questions[1].options[p0.questions[1].ans]);
  assert.ok(ev.toLowerCase().includes('social media'));
});

test('9. 5-Minute Diagnostic Placement, Weekly Rescue, 7-Day Taper & Micro-Session Tracker', () => {
  localStorage.clear();
  // Perfect score -> B1+ / B2, startUnit 13
  const perfect = Science.PLACEMENT_ITEMS.map((it) => it.ans);
  const resHigh = Science.scorePlacement(perfect);
  assert.equal(resHigh.score, 15);
  assert.equal(resHigh.startUnit, 13);
  assert.equal(Science.getPlacementResult().score, 15);

  // Low score -> A2, startUnit 1
  const zeros = Science.PLACEMENT_ITEMS.map((it) => (it.ans + 1) % 4);
  const resLow = Science.scorePlacement(zeros);
  assert.equal(resLow.score, 0);
  assert.equal(resLow.startUnit, 1);

  // Weekly Rescue Plan merges fuzzy + overdue words
  const rescue = Science.buildWeeklyRescuePlan(
    { words: { issue: { k: 1, l: 2, due: Date.now() - 1000 } }, concepts: { 'tc.connector': { a: 5, k: 2 } } },
    [{ w: 'fair' }]
  );
  assert.equal(rescue.ready, true);
  assert.ok(rescue.rescueWords.includes('fair'));
  assert.ok(rescue.rescueWords.includes('issue'));
  assert.equal(rescue.weakConcepts.length, 1);

  // 7-Day Final Taper Brief
  const taper = Science.buildFinalTaperBrief(
    { stats: {}, errors: { e1: { wrong: 3, prompt: 'test', answer: 'ans' } } },
    [{ w: 'fair' }],
    null,
    null,
    null,
    5
  );
  assert.equal(taper.isExamWeek, true);
  assert.equal(taper.schedule.length, 7);
  assert.equal(taper.l1Traps.length, 6);

  // Micro-Session Tracker
  const m1 = Science.recordMicroSession(1, 12, 10);
  assert.equal(m1.totalSessions, 1);
  assert.equal(Science.getMicroStats().byUnit[1], 1);
});

test('10. Strict CSP & Integration Wiring Guard for new Phase A-C modules', () => {
  const files = ['learn/hub-science.js', 'learn/hub-labs.js', 'learning-hub.js', 'learn/exam-pack-v56.js'];
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    assert.ok(!/\son(?:click|change|input|submit|keydown)\s*=/i.test(src), `${f} must not contain inline event handlers (strict CSP)`);
  }
  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.ok(html.includes('./learn/hub-science.js'), 'index.html must load hub-science.js');
  assert.ok(html.includes('./learn/hub-labs.js'), 'index.html must load hub-labs.js');
  assert.ok(sw.includes('./learn/hub-science.js'), 'sw.js must cache hub-science.js');
  assert.ok(sw.includes('./learn/hub-labs.js'), 'sw.js must cache hub-labs.js');
});
