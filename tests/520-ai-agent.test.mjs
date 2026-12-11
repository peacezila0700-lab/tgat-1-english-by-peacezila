import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

/* Load pure AI Agent core in Node */
const memStore = new Map();
globalThis.localStorage = {
  getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => { memStore.set(k, String(v)); },
  removeItem: (k) => { memStore.delete(k); },
  clear: () => { memStore.clear(); }
};

const Agent = require(path.join(ROOT, 'learn/ai-agent-core.js'));

function createMockEnv() {
  const calls = [];
  const fuzzy = [
    { w: 'conduct', note: 'verb vs noun' },
    { w: 'address', note: 'manage/solve' }
  ];
  const hubState = {
    unit: 9,
    minutes: 35,
    units: {
      1: { st: 'done' },
      2: { st: 'done' },
      3: { st: 'done' },
      4: { st: 'done' },
      5: { st: 'done' },
      6: { st: 'done' },
      7: { st: 'done' },
      8: { st: 'done' }
    },
    concepts: {
      'polysemy-core': { a: 10, k: 4 },
      'speaking-tone': { a: 8, k: 5 },
      'word-form': { a: 12, k: 11 }
    }
  };
  const win = {
    STUDIO_PAGE: 'hub',
    STUDIO_PROFILE: { target: 80 },
    studioSaveProfile: () => calls.push(['saveProfile', win.STUDIO_PROFILE.target]),
    studioNav: (p) => { win.STUDIO_PAGE = p; calls.push(['nav', p]); },
    studioDueWords: () => ['issue', 'subject', 'mean'],
    TGAT1Hub: {
      state: () => hubState,
      plan: () => ({ daysLeft: 42, minutes: hubState.minutes, targetScore: win.STUDIO_PROFILE.target }),
      setMinutes: (m) => { hubState.minutes = m; calls.push(['setMinutes', m]); },
      startMicro: (u) => calls.push(['startMicro', u]),
      openUnit: (u) => calls.push(['openUnit', u]),
      setTab: (t) => calls.push(['setTab', t]),
      open: () => calls.push(['hubOpen'])
    },
    TGAT1HubOpt: {
      getPhaseForUnit: (u) => ({ phase: u <= 12 ? 1 : 2, cefr: 'A1–A2+', title: 'Foundation Bridge' }),
      getFuzzyList: () => fuzzy.slice(),
      markFuzzy: (w, note) => { fuzzy.push({ w, note }); calls.push(['markFuzzy', w]); }
    },
    TGAT1HubScience: {
      computeBlueprintROI: () => ({
        projectedScore: 63,
        speakingPts: 30,
        readingPts: 33,
        topRoi: [
          { id: 'speaking_tone', title: 'Speaking Tone & Register', estPct: 54, potentialGain: 7 },
          { id: 'wordform', title: 'Word-Form Slot (POS)', estPct: 58, potentialGain: 5 }
        ]
      }),
      getCbmSummary: () => ({
        total: 18,
        calibrationPct: 67,
        overconfPct: 22,
        luckyCount: 3,
        profile: 'overconfident',
        dangerItems: [{ label: 'address (verb)' }, { label: 'subject to' }]
      }),
      getAutopsySummary: () => ({
        total: 14,
        counts: { vocab: 6, context: 4, grammar: 3, careless: 1 },
        topReason: { id: 'vocab', label: 'ขาดศัพท์/ความหมายรอง' }
      }),
      getPacingSummary: () => ({
        slowest: { label: 'Reading/TC', avgSec: 78, targetSec: 65 },
        parts: [
          { part: 'speaking', n: 10, avgSec: 44, targetSec: 45 },
          { part: 'reading', n: 8, avgSec: 78, targetSec: 65 }
        ]
      }),
      getWpmSummary: () => ({ count: 3, avgWpm: 132, bestWpm: 148, avgAcc: 75 }),
      getPlacementResult: () => ({ cefr: 'A2+', score: 7, total: 12, startUnit: 9, weakestPart: 'Reading' }),
      getMicroStats: () => ({ totalSessions: 4 }),
      buildWeeklyRescuePlan: () => ({ rescueCount: 5 })
    },
    TGAT1HubLabs: {
      startWordFormLab: (n) => calls.push(['lab:wordform', n]),
      startCollocationLab: (n) => calls.push(['lab:collocation', n]),
      startContextGuessLab: (n) => calls.push(['lab:context', n]),
      startSpeakingToneLab: (n) => calls.push(['lab:speaking', n]),
      startTimedReadingLab: (i) => calls.push(['lab:reading', i]),
      startInterleave: (m) => calls.push(['lab:interleave', m]),
      startPlacement: () => calls.push(['lab:placement']),
      startWeeklyRescue: () => calls.push(['lab:rescue']),
      openFinalTaper: () => calls.push(['lab:taper'])
    },
    TGAT1_CORPUS_DRILL: {
      startFuzzy: (n) => calls.push(['clarity', n]),
      start: (cat, n, mode) => calls.push(['corpus', cat, n, mode]),
      startBoss: (b) => calls.push(['boss', b])
    }
  };
  return { win, calls, hubState, fuzzy };
}

test('collectLearnerTelemetry & formatTelemetryDigest capture real HubScience metrics', () => {
  const { win } = createMockEnv();
  const t = Agent.collectLearnerTelemetry(win);
  assert.equal(t.curUnit, 9);
  assert.equal(t.doneCount, 8);
  assert.equal(t.projectedScore, 63);
  assert.equal(t.targetScore, 80);
  assert.equal(t.speakingPts, 30);
  assert.equal(t.readingPts, 33);
  assert.equal(t.cbm.overconfPct, 22);
  assert.deepEqual(t.cbm.dangerWords, ['address (verb)', 'subject to']);
  assert.equal(t.autopsy.topId, 'vocab');
  assert.equal(t.wpm.avgWpm, 132);
  assert.equal(t.fuzzyCount, 2);
  assert.equal(t.dueWordsCount, 3);
  assert.equal(t.weakConcepts[0].id, 'polysemy-core');
  assert.equal(t.weakConcepts[0].acc, 40);

  const digest = Agent.formatTelemetryDigest(t);
  assert.match(digest, /บทที่ 9\/28/);
  assert.match(digest, /~63\/100/);
  assert.match(digest, /Speaking Tone & Register/);
  assert.match(digest, /มั่นใจผิด 22%/);
  assert.match(digest, /address \(verb\)/);
  assert.match(digest, /132 WPM/);
  assert.match(digest, /polysemy-core \(40%/);
});

test('buildAgentSystemPrompt embeds app architecture, diagnostic rules, telemetry, and live screen', () => {
  const prompt = Agent.buildAgentSystemPrompt('TEST_TELEMETRY_LINE', 'TEST_SCREEN_CONTEXT');
  assert.match(prompt, /TGAT1 English Studio/);
  assert.match(prompt, /28 บท/);
  assert.match(prompt, /4,217 คำ/);
  assert.match(prompt, /CBM/);
  assert.match(prompt, /Root-Cause Autopsy/);
  assert.match(prompt, /\[\[ACTION:start_lab\|wordform\|/);
  assert.match(prompt, /TEST_TELEMETRY_LINE/);
  assert.match(prompt, /TEST_SCREEN_CONTEXT/);
});

test('parseAgentActions sanitizes, clamps, deduplicates, caps at 4, and blocks unsafe actions', () => {
  const raw = [
    '1) จุดที่ต้องแก้ด่วนคือ Speaking Tone และคำหลายความหมาย',
    '2) แนะนำปรับเวลาฝึกเป็น 30 นาที/วัน',
    '[[ACTION:start_lab|speaking|ฝึก Speaking Tone]]',
    '[[ACTION:start_lab|speaking|ซ้ำต้องตัดทิ้ง]]',
    '[[ACTION:set_daily_minutes|999|ปรับเวลา]]',
    '[[ACTION:set_target_score|12|ตั้งเป้า]]',
    '[[ACTION:flag_fuzzy|conduct, <script>alert(1)</script>, address-123|ปักหมุดคำ]]',
    '[[ACTION:eval_js|alert(1)|อันตรายต้องโดนบล็อก]]',
    '[[ACTION:start_lab|evil_lab|แล็บปลอม]]',
    '[[ACTION:save_coach_note|โฟกัส Speaking Tone วันละ 30 นาที|บันทึกแผน]]',
    '[[ACTION:start_boss|9|เกิน 4 ปุ่มต้องไม่โผล่]]'
  ].join('\n');

  const parsed = Agent.parseAgentActions(raw);
  assert.ok(!parsed.text.includes('[[ACTION:'), 'Raw action tags must be stripped from visible text');
  assert.match(parsed.text, /จุดที่ต้องแก้ด่วนคือ Speaking Tone/);
  assert.equal(parsed.actions.length, 4, 'Must cap actions at 4');
  assert.deepEqual(parsed.actions[0], { type: 'start_lab', param: 'speaking', label: 'ฝึก Speaking Tone' });
  assert.equal(parsed.actions[1].type, 'set_daily_minutes');
  assert.equal(parsed.actions[1].param, '180', 'Minutes clamped to max 180');
  assert.equal(parsed.actions[2].type, 'set_target_score');
  assert.equal(parsed.actions[2].param, '50', 'Target score clamped to min 50');
  assert.equal(parsed.actions[3].type, 'flag_fuzzy');
  assert.equal(parsed.actions[3].param, 'conduct,scriptalertscript,address-');
});

test('executeAgentAction safely executes whitelisted app adjustments and lab launches', () => {
  memStore.clear();
  const { win, calls, hubState, fuzzy } = createMockEnv();

  let res = Agent.executeAgentAction({ type: 'set_daily_minutes', param: '25' }, win);
  assert.equal(res.ok, true);
  assert.equal(res.closeDrawer, false);
  assert.equal(hubState.minutes, 25);

  res = Agent.executeAgentAction({ type: 'set_target_score', param: '85' }, win);
  assert.equal(res.ok, true);
  assert.equal(win.STUDIO_PROFILE.target, 85);

  res = Agent.executeAgentAction({ type: 'flag_fuzzy', param: 'issue,subject' }, win);
  assert.equal(res.ok, true);
  assert.equal(fuzzy.length, 4);

  res = Agent.executeAgentAction({ type: 'save_coach_note', param: 'โฟกัส Speaking Tone + Clarity Drill 25 นาที/วัน' }, win);
  assert.equal(res.ok, true);
  const saved = Agent.getCoachPlan();
  assert.equal(saved.focus, 'โฟกัส Speaking Tone + Clarity Drill 25 นาที/วัน');

  res = Agent.executeAgentAction({ type: 'start_lab', param: 'wordform', label: 'Word-Form 5 วิ' }, win);
  assert.equal(res.ok, true);
  assert.equal(res.closeDrawer, true);

  res = Agent.executeAgentAction({ type: 'start_micro', param: '9' }, win);
  assert.equal(res.ok, true);

  res = Agent.executeAgentAction({ type: 'start_clarity', param: '12' }, win);
  assert.equal(res.ok, true);

  res = Agent.executeAgentAction({ type: 'start_corpus', param: 'polysemy' }, win);
  assert.equal(res.ok, true);

  res = Agent.executeAgentAction({ type: 'start_boss', param: '2' }, win);
  assert.equal(res.ok, true);

  res = Agent.executeAgentAction({ type: 'unknown_hack', param: '1' }, win);
  assert.equal(res.ok, false);

  assert.ok(calls.some((c) => c[0] === 'lab:wordform' && c[1] === 12));
  assert.ok(calls.some((c) => c[0] === 'startMicro' && c[1] === 9));
  assert.ok(calls.some((c) => c[0] === 'clarity' && c[1] === 12));
  assert.ok(calls.some((c) => c[0] === 'corpus' && c[1] === 'polysemy'));
  assert.ok(calls.some((c) => c[0] === 'boss' && c[1] === 2));
});

test('Static wiring, strict CSP, and zero hardcoded API keys across Agent files', () => {
  const coreSrc = fs.readFileSync(path.join(ROOT, 'learn/ai-agent-core.js'), 'utf8');
  const askSrc = fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8');
  const hubSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

  for (const [name, src] of [['ai-agent-core.js', coreSrc], ['ask-ai.js', askSrc]]) {
    assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(src), `${name} must not contain hardcoded Google API keys`);
    assert.ok(!/\son(?:click|change|input|submit|keydown)=/i.test(src), `${name} must not emit inline event handlers`);
  }

  const coreIdx = indexHtml.indexOf('./learn/ai-agent-core.js');
  const askIdx = indexHtml.indexOf('./learn/ask-ai.js');
  assert.ok(coreIdx > 0 && askIdx > 0 && coreIdx < askIdx, 'index.html must load ai-agent-core.js before ask-ai.js');

  const swMatches = swSrc.match(/['"]\.\/learn\/ai-agent-core\.js['"]/g) || [];
  assert.ok(swMatches.length >= 2, 'sw.js must cache ./learn/ai-agent-core.js in both APP_SHELL and CORE');

  assert.match(hubSrc, /TGAT1AIAgent\.getCoachPlan/, 'learning-hub.js must render saved AI Coach Plan');
  assert.match(hubSrc, /setMinutes\s*[:(]/, 'learning-hub.js must expose setMinutes for AI Agent adjustments');
});

test('Silent Behavioral Autopilot infers root cause automatically (careless, grammar, context, vocab) and mutates prescription', () => {
  memStore.clear();
  const HubScience = require(path.join(ROOT, 'learn/hub-science.js'));
  const { win, fuzzy } = createMockEnv();

  // 1) Fast response (<5s) without choice elimination -> careless
  const c1 = HubScience.inferRootCauseAutomatically({
    cat: 'tc.vocab',
    elapsedSec: 3,
    elimCount: 0,
    conf: 'sure',
    word: 'conduct'
  });
  assert.equal(c1.id, 'careless');

  // 2) Morphological suffix distractor pair -> grammar
  const c2 = HubScience.inferRootCauseAutomatically({
    cat: 'tc.vocab',
    elapsedSec: 16,
    elimCount: 1,
    selectedText: 'efficiently',
    answerText: 'efficiency'
  });
  assert.equal(c2.id, 'grammar');

  // 3) Speaking or discourse connector -> context
  const c3 = HubScience.inferRootCauseAutomatically({
    cat: 'qr.social',
    elapsedSec: 18,
    elimCount: 1,
    selectedText: 'No, I do not mind',
    answerText: 'Not at all, go ahead'
  });
  assert.equal(c3.id, 'context');

  // 4) Observe wrong answer in zero-click mode -> records autopsy, CBM, pace, fuzzy word, and prescription
  const obs = HubScience.observeQuestionOutcome({
    ok: false,
    cat: 'tc.vocab',
    elapsedSec: 15,
    elimCount: 1,
    conf: 'sure',
    word: 'sanction',
    selectedText: 'reward',
    answerText: 'penalty'
  }, win);

  assert.equal(obs.autoCause.id, 'vocab');
  assert.ok(fuzzy.some((f) => f.w === 'sanction'), 'Missed word must be silently queued into Clarity Queue');

  const apState = HubScience.getAutopilotState();
  assert.equal(apState.observedTotal, 1);
  assert.equal(apState.observedMisses, 1);
  assert.equal(apState.lastAutoReason.id, 'vocab');
  assert.equal(apState.lastAutoReason.word, 'sanction');
  assert.ok(apState.activePrescription.injectWords.includes('sanction'));
  assert.match(apState.activePrescription.summaryText, /จัดคิวอัตโนมัติแล้ว/);
});

test('Silent Gemini Autopilot applies safe background adjustments without opening UI modals', async () => {
  memStore.clear();
  const HubScience = require(path.join(ROOT, 'learn/hub-science.js'));
  const { win, hubState, fuzzy } = createMockEnv();
  win.TGAT1HubScience = HubScience;
  win.localStorage = globalThis.localStorage;
  win.localStorage.setItem('tgat1_gemini_key_v1', 'test_dummy_key_for_mock');

  let askCalled = 0;
  win.TGAT1AskAI = {
    ask: async () => {
      askCalled += 1;
      return {
        ok: true,
        text: [
          'ปรับเน้นซ่อมคำหลายความหมายและ Speaking Tone',
          '[[ACTION:save_coach_note|แทรกคำไม่ชัวร์ + Speaking Tone ลงบทเรียนวันนี้|บันทึกแผน]]',
          '[[ACTION:flag_fuzzy|yield,attribute|ปักหมุดคำ]]',
          '[[ACTION:set_daily_minutes|30|ปรับเวลา]]',
          '[[ACTION:start_lab|wordform|ต้องไม่เด้งเปลี่ยนหน้าเองตอนซิงก์เงียบ]]'
        ].join('\n')
      };
    }
  };

  const res = await Agent.maybeRunSilentAutopilot(win, true);
  assert.equal(askCalled, 1);
  assert.equal(res.ok, true);
  assert.equal(hubState.minutes, 30, 'Silent autopilot should adjust daily minutes');
  assert.ok(fuzzy.some((f) => f.w === 'yield'), 'Silent autopilot should flag fuzzy words');
  assert.equal(Agent.getCoachPlan().focus, 'แทรกคำไม่ชัวร์ + Speaking Tone ลงบทเรียนวันนี้');

  const apState = HubScience.getAutopilotState();
  assert.equal(apState.activePrescription.source, 'gemini');
  assert.match(apState.activePrescription.summaryText, /AI Autopilot ปรับคิวให้แล้ว/);
});

