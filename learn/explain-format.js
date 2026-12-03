/* v54.1.1 Readable Explanation Formatter — transforms dense single-paragraph
   explanations into scannable "✓ ทำไมถูก" + "✕ ตัวลวง" blocks with highlighted
   English quotes at render time. Zero data mutations, 100% XSS-safe escaping,
   and subscribed via TGAT1RenderBus (0 extra MutationObservers). */
(function () {
  'use strict';
  var W = window, D = document;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Highlight English quotes (“...” or "...") after HTML escaping
  function styleQuotes(escapedText) {
    return escapedText.replace(/([“"]|&quot;)([^”"&]{2,140}?)([”"]|&quot;)/g, function (m, q1, inner, q2) {
      if (!/[A-Za-z]{2}/.test(inner)) return m;
      return '<span class="exf-q">' + q1 + inner + q2 + '</span>';
    });
  }

  function splitDistractors(text) {
    var trimmed = String(text || '').trim();
    if (!trimmed) return { core: '', distractors: [] };

    // Find first transition from core explanation to distractor breakdown
    var splitRe = /\s+(?=(?:ตัวเลือก|ส่วนตัวลวง|ส่วนข้ออื่น|ส่วนคำว่า|ส่วนอีก\s*\d+|ส่วนรูป|ส่วนโครงสร้าง|ส่วนคำตอบอื่น|ส่วน\s+[A-Za-z“"]|ขณะที่ตัวเลือก|ข้ออื่น))/;
    var m = splitRe.exec(trimmed);
    if (!m || m.index < 18) {
      return { core: trimmed, distractors: [] };
    }

    var core = trimmed.slice(0, m.index).trim();
    var rest = trimmed.slice(m.index).trim();

    // Split distractor block into individual scannable points
    var rawParts = rest.split(/\s+(?=(?:ตัวเลือก|ส่วน(?:ตัวลวง|ข้ออื่น|คำว่า|อีก|รูป|โครงสร้าง|คำตอบอื่น|\s+[A-Za-z“"])|และ\s*(?:ตัวเลือก|“|"|การ|คำว่า)))/);
    var items = [];
    for (var i = 0; i < rawParts.length; i++) {
      var p = rawParts[i].replace(/^และ\s+/, '').trim();
      if (p) items.push(p);
    }
    return { core: core, distractors: items };
  }

  function formatHtml(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return '';
    var parsed = splitDistractors(text);
    var html = '<div class="exf-wrap">';

    if (parsed.distractors.length > 0) {
      html += '<div class="exf-sec exf-core">' +
        '<span class="exf-badge is-ok">✓ ทำไมถูก</span>' +
        '<p class="exf-p">' + styleQuotes(esc(parsed.core)) + '</p>' +
      '</div>';
      html += '<div class="exf-sec exf-dist">' +
        '<span class="exf-badge is-bad">✕ ตัวลวง</span>' +
        '<ul class="exf-list">' +
          parsed.distractors.map(function (d) {
            return '<li>' + styleQuotes(esc(d)) + '</li>';
          }).join('') +
        '</ul>' +
      '</div>';
    } else {
      html += '<p class="exf-p">' + styleQuotes(esc(parsed.core)) + '</p>';
    }

    html += '</div>';
    return html;
  }

  function formatAlertBox(el) {
    if (!el || el.getAttribute('data-exf') === '1') return;
    // Only format explanation alerts (Reading, Grammar, Grammar Extra, Review)
    var firstB = el.querySelector(':scope > b');
    var firstBr = el.querySelector(':scope > br');
    if (!firstB || !firstBr) return;
    var heading = firstB.textContent || '';
    if (!/(ถูกต้อง|ยังไม่ถูก|หลักการ|คำอธิบาย)/.test(heading)) return;

    // Collect plain text nodes after the first <br>
    var tailNodes = [];
    var seenBr = false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (!seenBr) {
        if (n === firstBr) seenBr = true;
        continue;
      }
      tailNodes.push(n);
    }
    var raw = tailNodes.map(function (n) { return n.textContent || ''; }).join('').trim();
    if (raw.length < 25) return;

    el.setAttribute('data-exf', '1');
    el.classList.add('exf-host');
    var box = D.createElement('div');
    box.innerHTML = formatHtml(raw);
    for (var j = 0; j < tailNodes.length; j++) {
      if (tailNodes[j].parentNode === el) el.removeChild(tailNodes[j]);
    }
    el.appendChild(box.firstChild);
  }

  function formatVaultFeedback(fb) {
    if (!fb || fb.getAttribute('data-exf') === '1') return;
    // In Exam Vault, direct child divs are: [0] "คำตอบที่ถูก: ...", [1] explanation text, [2] .vault-feedback-detail
    var divs = [];
    for (var i = 0; i < fb.children.length; i++) {
      var c = fb.children[i];
      if (c.tagName === 'DIV' && !c.classList.contains('vault-feedback-detail')) divs.push(c);
    }
    var target = divs.length >= 2 ? divs[1] : null;
    if (!target || target.getAttribute('data-exf') === '1') return;
    var raw = (target.textContent || '').trim();
    if (raw.length < 25) return;

    fb.setAttribute('data-exf', '1');
    target.setAttribute('data-exf', '1');
    target.classList.add('exf-host');
    target.innerHTML = formatHtml(raw);
  }

  function decorate() {
    var app = D.getElementById('app');
    if (!app) return;

    var feedbacks = app.querySelectorAll('.vault-feedback:not([data-exf="1"])');
    for (var i = 0; i < feedbacks.length; i++) {
      formatVaultFeedback(feedbacks[i]);
    }

    var alerts = app.querySelectorAll('.st-alert:not([data-exf="1"])');
    for (var j = 0; j < alerts.length; j++) {
      formatAlertBox(alerts[j]);
    }
  }

  function boot() {
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) {
      W.TGAT1RenderBus.on(decorate);
    } else {
      var app = D.getElementById('app');
      if (app && W.MutationObserver) {
        new W.MutationObserver(decorate).observe(app, { childList: true, subtree: true });
      }
    }
    decorate();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1ExplainFormat = Object.freeze({
    formatHtml: formatHtml,
    splitDistractors: splitDistractors,
    decorate: decorate,
  });
})();
