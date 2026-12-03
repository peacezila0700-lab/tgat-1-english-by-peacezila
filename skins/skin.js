/* TGAT1 skins (v49 prototype): one app, three looks.
   103 = this app's own look (default). 101 = "Warm Paper" and 102 = "Modern Vibrant", reproduced from the original
   29-Nov-2026 builds (tgat1_studio_v2.zip / tgat1_studio_v5.zip). Only presentation changes: every page, lesson,
   game, score and setting is the same 103 code underneath, so switching skins never touches the learner's data.
   Layers: skins/skin-<id>.base.css  = the original stylesheets, scoped to html[data-skin] .skx (generated)
           skins/skin-<id>.map.css   = the same look applied to 103's own screens (lesson flow, games, cards)
           this file                 = skin choice + the parts whose layout differs (top bar, bottom nav, home)
   Storage: localStorage "tgat1_skin_v1" = "101" | "102" (absent = 103). */
(function(){
'use strict';
var D=document,W=window,KEY='tgat1_skin_v1',H=D.documentElement;
var SKINS=[{id:'103',name:'Studio',desc:'ขาวสะอาด เรียบ อ่านสบาย (ค่าเริ่มต้น)'},{id:'101',name:'Warm Paper',desc:'โทนกระดาษครีม ปุ่มน้ำตาลนูน เรียบง่าย'}];
function get(){try{var s=localStorage.getItem(KEY);return s==='101'?s:'103'}catch(e){return '103'}}
var ICONS={"fire": "<path d=\"M208,144a80,80,0,0,1-160,0c0-30.57,14.42-58.26,31-80l33,32,26.27-72C159.86,41.92,208,88.15,208,144Z\" opacity=\"0.2\"/><path d=\"M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z\"/>", "star": "<path d=\"M229.06,108.79l-48.7,42,14.88,62.79a8.4,8.4,0,0,1-12.52,9.17L128,189.09,73.28,222.74a8.4,8.4,0,0,1-12.52-9.17l14.88-62.79-48.7-42A8.46,8.46,0,0,1,31.73,94L95.64,88.8l24.62-59.6a8.36,8.36,0,0,1,15.48,0l24.62,59.6L224.27,94A8.46,8.46,0,0,1,229.06,108.79Z\" opacity=\"0.2\"/><path d=\"M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z\"/>", "calendar-check": "<path d=\"M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z\" opacity=\"0.2\"/><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/>", "play": "<path d=\"M228.23,134.69,84.15,222.81A8,8,0,0,1,72,216.12V39.88a8,8,0,0,1,12.15-6.69l144.08,88.12A7.82,7.82,0,0,1,228.23,134.69Z\" opacity=\"0.2\"/><path d=\"M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,39.87V216.13A15.94,15.94,0,0,0,80,232a16.07,16.07,0,0,0,8.36-2.35L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z\"/>", "lightning": "<path d=\"M96,240l16-80L48,136,160,16,144,96l64,24Z\" opacity=\"0.2\"/><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/>", "path": "<path d=\"M224,200a24,24,0,1,1-24-24A24,24,0,0,1,224,200Z\" opacity=\"0.2\"/><path d=\"M200,168a32.06,32.06,0,0,0-31,24H72a32,32,0,0,1,0-64h96a40,40,0,0,0,0-80H72a8,8,0,0,0,0,16h96a24,24,0,0,1,0,48H72a48,48,0,0,0,0,96h97a32,32,0,1,0,31-40Zm0,48a16,16,0,1,1,16-16A16,16,0,0,1,200,216Z\"/>", "cards": "<path d=\"M192,88V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V88a8,8,0,0,1,8-8H184A8,8,0,0,1,192,88Z\" opacity=\"0.2\"/><path d=\"M184,72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V88A16,16,0,0,0,184,72Zm0,128H40V88H184V200ZM232,56V176a8,8,0,0,1-16,0V56H64a8,8,0,0,1,0-16H216A16,16,0,0,1,232,56Z\"/>", "exam": "<path d=\"M224,56V216l-32-16-32,16-32-16L96,216,64,200,32,216V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z\" opacity=\"0.2\"/><path d=\"M216,40H40A16,16,0,0,0,24,56V216a8,8,0,0,0,11.58,7.16L64,208.94l28.42,14.22a8,8,0,0,0,7.16,0L128,208.94l28.42,14.22a8,8,0,0,0,7.16,0L192,208.94l28.42,14.22A8,8,0,0,0,232,216V56A16,16,0,0,0,216,40Zm0,163.06-20.42-10.22a8,8,0,0,0-7.16,0L160,207.06l-28.42-14.22a8,8,0,0,0-7.16,0L96,207.06,67.58,192.84a8,8,0,0,0-7.16,0L40,203.06V56H216ZM60.42,167.16a8,8,0,0,0,10.74-3.58L76.94,152h38.12l5.78,11.58a8,8,0,1,0,14.32-7.16l-32-64a8,8,0,0,0-14.32,0l-32,64A8,8,0,0,0,60.42,167.16ZM96,113.89,107.06,136H84.94ZM136,128a8,8,0,0,1,8-8h16V104a8,8,0,0,1,16,0v16h16a8,8,0,0,1,0,16H176v16a8,8,0,0,1-16,0V136H144A8,8,0,0,1,136,128Z\"/>", "game-controller": "<path d=\"M216.86,207.57a28,28,0,0,1-24.66-7.77L150.09,152H172a51.94,51.94,0,0,0,51.2-61h0l16.36,84.17A28,28,0,0,1,216.86,207.57Z\" opacity=\"0.2\"/><path d=\"M176,112H152a8,8,0,0,1,0-16h24a8,8,0,0,1,0,16ZM104,96H96V88a8,8,0,0,0-16,0v8H72a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0v-8h8a8,8,0,0,0,0-16ZM241.48,200.65a36,36,0,0,1-54.94,4.81c-.12-.12-.24-.24-.35-.37L146.48,160h-37L69.81,205.09l-.35.37A36.08,36.08,0,0,1,44,216,36,36,0,0,1,8.56,173.75a.68.68,0,0,1,0-.14L24.93,89.52A59.88,59.88,0,0,1,83.89,40H172a60.08,60.08,0,0,1,59,49.25c0,.06,0,.12,0,.18l16.37,84.17a.68.68,0,0,1,0,.14A35.74,35.74,0,0,1,241.48,200.65ZM172,144a44,44,0,0,0,0-88H83.89A43.9,43.9,0,0,0,40.68,92.37l0,.13L24.3,176.59A20,20,0,0,0,58,194.3l41.92-47.59a8,8,0,0,1,6-2.71Zm59.7,32.59-8.74-45A60,60,0,0,1,172,160h-4.2L198,194.31a20.09,20.09,0,0,0,17.46,5.39,20,20,0,0,0,16.23-23.11Z\"/>", "user-circle": "<path d=\"M224,128a95.76,95.76,0,0,1-31.8,71.37A72,72,0,0,0,128,160a40,40,0,1,0-40-40,40,40,0,0,0,40,40,72,72,0,0,0-64.2,39.37h0A96,96,0,1,1,224,128Z\" opacity=\"0.2\"/><path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM74.08,197.5a64,64,0,0,1,107.84,0,87.83,87.83,0,0,1-107.84,0ZM96,120a32,32,0,1,1,32,32A32,32,0,0,1,96,120Zm97.76,66.41a79.66,79.66,0,0,0-36.06-28.75,48,48,0,1,0-59.4,0,79.66,79.66,0,0,0-36.06,28.75,88,88,0,1,1,131.52,0Z\"/>", "crown": "<path d=\"M216.71,99.73l-15.6,93.59a8,8,0,0,1-7.89,6.68H62.78a8,8,0,0,1-7.89-6.68L39.29,99.73l.08,0a19.82,19.82,0,0,0,9.22-4.16h0L88,144l32-73.65h0a20,20,0,0,0,15.92,0h0L168,144l39.39-48.48h0a19.82,19.82,0,0,0,9.22,4.16Z\" opacity=\"0.2\"/><path d=\"M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80ZM128,40a12,12,0,1,1-12,12A12,12,0,0,1,128,40ZM24,80A12,12,0,1,1,36,92,12,12,0,0,1,24,80ZM193.22,192H62.78L48.86,108.52,81.79,149A8,8,0,0,0,88,152a7.83,7.83,0,0,0,1.08-.07,8,8,0,0,0,6.26-4.74l29.3-67.4a27,27,0,0,0,6.72,0l29.3,67.4a8,8,0,0,0,6.26,4.74A7.83,7.83,0,0,0,168,152a8,8,0,0,0,6.21-3l32.93-40.52ZM220,92a12,12,0,1,1,12-12A12,12,0,0,1,220,92Z\"/>", "moon": "<path d=\"M227.89,147.89A96,96,0,1,1,108.11,28.11,96.09,96.09,0,0,0,227.89,147.89Z\" opacity=\"0.2\"/><path d=\"M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z\"/>", "sun": "<path d=\"M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z\" opacity=\"0.2\"/><path d=\"M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z\"/>", "speaker-high": "<path d=\"M80,88v80H32a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8Z\" opacity=\"0.2\"/><path d=\"M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z\"/>", "speaker-slash": "<path d=\"M80,88v80H32a8,8,0,0,1-8-8V96a8,8,0,0,1,8-8Z\" opacity=\"0.2\"/><path d=\"M53.92,34.62A8,8,0,1,0,42.08,45.38L73.55,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V175.09l42.08,46.29a8,8,0,1,0,11.84-10.76ZM32,96H72v64H32ZM144,207.64,88,164.09V95.89l56,61.6Zm42-63.77a24,24,0,0,0,0-31.72,8,8,0,1,1,12-10.57,40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.59Zm-80.16-76a8,8,0,0,1,1.4-11.23l39.85-31A8,8,0,0,1,160,32v74.83a8,8,0,0,1-16,0V48.36l-26.94,21A8,8,0,0,1,105.84,67.91ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z\"/>", "list": "<path d=\"M216,64V192H40V64Z\" opacity=\"0.2\"/><path d=\"M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z\"/>", "house": "<path d=\"M216,120v96H152V152H104v64H40V120a8,8,0,0,1,2.34-5.66l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,216,120Z\" opacity=\"0.2\"/><path d=\"M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z\"/>", "flag-checkered": "<path d=\"M224,56v60c-19.89,17.23-38.23,18.39-56,13.48v-60C185.76,74.39,204.11,73.23,224,56ZM104,102.52v-60C86.24,37.61,67.89,38.77,48,56v60c19.89-17.22,38.23-18.39,56-13.48v60c21.62,6,42.38,21,64,27v-60c-21.62-6-42.38-21-64-27Z\" opacity=\"0.2\"/><path d=\"M227.32,48.75A8,8,0,0,0,218.76,50c-28,24.22-51.72,12.48-79.21-1.13C111.07,34.76,78.78,18.79,42.76,50A8,8,0,0,0,40,56V224a8,8,0,0,0,16,0V179.77c26.79-21.16,49.87-9.75,76.45,3.41,28.49,14.09,60.77,30.06,96.79-1.13a8,8,0,0,0,2.76-6V56A8,8,0,0,0,227.32,48.75ZM216,71.6v40.65c-14,11.06-27,13.22-40,10.88V79.34A60.05,60.05,0,0,0,216,71.6Zm-56,3.76v43c-6.66-2.67-13.43-6-20.45-9.48-8.82-4.37-18-8.91-27.55-12.18v-43c6.66,2.66,13.43,6,20.45,9.48C141.27,67.55,150.46,72.09,160,75.36ZM96,48.91V92.69a60.06,60.06,0,0,0-40,7.75V59.78C70,48.72,83,46.57,96,48.91ZM86.58,152A60.06,60.06,0,0,0,56,160.43V119.78c14-11.06,27-13.22,40-10.88v43.8A65.61,65.61,0,0,0,86.58,152ZM112,156.67v-43c6.66,2.66,13.43,6,20.45,9.48,8.82,4.37,18,8.9,27.55,12.17v43c-6.66-2.67-13.43-6-20.45-9.48C130.73,164.47,121.54,159.94,112,156.67Zm64,26.45v-43.8a65.61,65.61,0,0,0,9.42.72A60.11,60.11,0,0,0,216,131.57v40.68C202,183.31,189,185.46,176,183.12Z\"/>"};
function ic(n){return '<i class="phi ph-'+n+'" aria-hidden="true"><svg viewBox="0 0 256 256" width="1em" height="1em" fill="currentColor" focusable="false">'+(ICONS[n]||'')+'</svg></i>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function call(f){try{return typeof W[f]==='function'?W[f]():null}catch(e){return null}}
function cur(){try{return typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:'home'}catch(e){return 'home'}}
function go(p){try{if(typeof W.studioNav==='function')W.studioNav(p)}catch(e){}}

/* ---------------- 102 mascot (copied from the original fx.js; graduation-cap owl, 5 expressions) */
function spark(x,y,sc,fill){return '<path transform="translate('+x+' '+y+') scale('+sc+')" d="M0 -8 L2.2 -2.2 L8 0 L2.2 2.2 L0 8 L-2.2 2.2 L-8 0 L-2.2 -2.2Z" fill="'+fill+'"/>'}
function wing(cx,cy,rot){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="9" ry="19" transform="rotate('+rot+' '+cx+' '+cy+')" fill="#2563EB" stroke="#1D4ED8" stroke-width="2.5"/>'}
function eyeOpen(cx,px,py){return '<circle cx="'+cx+'" cy="66" r="13" fill="#fff" stroke="#1D4ED8" stroke-width="2"/><circle cx="'+px+'" cy="'+py+'" r="6" fill="#0F172A"/><circle cx="'+(px+2)+'" cy="'+(py-2.5)+'" r="2" fill="#fff"/>'}
function eyeHappy(cx){return '<path d="M'+(cx-10)+' 69 q10 -14 20 0" fill="none" stroke="#0F172A" stroke-width="4.5" stroke-linecap="round"/>'}
var LABEL={wave:'โบกมือทักทาย',think:'กำลังคิด',cheer:'ดีใจ เชียร์',comfort:'ปลอบใจ',celebrate:'ฉลอง'};
var SAY={wave:['สวัสดีน้อง ๆ! วันนี้พี่ติวให้เอง ไปลุยกันเลย','ฮัลโหล! พร้อมเก็บคะแนน TGAT1 กันหรือยัง'],cheer:['เก่งมาก! ข้อนี้น้องตอบถูกเป๊ะ','ใช่เลย! ไปข้อต่อไปกัน','สุดยอด ฟอร์มกำลังมาเลยนะ'],comfort:['ไม่เป็นไรนะ พลาดแล้วจำได้แม่นกว่าเดิม','ข้อนี้ยากจริง ๆ ไว้พี่ช่วยทบทวนนะ','ไม่ต้องห่วง ลองใหม่ได้เสมอ']};
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function owl(expr,size){
  return ''; /* v52: no mascot (owner's decision, 2 Dec 2026); the drawing below is kept only for reference */
  size=size||88;expr=LABEL[expr]?expr:'cheer';var happy=(expr==='cheer'||expr==='celebrate'),s='';
  if(happy)s+=wing(15,52,-30)+wing(105,52,30);else if(expr==='wave')s+=wing(20,80,15)+wing(106,54,28);else if(expr==='think')s+=wing(20,80,15);else s+=wing(20,80,15)+wing(100,80,-15);
  s+='<ellipse cx="46" cy="110" rx="10" ry="4.5" fill="#F59E0B"/><ellipse cx="74" cy="110" rx="10" ry="4.5" fill="#F59E0B"/>';
  s+='<ellipse cx="60" cy="72" rx="40" ry="38" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3"/><ellipse cx="60" cy="88" rx="24" ry="20" fill="#DBEAFE"/>';
  if(happy)s+=eyeHappy(45)+eyeHappy(75);else if(expr==='think')s+=eyeOpen(45,49,62)+eyeOpen(75,79,62);else if(expr==='comfort')s+=eyeOpen(45,45,70)+eyeOpen(75,75,70);else s+=eyeOpen(45,46,67)+eyeOpen(75,74,67);
  if(expr!=='think')s+='<ellipse cx="30" cy="82" rx="6" ry="3.5" fill="#FDA4AF" opacity=".75"/><ellipse cx="90" cy="82" rx="6" ry="3.5" fill="#FDA4AF" opacity=".75"/>';
  s+='<path d="M53 74 H67 L60 85 Z" fill="#F59E0B" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round"/>';
  if(expr==='wave')s+='<path d="M113 38 q5 6 0 12 M118 33 q9 11 0 22" fill="none" stroke="#60A5FA" stroke-width="3" stroke-linecap="round"/>';
  if(expr==='comfort'){s+='<ellipse cx="84" cy="92" rx="8" ry="15" transform="rotate(-40 84 92)" fill="#2563EB" stroke="#1D4ED8" stroke-width="2.5"/>';s+='<path d="M80 84 c-4 -5 -11 0 -6 6 l6 6 6 -6 c5 -6 -2 -11 -6 -6z" fill="#FB7185"/>';}
  if(expr==='cheer')s+=spark(10,22,1,'#F59E0B')+spark(110,26,.8,'#F97316')+spark(100,8,.6,'#7C3AED');
  s+='<path d="M42 44 v8 q18 9 36 0 v-8 z" fill="#334155"/><path d="M26 36 L60 20 L94 36 L60 52 Z" fill="#1E293B"/><path d="M94 36 v14" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/><circle cx="94" cy="53" r="4" fill="#F59E0B"/>';
  return '<svg class="mascot" data-expr="'+expr+'" viewBox="0 0 120 120" width="'+size+'" height="'+size+'" role="img" aria-label="มาสคอตติวเตอร์: '+LABEL[expr]+'">'+s+'</svg>';
}
/* 101 mascot (copied from the original core.js): a round face, smiling or not */
function face(ok){return ''; /* v52: no mascot */ return '<svg viewBox="0 0 120 120" width="88" height="88" role="img" aria-label="'+(ok?'ยิ้ม':'ยังไม่ถูก')+'"><circle cx="60" cy="60" r="52" fill="#f4d6a9"/><circle cx="45" cy="50" r="6"/><circle cx="75" cy="50" r="6"/><path d="M40 '+(ok?72:82)+' Q60 '+(ok?92:62)+' 80 '+(ok?72:82)+'" stroke="#2b2318" stroke-width="6" fill="none" stroke-linecap="round"/></svg>'}

/* ---------------- chrome: top bar + bottom nav in the original markup */
var NAV=[['learn.html','hub','path','เรียน'],['vocab.html','vocab','cards','คำศัพท์'],['quiz.html','exam','exam','สนามสอบ'],['arcade.html','game','game-controller','อาร์เคด'],['profile.html','profile','user-circle','โปรไฟล์']];
var PAGE_OF={hub:'hub',vocab:'vocab',exam:'exam',game:'game',profile:'profile'};
function dark(){return H.getAttribute('data-theme')==='dark'}
function brandMark(id){return id==='102'?'<span class="brand-mark"><svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect y="3" width="32" height="29" rx="10" fill="#1D4ED8"/><rect width="32" height="29" rx="10" fill="#2563EB"/><path d="M9 10h14M16 10v13" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg></span>':''}
function chrome(){
  var id=get();var t=D.getElementById('skTop'),n=D.getElementById('skNav');
  if(id==='103'){if(t)t.remove();if(n)n.remove();return}
  var top='<header class="topbar"><a class="brand" href="#" data-sk-home="1">'+brandMark(id)+'TGAT1 English Studio</a>'+
    (id==='102'?'<button type="button" class="theme-toggle" data-sk-theme="1" aria-label="'+(dark()?'เปลี่ยนเป็นโหมดสว่าง':'เปลี่ยนเป็นโหมดมืด')+'">'+ic(dark()?'sun':'moon')+'</button>':'')+
    '<button type="button" class="btn alt sk-menu" data-sk-menu="1" aria-label="เปิดเมนูทั้งหมด">'+(id==='102'?ic('list'):'☰')+' เมนู</button></header>';
  var nav='<nav class="nav" aria-label="เมนูหลัก">'+NAV.map(function(x){return '<a href="'+x[0]+'" data-sk-nav="'+x[1]+'">'+(id==='102'?ic(x[2])+'<span>'+x[3]+'</span>':x[3])+'</a>'}).join('')+'</nav>';
  if(!t){t=D.createElement('div');t.id='skTop';D.body.insertBefore(t,D.body.firstChild)}
  if(!n){n=D.createElement('div');n.id='skNav';D.body.appendChild(n)}
  t.className='skx sk-top';t.innerHTML=top;n.className='skx sk-navwrap';n.innerHTML=nav;active();
}
function active(){var p=cur();D.querySelectorAll('#skNav a').forEach(function(a){var on=a.getAttribute('data-sk-nav')===PAGE_OF[p];a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
D.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-sk-nav],[data-sk-home],[data-sk-theme],[data-sk-menu],[data-sk-set],[data-sk-warm],[data-sk-go]');if(!a)return;
  if(a.hasAttribute('data-sk-nav')){e.preventDefault();go(a.getAttribute('data-sk-nav'))}
  else if(a.hasAttribute('data-sk-home')){e.preventDefault();go('home')}
  else if(a.hasAttribute('data-sk-theme')){try{W.TGAT1Prefs.setTheme(dark()?'light':'dark')}catch(_){}chrome()}
  else if(a.hasAttribute('data-sk-menu')){var h=D.getElementById('studioHamburger');if(h)h.click()}
  else if(a.hasAttribute('data-sk-set')){set(a.getAttribute('data-sk-set'))}
  else if(a.hasAttribute('data-sk-go')){e.preventDefault();try{W.TGAT1Hub.continue()}catch(_){go('hub')}}
  else if(a.hasAttribute('data-sk-warm')){warmPick(a)}
},true);

/* ---------------- home slot (original home layout, 103 data) */
var WARM=null;
function warmItem(){
  if(WARM)return WARM;var C=W.TGAT1_HUB_CURRICULUM;if(!C||!C.items)return null;
  var qr=C.items.filter(function(r){return /^Q: /.test(r[3])&&!r[4]});if(!qr.length)return null;
  var d=new Date(),k=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%qr.length;var r=qr[k];
  WARM={stem:r[3],opts:r[5],ans:r[6],why:r[8]};return WARM;
}
function warmPick(b){
  var w=warmItem();if(!w)return;var box=b.closest('.sk-warm');if(!box||box.getAttribute('data-done'))return;box.setAttribute('data-done','1');
  var i=+b.getAttribute('data-sk-warm'),ok=i===w.ans,id=get();
  box.querySelectorAll('[data-sk-warm]').forEach(function(x){var j=+x.getAttribute('data-sk-warm');x.classList.add('is-done');if(j===w.ans)x.classList.add(id==='102'?'is-correct':'sk-ok');else if(j===i)x.classList.add(id==='102'?'is-wrong':'sk-bad');x.setAttribute('aria-disabled','true')});
  var fb=box.querySelector('#fb');if(!fb)return;fb.setAttribute('data-state',ok?'ok':'bad');
  fb.innerHTML=id==='102'?'<span class="tutor" data-expr="'+(ok?'cheer':'comfort')+'">'+owl(ok?'cheer':'comfort',64)+'<span class="tutor-say">'+esc(pick(SAY[ok?'cheer':'comfort']))+'</span></span><p>'+esc(w.why)+'</p>'
    :face(ok)+' <b>'+(ok?'ถูกต้อง!':'ยังไม่ถูก')+'</b><p>'+esc(w.why)+'</p>';
}
function homeHtml(id){
  var pl={};try{pl=W.TGAT1Hub.plan()||{}}catch(e){}
  var na={};try{na=W.TGAT1Hub.nextAction()||{}}catch(e){}
  var chs=(W.TGAT1_PATH_DATA&&W.TGAT1_PATH_DATA.chapters)||[],total=chs.length||36;
  var u=Math.max(1,Math.min(total,+na.u||1)),ch=chs[u-1]||{};var passed=Math.max(0,total-(+pl.remainCh||total));
  var w=warmItem();
  var warm=w?'<p>'+esc(w.stem)+'</p>'+w.opts.map(function(o,i){return '<button type="button" class="btn alt qopt" data-sk-warm="'+i+'">'+esc(o)+'</button>'}).join('')+'<div id="fb"></div>':'<p>ยังโหลดคำถามไม่เสร็จ</p>';
  if(id==='101')return '<div class="sk-main"><section class="hero"><div class="card"><h1>เริ่มแบบไม่หลงทาง</h1><p>กดปุ่มเดียวแล้วไปด่านต่อทันที</p><a class="btn" href="#" data-sk-go="1">ลุยด่านต่อไป</a><p id="compact">ความคืบหน้า: บทที่ '+u+'/'+total+'</p></div><div class="card sk-warm"><h3>อุ่นเครื่อง 1 ข้อ</h3><div id="warm">'+warm+'</div></div></section></div>';
  var xp=call('studioXP')||0,streak=call('studioStreak')||0,lv=Math.floor(xp/100)+1;
  var exam=pl.daysLeft!=null?'<b id="exam-n">'+pl.daysLeft+' วัน</b><small id="exam-l">ถึงวันสอบ TGAT</small>':'<b id="exam-n">—</b><small id="exam-l">แตะเพื่อตั้งวันสอบ</small>';
  return '<div class="sk-main"><section class="status-row" aria-label="สถานะของคุณ">'+
    '<div class="pill fire"><span class="pi">'+ic('fire')+'</span><span class="pv"><b data-sk-count="'+streak+'">'+streak+'</b><small>วันติดต่อกัน</small></span></div>'+
    '<div class="pill gold"><span class="pi">'+ic('star')+'</span><span class="pv"><b data-sk-count="'+xp+'">'+Number(xp).toLocaleString()+'</b><small>XP · Lv '+lv+'</small></span></div>'+
    '<button type="button" class="pill exam" data-sk-nav="hub"><span class="pi">'+ic('calendar-check')+'</span><span class="pv">'+exam+'</span></button></section>'+
    '<section class="hero"><div class="card hero-card"><div class="hero-head"><div class="hero-mascot">'+owl('wave',92)+'</div><div><span class="eyebrow">ภารกิจวันนี้</span><h1>เริ่มแบบไม่หลงทาง</h1></div></div>'+
    '<div class="hero-body"><p>กดปุ่มเดียวแล้วไปด่านต่อทันที</p><div id="hero-next"><span class="next-chip">'+ic('flag-checkered')+'บทที่ '+u+'</span><div class="next-title">'+esc(ch.title||'')+'</div><div class="next-sub">'+esc(ch.en||'')+(ch.minutes?' · '+ch.minutes+' นาที':'')+'</div></div>'+
    '<div class="progress"><span style="width:'+Math.max(2,Math.round(u/total*100))+'%"></span></div><p id="compact">ความคืบหน้า: บทที่ '+u+'/'+total+' · ผ่านแล้ว '+passed+' บท</p><p class="hero-say">'+esc(pick(SAY.wave))+'</p>'+
    '<a class="btn xl" href="#" data-sk-go="1">'+ic('play')+'ลุยด่านต่อไป</a></div></div>'+
    '<div class="card warm-card sk-warm"><div class="card-head"><span class="ico-badge t-amber">'+ic('lightning')+'</span><h3>อุ่นเครื่อง 1 ข้อ</h3></div><div id="warm">'+warm+'</div></div></section></div>';
}
function decorate(){
  var id=get(),app=D.getElementById('app');if(!app)return;
  var old=app.querySelector(':scope > .sk-home');
  if(id==='103'||W.TGAT1Home||cur()!=='home'||!app.querySelector('.dash-home')){if(old)old.remove();app.classList.remove('sk-has-home');}
  else if(!old){var s=D.createElement('div');s.className='skx sk-home';s.innerHTML=homeHtml(id);app.insertBefore(s,app.firstChild);app.classList.add('sk-has-home');s.querySelectorAll('[data-sk-count]').forEach(function(el){countUp(el,el.getAttribute('data-sk-count'),900)})}
  // game screen: original arcade header above the running game
  var g=app.querySelector(':scope > .sk-arcade');
  if(id!=='103'&&cur()==='game'&&app.querySelector(':scope > .qt')){
    var chip=app.querySelector('.qt .chip'),combo=chip?chip.textContent.trim():'0';
    var html=id==='102'?'<div class="card game-card sk-gamehead"><div class="sk-gh"><span class="ico-badge sq">'+ic('lightning')+'</span><h1>อาร์เคดคำศัพท์</h1><p>เลือกคำแปลให้ไว ตอบถูกติดกันเพื่อสะสมคอมโบ</p><div class="sk-ghpills"><span class="pill sk-best"><span class="pi">'+ic('crown')+'</span><span class="pv"><b>'+esc(combo)+'</b><small>คอมโบ</small></span></span></div></div></div>'
      :'<div class="card sk-gamehead"><h1>อาร์เคดคำศัพท์</h1><p>คอมโบ '+esc(combo)+'</p></div>';
    if(!g){g=D.createElement('div');g.className='skx sk-arcade';g.setAttribute('data-page','arcade');app.insertBefore(g,app.firstChild)}
    if(g.innerHTML!==html)g.innerHTML=html;
  }else if(g)g.remove();
  if(id==='102'){var L='ABCDEFGH';var os=app.querySelectorAll(':scope > .opt');for(var k=0;k<os.length;k++){if(os[k].getAttribute('data-sk-l')!==L[k])os[k].setAttribute('data-sk-l',L[k])}}
  active();
}

/* ---------------- effects in the skins' own style (respect the customization center and reduced motion) */
function motionOK(){if(H.getAttribute('data-cz-fx')==='off'||H.getAttribute('data-motion')==='off')return false;return !(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches&&H.getAttribute('data-motion')!=='full')}
function countUp(el,to,ms){if(!el)return;to=+to||0;if(!motionOK()||to<=0){el.textContent=to.toLocaleString();return}var t0=null;function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/ms);var e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e).toLocaleString();if(k<1)W.requestAnimationFrame(step)}W.requestAnimationFrame(step)}
/* the tutor mascot reacts next to Learning Hub feedback (102: owl with a speech bubble, 101: the round face) */
function tutorize(){return; /* v52: no mascot */ var id=get();if(id==='103')return;var fbs=D.querySelectorAll('#app .lh-fb:not([data-sk-tutor])');
  for(var i=0;i<fbs.length;i++){var fb=fbs[i];fb.setAttribute('data-sk-tutor','1');var ok=fb.classList.contains('good');var b=fb.querySelector('b');
    var t=D.createElement('span');t.className='skx-tutor';
    t.innerHTML=id==='102'?'<span class="tutor" data-expr="'+(ok?'cheer':'comfort')+'">'+owl(ok?'cheer':'comfort',56)+'<span class="tutor-say">'+esc(pick(SAY[ok?'cheer':'comfort']))+'</span></span>':face(ok).replace('width="88" height="88"','width="44" height="44"');
    fb.insertBefore(t,fb.firstChild)}}
/* ---------------- settings: skin picker (added to the 103 settings page and exposed as TGAT1Skin) */
function pickerHtml(){var c=get();return '<section class="st-card sk-picker" aria-labelledby="skPickH"><h2 id="skPickH" class="st-title" style="font-size:20px">หน้าตาแอป (สกิน)</h2><p class="st-subtitle">เปลี่ยนได้ตลอด ข้อมูลการเรียนทั้งหมดอยู่ครบ</p><div class="sk-choices" role="radiogroup" aria-label="เลือกสกิน">'+
  SKINS.map(function(s){return '<button type="button" role="radio" aria-checked="'+(s.id===c)+'" class="sk-choice sk-c'+s.id+'" data-sk-set="'+s.id+'"><span class="sk-sw" aria-hidden="true"><i></i><i></i><i></i></span><b>'+s.name+'</b><small>'+s.desc+'</small></button>'}).join('')+'</div></section>'}
function settingsHook(){var app=D.getElementById('app');if(W.TGAT1Custom||!app||cur()!=='settings'||app.querySelector('.sk-picker'))return;var d=D.createElement('div');d.innerHTML=pickerHtml();app.insertBefore(d.firstChild,app.firstChild)}
function set(id){
  id=id==='101'?id:'103';try{if(id==='103')localStorage.removeItem(KEY);else localStorage.setItem(KEY,id)}catch(e){}
  if(id==='103')H.removeAttribute('data-skin');else H.setAttribute('data-skin',id);
  chrome();var p=cur();go(p);setTimeout(function(){decorate();var pk=D.querySelector('.sk-picker');if(pk){pk.outerHTML=pickerHtml()}else settingsHook()},0);
}
var mo=null,pending=false;
function onMut(){if(pending)return;pending=true;(W.requestAnimationFrame||setTimeout)(function(){pending=false;decorate();settingsHook();tutorize()})}
function start(){chrome();var app=D.getElementById('app');if(app&&W.MutationObserver){mo=new MutationObserver(onMut);mo.observe(app,{childList:true,subtree:true,characterData:true})}
  var uc=W.studioUpdateChrome;if(typeof uc==='function'&&!uc.__sk){var w=function(){var r=uc.apply(this,arguments);onMut();return r};w.__sk=1;W.studioUpdateChrome=w}
  new MutationObserver(function(){if(get()==='102'){var b=D.querySelector('#skTop [data-sk-theme]');if(b&&b.innerHTML.indexOf(dark()?'ph-sun':'ph-moon')<0)chrome()}}).observe(H,{attributes:true,attributeFilter:['data-theme']});
  decorate();}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1Skin=Object.freeze({get:get,set:set,list:function(){return SKINS.slice()},pickerHtml:pickerHtml});
})();
