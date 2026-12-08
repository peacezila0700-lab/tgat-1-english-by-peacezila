/* v53.3 real photos for everyday words, online only (owner's request, 3 Dec 2026 00:33).
   Hand-picked words whose Wikipedia article opens with a photo of the thing itself (animals, food, vehicles,
   objects, places). When the device is online, the flashcard / lesson word card shows that photo; offline, or if
   the photo cannot load, the Fluent 3D picture stays. Photos come from Wikipedia's page-summary API
   (lead image, licences per file, mostly CC BY-SA); the source is named on the card and linked under it.
   Only the English word is sent to Wikipedia. Results are cached in localStorage for 30 days. */
(function(){
'use strict';
var D=document,W=window,KEY='tgat1_photo_cache_v1',TTL=30*86400000;
var T={bicycle:'Bicycle',bike:'Bicycle',bus:'Bus',car:'Car',taxi:'Taxicab',train:'Train',truck:'Truck',plane:'Airplane',boat:'Boat',
  camera:'Camera',chair:'Chair',door:'Door',window:'Window',book:'Book',newspaper:'Newspaper',pen:'Ballpoint_pen',pencil:'Pencil',
  backpack:'Backpack',basket:'Basket',bag:'Handbag',battery:'Electric_battery',bread:'Bread',cheese:'Cheese',egg:'Egg_as_food',milk:'Milk',
  rice:'Rice',salt:'Salt',coffee:'Coffee',tea:'Tea',fish:'Fish',flower:'Flower',tree:'Tree',mountain:'Mountain',desert:'Desert',island:'Island',
  moon:'Moon',sun:'Sun',cloud:'Cloud',rain:'Rain',snow:'Snow',beach:'Beach',bridge:'Bridge',city:'City',garden:'Garden',house:'House',
  hotel:'Hotel',hospital:'Hospital',station:'Train_station',microscope:'Microscope',radio:'Radio_receiver',television:'Television_set',
  computer:'Laptop',phone:'Mobile_phone',umbrella:'Umbrella',scarf:'Scarf',coat:'Coat',dress:'Dress',jacket:'Jacket',shirt:'T-shirt',
  pants:'Jeans',key:'Key_(lock)',ticket:'Ticket_(admission)',luggage:'Baggage',fruit:'Fruit',vegetable:'Vegetable',meat:'Meat',dessert:'Dessert',
  basketball:'Basketball_(ball)',baseball:'Baseball_(ball)',tennis:'Tennis_ball',volleyball:'Volleyball_(ball)',badminton:'Shuttlecock',
  plant:'Houseplant',eruption:'Volcano',road:'Road',lock:'Padlock',teapot:'Teapot',spoon:'Spoon',glass:'Drinking_glass',cup:'Cup',
  guitar:'Guitar',candle:'Candle',clock:'Clock',lamp:'Lamp',mirror:'Mirror',piano:'Piano',ship:'Ship',helicopter:'Helicopter',tractor:'Tractor'};
function safeImgUrl(raw){try{var u=new URL(String(raw||''));return u.protocol==='https:'&&u.hostname==='upload.wikimedia.org'?u.href:''}catch(e){return ''}}
function safePageUrl(raw){try{var u=new URL(String(raw||''));return u.protocol==='https:'&&(u.hostname==='wikipedia.org'||u.hostname.endsWith('.wikipedia.org'))?u.href:''}catch(e){return ''}}
function cache(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
function put(title,v){try{var c=cache();c[title]=v;var ks=Object.keys(c);if(ks.length>200)ks.sort(function(a,b){return (c[a].t||0)-(c[b].t||0)}).slice(0,ks.length-200).forEach(function(k){delete c[k]});localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}}
var inflight={};
function photo(word){
  var title=T[String(word||'').trim().toLowerCase()];if(!title)return Promise.resolve(null);
  var c=cache()[title];if(c&&Date.now()-c.t<TTL){var s0=safeImgUrl(c.src),p0=safePageUrl(c.page);return Promise.resolve(s0?{src:s0,page:p0||('https://en.wikipedia.org/wiki/'+encodeURIComponent(title)),t:c.t}:null)}
  if(!navigator.onLine||!W.fetch)return Promise.resolve(null);
  if(inflight[title])return inflight[title];
  inflight[title]=fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title),{headers:{'Accept':'application/json'}})
    .then(function(r){return r.ok?r.json():null}).then(function(j){
      var src=safeImgUrl(j&&j.type==='standard'&&j.thumbnail&&j.thumbnail.source||'');
      var page=safePageUrl(j&&j.content_urls&&j.content_urls.desktop&&j.content_urls.desktop.page||'')||('https://en.wikipedia.org/wiki/'+encodeURIComponent(title));
      var v={src:src,page:page,t:Date.now()};
      put(title,v);delete inflight[title];return src?v:null})
    .catch(function(){delete inflight[title];return null});
  return inflight[title];
}
function show(host,anchor,word){
  photo(word).then(function(v){
    if(!v||!host.isConnected)return;
    var cur=host.querySelector(':scope > .wph');if(cur&&cur.getAttribute('data-w')===word)return;if(cur)cur.remove();
    var f=D.createElement('figure');f.className='wph';f.setAttribute('data-w',word);
    var img=new Image();img.alt='ภาพถ่าย: '+word;img.decoding='async';img.referrerPolicy='no-referrer';var imgHref=safeImgUrl(v.src);if(!imgHref)return;img.src=imgHref;
    img.onload=function(){f.classList.add('on');var pic=host.querySelector(':scope > .wp-img');if(pic)pic.style.display='none';
      // source link outside the tappable card (no link inside a button), only once the photo is really there
      var card=host.closest('.st-card');var row=card&&card.querySelector('.ap-row');
      if(row&&!row.querySelector('.wph-src')){var pHref=safePageUrl(v.page);if(pHref){var a=D.createElement('a');a.className='wph-src';a.href=pHref;a.target='_blank';a.rel='noopener';a.textContent='ที่มาของภาพ';row.appendChild(a)}}};
    img.onerror=function(){f.remove()};
    var cap=D.createElement('figcaption');cap.textContent='ภาพจาก Wikipedia';
    f.appendChild(img);f.appendChild(cap);host.insertBefore(f,anchor||host.firstChild);
  });
}
function decorate(){
  var app=D.getElementById('app');if(!app||!navigator.onLine)return;
  app.querySelectorAll('.st-flash').forEach(function(f){var inner=f.firstElementChild||f,card=f.closest('.st-card');
    var d=card&&card.querySelector('.v15-flash-detail strong'),wEl=f.querySelector('.st-flash-word');var w=(d?d.textContent:(wEl&&!wEl.querySelector('.st-flash-th')?wEl.textContent:'')).trim();
    if(w&&T[w.toLowerCase()])show(inner,inner.firstChild,w)});
  app.querySelectorAll('h1.lh-word').forEach(function(h){var w=h.textContent.replace(/\s+/g,' ').trim();if(T[w.toLowerCase()])show(h.parentElement,h,w)});
  var modal=D.querySelector('#studioModal .st-modal-box, .st-modal .st-modal-box');
  if(modal){var tEl=modal.querySelector('.st-title.u-fs-28');if(tEl){var mw=tEl.textContent.trim();if(T[mw.toLowerCase()])show(tEl.parentElement,tEl,mw)}}
}
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{decorate()}catch(e){}})}
function start(){if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(run);if(W.TGAT1RenderBus.onBody)W.TGAT1RenderBus.onBody(run)}W.addEventListener('online',run);run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1WordPhotos=Object.freeze({words:function(){return Object.keys(T)},photo:photo,_safeImgUrl:safeImgUrl,_safePageUrl:safePageUrl});
})();
