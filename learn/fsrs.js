/* v54.0.0 · FSRS (Free Spaced Repetition Scheduler) lightweight engine (zero dependencies).
   Replaces rigid SM-2 multipliers with Stability (S) + Difficulty (D) + Retrievability (R)
   targeting 90% retention (~20–30% fewer reviews, zero "ease hell").
   100% backward-compatible with legacy SM-2 items (auto-migrates interval -> S on first review). */
(function () {
  'use strict';
  var W = window, DAY = 86400000;
  if (W.TGAT1FSRS) return;

  // FSRS-4.5 default weights (17 params) calibrated for general vocabulary retention
  var w = [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61];
  var RETENTION = 0.90;
  var FACTOR = 19 / 81;
  var DECAY = -0.5;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function gradeNum(rating) {
    return rating === 'again' ? 1 : rating === 'hard' ? 2 : rating === 'good' ? 3 : 4;
  }
  function retrievability(elapsedDays, stability) {
    if (!(stability > 0) || elapsedDays <= 0) return 1;
    return Math.pow(1 + FACTOR * (elapsedDays / stability), DECAY);
  }
  function nextInterval(stability, retention) {
    var r = clamp(retention || RETENTION, 0.75, 0.97);
    var ivl = (stability / FACTOR) * (Math.pow(r, 1 / DECAY) - 1);
    return clamp(Math.round(ivl * 10) / 10, 1, 365);
  }

  /**
   * Compute next review state for a vocab card.
   * @param {object} old - existing STUDIO_VSTATE.items[key] (may be empty or legacy SM-2)
   * @param {'again'|'hard'|'good'|'easy'} rating
   * @param {number} [nowMs]
   * @returns {{days:number, status:'learning'|'known', s:number, d:number, reps:number, lapses:number}}
   */
  function schedule(old, rating, nowMs) {
    var now = Number.isFinite(nowMs) ? nowMs : Date.now();
    var g = gradeNum(rating);
    var prev = old && typeof old === 'object' ? old : {};
    var prevReps = Math.max(0, Number(prev.reps) || 0);
    var prevLapses = Math.max(0, Number(prev.lapses) || 0);
    var prevIvl = Math.max(0, Number(prev.interval) || 0);
    var lastAt = Number(prev.last) || 0;

    // Auto-migrate legacy SM-2 card seamlessly without losing progress
    var hasS = Number.isFinite(Number(prev.s)) && Number(prev.s) > 0;
    var hasD = Number.isFinite(Number(prev.d)) && Number(prev.d) >= 1 && Number(prev.d) <= 10;
    var S = hasS ? Number(prev.s) : (prevIvl > 0 ? Math.max(0.5, prevIvl) : 0);
    var D = hasD ? Number(prev.d) : 5.0;

    var newS, newD, days, status, lapses = prevLapses;

    if (S <= 0 || prevReps === 0) {
      // First review
      newS = w[g - 1];
      newD = clamp(w[4] - (g - 3) * w[5], 1, 10);
      if (g === 1) {
        days = 10 / (24 * 60); // 10 minutes
        status = 'learning';
        lapses++;
      } else if (g === 2) {
        days = Math.max(1, nextInterval(newS, RETENTION));
        status = 'learning';
      } else {
        days = Math.max(g === 4 ? 4 : 2, nextInterval(newS, RETENTION));
        status = 'known';
      }
    } else {
      var elapsed = lastAt > 0 ? Math.max(0, (now - lastAt) / DAY) : prevIvl;
      var R = retrievability(elapsed, S);
      // Mean-reverting difficulty update (prevents "ease hell")
      var nextD = D - w[6] * (g - 3);
      newD = clamp(w[7] * w[4] + (1 - w[7]) * nextD, 1, 10);

      if (g === 1) {
        // Lapse: soft stability reset, not back to zero
        newS = Math.max(0.4, w[11] * Math.pow(newD, -w[12]) * (Math.pow(S + 1, w[13]) - 1) * Math.exp(w[14] * (1 - R)));
        days = 10 / (24 * 60);
        status = 'learning';
        lapses++;
      } else {
        var hardPenalty = g === 2 ? w[15] : 1;
        var easyBonus = g === 4 ? w[16] : 1;
        var inc = Math.exp(w[8]) * (11 - newD) * Math.pow(S, -w[9]) * (Math.exp(w[10] * (1 - R)) - 1) * hardPenalty * easyBonus;
        newS = Math.min(365, S * (1 + inc));
        days = Math.max(g === 2 ? 1 : 2, nextInterval(newS, RETENTION));
        status = g >= 3 ? 'known' : 'learning';
      }
    }

    return {
      days: days,
      status: status,
      s: Math.round(newS * 100) / 100,
      d: Math.round(newD * 100) / 100,
      reps: prevReps + 1,
      lapses: lapses,
    };
  }

  function enabled() {
    try {
      var c = W.TGAT1Custom && typeof W.TGAT1Custom.get === 'function' ? W.TGAT1Custom.get() : null;
      if (c && c.fsrs === 'off') return false;
    } catch (_) {}
    return true;
  }

  W.TGAT1FSRS = Object.freeze({
    schedule: schedule,
    retrievability: retrievability,
    enabled: enabled,
    retention: RETENTION,
  });
})();
