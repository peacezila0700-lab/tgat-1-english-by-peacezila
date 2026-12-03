// Dev helper: screenshots of pages × skins at a viewport. Usage:
// node tools/shot.mjs <outprefix> <w>x<h> <skins comma: 103,101,102> <pages comma> [dark]
import { chromium } from 'playwright';
const [,, out='/tmp/s', vp='1194x834', skins='103', pages='home', dark=''] = process.argv;
const [w,h] = vp.split('x').map(Number);
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8766';
const b = await chromium.launch();
for (const sk of skins.split(',')) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:1 });
  await ctx.addInitScript(([sk,dark])=>{try{if(sk!=='103')localStorage.setItem('tgat1_skin_v1',sk);if(dark)localStorage.setItem('tgat1_theme',dark?'dark':'light');localStorage.setItem('tgat1_onboarded','1')}catch(e){}},[sk,dark]);
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+'/index.html'); await p.waitForTimeout(1500);
  if (dark) { await p.evaluate(()=>{try{window.TGAT1Prefs.setTheme('dark')}catch(e){document.documentElement.setAttribute('data-theme','dark')}}); }
  for (const pg of pages.split(',')) {
    await p.evaluate(pg=>{ if(pg.startsWith('js:')) eval(pg.slice(3)); else studioNav(pg); window.scrollTo(0,0); }, pg);
    await p.waitForTimeout(700);
    await p.screenshot({ path:`${out}-${sk}${dark?'-dark':''}-${pg.replace(/[^a-z0-9]/gi,'').slice(0,20)}.png` });
  }
  if (errs.length) console.log(sk, 'ERRORS', errs.slice(0,5));
  await ctx.close();
}
await b.close();
