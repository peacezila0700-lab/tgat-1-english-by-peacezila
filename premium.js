/* TGAT1 English Studio v48 — motion controller: motion level (full / calm / off, default follows the system),
   page transitions with the View Transitions API, and a short confetti burst for milestones (full motion only). */
(function(){'use strict';
var KEY='tgat1_motion_v1',D=document,W=window;
function level(){try{var v=localStorage.getItem(KEY);if(v==='full'||v==='calm'||v==='off')return v}catch(_){}return ''}
function apply(){var v=level();if(v)D.documentElement.dataset.motion=v;else delete D.documentElement.dataset.motion}
function reduced(){if(D.documentElement.getAttribute('data-motion')==='off')return true;var v=level();if(v==='off')return true;if(v==='full')return false;try{return W.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}}
function set(v){try{if(v)localStorage.setItem(KEY,v);else localStorage.removeItem(KEY)}catch(_){}apply();D.querySelectorAll('.p-motion button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.v===(v||'')))})}
function controlHtml(){var v=level();var opts=[['','ตามระบบ'],['full','เต็ม'],['calm','พอดี'],['off','ปิด']];
  return '<div class="p-motion" role="group" aria-label="ระดับแอนิเมชัน">'+opts.map(function(o){return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(v===o[0])+'" data-act="fx-motion" data-arg="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div>'}
function confetti(){if(reduced()||level()==='calm'||D.hidden)return;var c=D.createElement('canvas');c.className='p-confetti';c.width=innerWidth;c.height=innerHeight;D.body.appendChild(c);
  var x=c.getContext('2d'),cols=['#38BDF8','#22D3EE','#2563EB','#4ADE80','#FBBF24'],P=[];for(var i=0;i<40;i++)P.push({x:c.width/2+(Math.random()-.5)*60,y:c.height*.35,vx:(Math.random()-.5)*9,vy:-Math.random()*9-3,r:Math.random()*6.28,s:4+Math.random()*4,c:cols[i%cols.length]});
  var t0=performance.now();(function f(t){var e=t-t0;x.clearRect(0,0,c.width,c.height);P.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.max(0,1-e/900);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()});if(e<900&&!D.hidden)requestAnimationFrame(f);else c.remove()})(t0)}
function wrapNav(){var n=W.studioNav;if(typeof n!=='function'||n.__vt)return;var w=function(){var a=arguments,self=this;if(!D.startViewTransition||reduced())return n.apply(self,a);var out,t;
/* v48.35.0 — startViewTransition คืน promise ที่ reject ด้วย AbortError เมื่อมี transition ใหม่
   เริ่มก่อนตัวเก่าจบ (ผู้ใช้กดเมนูรัว ๆ) เดิมไม่ดักไว้ -> กลายเป็น pageerror ที่หลอกว่าแอปพัง
   การนำทางจริงยังทำงานครบ (callback ถูกเรียกแล้ว) แค่ transition ถูกข้าม = ภาพนิ่งขึ้นทันที */
try{t=D.startViewTransition(function(){out=n.apply(self,a)});if(t&&t.ready&&t.ready.catch)t.ready.catch(function(){});if(t&&t.finished&&t.finished.catch)t.finished.catch(function(){})}catch(_){out=n.apply(self,a)}
return out};w.__vt=true;W.studioNav=w}
apply();
W.TGAT1FX=Object.freeze({setMotion:set,motion:level,reduced:reduced,confetti:confetti,controlHtml:controlHtml});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',wrapNav);else wrapNav();
})();
/* ==========================================================================
   TGAT1 English Studio v48.19.0 — 4-Theme, Typography, Speed & Smart UI Layer
   Stored in localStorage key: tgat1_ui_prefs_v1
   ========================================================================== */
(function(){
  'use strict';
  var PREF_KEY = 'tgat1_ui_prefs_v1';
  var D = document, W = window;
  var DEFAULTS = { theme: 'daylight', fontSize: 17, animSpeed: '0.25s' };
  var THEMES = [
    { id: 'daylight', label: 'Daylight Paper' },
    { id: 'cream',    label: 'Apple Books Cream' },
    { id: 'sepia',    label: 'Sepia Cream' },
    { id: 'lavender', label: 'Soft Lavender' },
    { id: 'noir',     label: 'Noir Minimal' },
    { id: 'matcha',   label: 'Matcha Focus' },
    { id: 'midnight', label: 'Midnight Navy' },
    { id: 'slate',    label: 'Soft Slate Dark' },
    { id: 'dark-matcha', label: 'Dark Matcha' }
  ];
  var FONTS = [
    { val: 15, label: 'เล็ก 15px' },
    { val: 17, label: 'กลาง 17px' },
    { val: 19, label: 'ใหญ่ 19px' }
  ];
  var SPEEDS = [
    { val: '0.1s',  label: 'เร็ว 0.1s' },
    { val: '0.25s', label: 'นุ่ม 0.25s' },
    { val: '0s',    label: 'ปิด 0s' }
  ];

  var VALID_THEMES = ['daylight', 'cream', 'sepia', 'lavender', 'noir', 'matcha', 'midnight', 'slate', 'dark-matcha'];
  var DARK_THEMES = ['midnight', 'slate', 'dark-matcha'];
  function loadPrefs() {
    try {
      var raw = localStorage.getItem(PREF_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        return {
          theme: VALID_THEMES.indexOf(p.theme) >= 0 ? p.theme : DEFAULTS.theme,
          fontSize: (p.fontSize === 15 || p.fontSize === 17 || p.fontSize === 19) ? p.fontSize : DEFAULTS.fontSize,
          animSpeed: (p.animSpeed === '0.1s' || p.animSpeed === '0.25s' || p.animSpeed === '0s') ? p.animSpeed : DEFAULTS.animSpeed
        };
      }
    } catch (_) {}
    return { theme: DEFAULTS.theme, fontSize: DEFAULTS.fontSize, animSpeed: DEFAULTS.animSpeed };
  }

  function savePrefs(p) {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (_) {}
  }

  function applyPrefs(p) {
    var root = D.documentElement;
    root.setAttribute('data-ui-theme', p.theme);
    root.setAttribute('data-theme', DARK_THEMES.indexOf(p.theme) >= 0 ? 'dark' : 'light');
    root.style.setProperty('--p-font-size', p.fontSize + 'px');
    var fxLevel = '';
    try { fxLevel = W.TGAT1FX && typeof W.TGAT1FX.motion === 'function' ? W.TGAT1FX.motion() : ''; } catch (_) {}
    var osReduce = false;
    try { osReduce = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) {}
    if (fxLevel === 'off' || p.animSpeed === '0s' || (!fxLevel && osReduce)) {
      root.setAttribute('data-motion', 'off');
      root.style.setProperty('--anim-speed', '0s');
    } else if (fxLevel === 'calm' || p.animSpeed === '0.1s') {
      root.setAttribute('data-motion', 'calm');
      root.style.setProperty('--anim-speed', '0.1s');
    } else if (fxLevel === 'full') {
      root.setAttribute('data-motion', 'full');
      root.style.setProperty('--anim-speed', p.animSpeed);
    } else {
      root.removeAttribute('data-motion');
      root.style.setProperty('--anim-speed', p.animSpeed);
    }
    var metaColors = { daylight: '#F7F6F2', cream: '#FAF6EE', sepia: '#FAF5EB', lavender: '#F5F3FF', noir: '#FAFAFA', matcha: '#F2F6F3', midnight: '#0B1120', slate: '#141820', 'dark-matcha': '#0F1914' };
    D.querySelectorAll('meta[name="theme-color"]').forEach(function(m) {
      m.setAttribute('content', metaColors[p.theme] || '#F7F6F2');
    });
    syncPopoverState(p);
  }

  function syncPopoverState(p) {
    D.querySelectorAll('[data-pref-theme]').forEach(function(b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-pref-theme') === p.theme));
    });
    D.querySelectorAll('[data-pref-font]').forEach(function(b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-pref-font')) === p.fontSize));
    });
    D.querySelectorAll('[data-pref-speed]').forEach(function(b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-pref-speed') === p.animSpeed));
    });
    var sel = D.querySelector('select[aria-label="ธีมการแสดงผล"]');
    if (sel) sel.value = (DARK_THEMES.indexOf(p.theme) >= 0 ? 'dark' : 'light');
  }

  function syncLegacyTheme(theme) {
    var dark = (DARK_THEMES.indexOf(theme) >= 0);
    var modeName = theme === 'dark-matcha' ? 'dark-matcha' : (theme === 'slate' ? 'slate' : (dark ? 'dark' : 'light'));
    try {
      var raw = JSON.parse(localStorage.getItem('tgat1_english_studio_v1') || '{}');
      raw.theme = dark ? 'dark' : 'light';
      localStorage.setItem('tgat1_english_studio_v1', JSON.stringify(raw));
    } catch (_) {}
    try {
      if (W.STUDIO_PROFILE && typeof W.STUDIO_PROFILE === 'object') {
        W.STUDIO_PROFILE.theme = dark ? 'dark' : 'light';
      }
    } catch (_) {}
    try {
      var cz = JSON.parse(localStorage.getItem('tgat1_custom_v1') || '{}');
      if (cz && typeof cz === 'object' && !Array.isArray(cz)) {
        cz.mode = modeName;
        localStorage.setItem('tgat1_custom_v1', JSON.stringify(cz));
      }
      if (!dark && ['daylight', 'cream', 'sepia', 'lavender', 'noir', 'matcha'].indexOf(theme) >= 0) {
        localStorage.setItem('tgat1_custom_light_theme', theme);
      }
      if (W.TGAT1Custom && typeof W.TGAT1Custom.syncMode === 'function') {
        W.TGAT1Custom.syncMode(modeName, dark ? null : theme);
      }
    } catch (_) {}
  }

  function controlHtml() {
    var p = loadPrefs();
    return '<div class="p-ui-settings" role="region" aria-label="ปรับแต่งธีมและหน้าจอ">' +
      '<div class="p-ui-sec"><span class="p-ui-label">ธีมสี (Theme)</span><div class="p-ui-grid">' +
      THEMES.map(function(t){ return '<button type="button" class="p-ui-chip" data-pref-theme="'+t.id+'" aria-pressed="'+(p.theme===t.id)+'">'+t.label+'</button>'; }).join('') +
      '</div></div>' +
      '<div class="p-ui-sec"><span class="p-ui-label">ขนาดตัวอักษร (Font Size)</span><div class="p-ui-row">' +
      FONTS.map(function(f){ return '<button type="button" class="p-ui-chip" data-pref-font="'+f.val+'" aria-pressed="'+(p.fontSize===f.val)+'">'+f.label+'</button>'; }).join('') +
      '</div></div>' +
      '<div class="p-ui-sec"><span class="p-ui-label">แอนิเมชัน (Animation)</span><div class="p-ui-row">' +
      SPEEDS.map(function(s){ return '<button type="button" class="p-ui-chip" data-pref-speed="'+s.val+'" aria-pressed="'+(p.animSpeed===s.val)+'">'+s.label+'</button>'; }).join('') +
      '</div></div></div>';
  }

  function updatePref(patch) {
    var p = loadPrefs();
    if (patch.theme && VALID_THEMES.indexOf(patch.theme) >= 0) {
      p.theme = patch.theme;
      syncLegacyTheme(p.theme);
    }
    if (patch.fontSize && [15,17,19].indexOf(Number(patch.fontSize)) >= 0) p.fontSize = Number(patch.fontSize);
    if (patch.animSpeed && ['0.1s','0.25s','0s'].indexOf(patch.animSpeed) >= 0) p.animSpeed = patch.animSpeed;
    savePrefs(p);
    applyPrefs(p);
    return p;
  }

  W.TGAT1Prefs = Object.freeze({
    get: loadPrefs,
    setTheme: function(t){ return updatePref({ theme: t === 'dark' ? 'midnight' : (t === 'light' ? 'daylight' : t) }); },
    setFontSize: function(v){ return updatePref({ fontSize: v }); },
    setAnimSpeed: function(v){ return updatePref({ animSpeed: v }); },
    controlHtml: controlHtml,
    sync: function(){ syncPopoverState(loadPrefs()); }
  });

  function mountControls() {
    var actions = D.querySelector('.topbar-actions, .studio-header-right');
    if (!actions || D.getElementById('tgat1UiBtn')) return;

    var btn = D.createElement('button');
    btn.id = 'tgat1UiBtn';
    btn.type = 'button';
    btn.className = 'p-ui-btn';
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'ปรับธีม ขนาดตัวอักษร และความเร็วแอนิเมชัน');
    btn.innerHTML = '<span aria-hidden="true">◐</span><span>ธีม</span>';
    var settingsBtn = actions.querySelector('#studioSettingsBtn');
    if (settingsBtn) actions.insertBefore(btn, settingsBtn);
    else actions.insertBefore(btn, actions.firstChild);

    var pop = D.createElement('div');
    pop.id = 'tgat1UiPopover';
    pop.className = 'p-ui-popover';
    pop.hidden = true;
    pop.innerHTML = controlHtml();
    D.body.appendChild(pop);

    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      var show = pop.hidden;
      pop.hidden = !show;
      btn.setAttribute('aria-expanded', String(show));
      if (show) syncPopoverState(loadPrefs());
    });

    D.addEventListener('click', function(e) {
      var target = e.target.closest('#tgat1UiPopover button, .p-ui-settings button');
      if (target) {
        var patch = {};
        if (target.hasAttribute('data-pref-theme')) patch.theme = target.getAttribute('data-pref-theme');
        if (target.hasAttribute('data-pref-font')) patch.fontSize = Number(target.getAttribute('data-pref-font'));
        if (target.hasAttribute('data-pref-speed')) patch.animSpeed = target.getAttribute('data-pref-speed');
        updatePref(patch);
        return;
      }
      if (!pop.hidden && !e.target.closest('#tgat1UiPopover') && !e.target.closest('#tgat1UiBtn')) {
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    D.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && !pop.hidden) {
        pop.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    syncPopoverState(loadPrefs());
  }

  /* Smart A/B/C/D Choice Grid: 2 cols if all 4 options < 32 chars, else 1 col */
  function enhanceChoiceGroups(root) {
    var containers = (root || D).querySelectorAll('.lh-opts, .opts, .st-options, .v14-options');
    containers.forEach(function(box) {
      var items = box.querySelectorAll(':scope > .opt, :scope > .lh-opt, :scope > .st-option, :scope > .v14-option, :scope > button');
      if (items.length !== 4) return;
      var allShort = true;
      for (var i = 0; i < items.length; i++) {
        var txt = (items[i].textContent || '').trim().replace(/\s+/g, ' ');
        if (txt.length >= 32) { allShort = false; break; }
      }
      box.classList.toggle('p-opts-2col', allShort);
      box.classList.toggle('p-opts-1col', !allShort);
    });
  }

  /* Mock Exam Timer Progress Bar (navy -> amber -> red) */
  var timerMaxSec = {};
  var timerPoll = null;
  function resetTimers() { timerMaxSec = {}; }
  function parseClockSeconds(text) {
    var m = String(text || '').match(/(\d{1,2}):(\d{2})/);
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }
  function enhanceTimers(root) {
    var nodes = (root || D).querySelectorAll('.v17-clock-urgent, .lh-countdown, [id*="timer" i], [class*="timer" i], [id*="clock" i]');
    var foundActive = false;
    nodes.forEach(function(el) {
      if (el.classList.contains('p-timer-wrap') || el.classList.contains('p-timer-fill')) return;
      var sec = parseClockSeconds(el.textContent);
      if (sec === null || sec <= 0) return;
      foundActive = true;
      var key = el.id || el.className || 'exam_timer';
      if (!timerMaxSec[key] || sec > timerMaxSec[key]) timerMaxSec[key] = sec;
      var ratio = Math.max(0, Math.min(1, sec / timerMaxSec[key]));
      var wrap = el.nextElementSibling;
      if (!wrap || !wrap.classList.contains('p-timer-wrap')) {
        wrap = D.createElement('div');
        wrap.className = 'p-timer-wrap';
        wrap.innerHTML = '<div class="p-timer-fill"></div>';
        if (el.parentNode) el.parentNode.insertBefore(wrap, el.nextSibling);
      }
      var fill = wrap.firstElementChild;
      if (fill) {
        fill.style.width = (ratio * 100).toFixed(1) + '%';
        fill.setAttribute('data-state', ratio <= 0.18 ? 'danger' : (ratio <= 0.42 ? 'warn' : 'ok'));
      }
    });
    if (foundActive && !timerPoll) {
      timerPoll = setInterval(function() {
        if (D.hidden) return;
        enhanceTimers(D.getElementById('app') || D.body);
      }, 1000);
    } else if (!foundActive && timerPoll) {
      clearInterval(timerPoll);
      timerPoll = null;
    }
  }

  /* Flashcard flip micro-animation */
  function bindFlashcardFlip() {
    D.addEventListener('click', function(e) {
      var card = e.target.closest('.st-flash');
      if (!card) return;
      card.classList.remove('p-flipping');
      void card.offsetWidth;
      card.classList.add('p-flipping');
    });
  }

  /* Safe throttled render-bus subscriber */
  var rafId = 0;
  function scheduleEnhance() {
    if (rafId) return;
    rafId = requestAnimationFrame(function() {
      rafId = 0;
      var app = D.getElementById('app') || D.body;
      enhanceChoiceGroups(app);
      enhanceTimers(app);
    });
  }

  function init() {
    applyPrefs(loadPrefs());
    mountControls();
    bindFlashcardFlip();
    scheduleEnhance();
    W.addEventListener('tgat1:vlt-begin', resetTimers);
    W.addEventListener('tgat1:nav', resetTimers);
    if (W.TGAT1RenderBus && typeof W.TGAT1RenderBus.on === 'function') {
      W.TGAT1RenderBus.on(scheduleEnhance);
    } else {
      var target = D.getElementById('app') || D.body;
      if (target && typeof MutationObserver === 'function') {
        new MutationObserver(scheduleEnhance).observe(target, { childList: true, subtree: true });
      }
    }
  }

  applyPrefs(loadPrefs());
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* v48.22.0 Theme System Update */
(function() {
  /* v48.37.0 — BUG: แผนที่นี้แปลงชื่อธีม 'ใหม่' -> 'เก่า' (midnight->deep) ซึ่ง CSS ปัจจุบัน
     ไม่มี selector data-ui-theme="deep" แล้ว (มีแค่ daylight/midnight/noir/matcha)
     ผลคือ: ผู้ใช้เลือกธีมมืด -> ถูกแปลงเป็น deep ทุกครั้งที่บูต -> กลับเป็นสว่างเอง (ไม่ต้องรีโหลด)
     แก้ที่ต้นเหตุ: ไม่แปลงชื่อที่ระบบปัจจุบันรองรับอยู่แล้ว; ถ้าจำเป็นต้องแปลงจริง ให้แปลงย้อนกลับ (เก่า->ใหม่) */
  var THEME_MAP = {
    'pure': 'daylight',
    'deep': 'midnight',
    'calm': 'noir',
    'fresh': 'matcha'
  };
  
  function migrateTheme() {
    try {
      var prefs = JSON.parse(localStorage.getItem('tgat1_ui_prefs_v1') || '{}');
      if (prefs.theme && THEME_MAP[prefs.theme]) {
        prefs.theme = THEME_MAP[prefs.theme];
        localStorage.setItem('tgat1_ui_prefs_v1', JSON.stringify(prefs));
      }
    } catch(e) {}
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', migrateTheme);
  } else {
    migrateTheme();
  }
})();
