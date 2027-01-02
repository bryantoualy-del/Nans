/* RPG Connect TC-02 · UI-level recipe. Run from repository root with Playwright. */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{
 const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
 if(!path.startsWith(root+'/'))throw Error('Path');
 const data=await readFile(path);res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'}).end(data);
}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const engine=process.env.E2E_BROWSER==='webkit'?webkit:chromium;
let browser;
try{
 browser=await engine.launch({executablePath:process.env.E2E_BROWSER_PATH,args:engine===chromium?['--no-sandbox']:[]});
 const page=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true,reducedMotion:'reduce'});
 await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('.cc-tablet-effects')&&document.querySelector('.cc-tablet-roll'));
 const id=await page.evaluate(()=>window.__CompanionBridge.id);
 const state=()=>page.evaluate(()=>CompanionAPI.getState().resources);
 const baseline=await state();
 for(const h of [820,760]){
  await page.setViewportSize({width:1180,height:h});
  assert.equal(await page.locator('.cc-turn-effects:visible').count(),1);
  assert.equal(await page.locator('.cc-tablet-effects:visible').count(),1);
  assert.equal(await page.locator('#cc-turnbar-standard .cc-turn-effects:visible').count(),0);
  assert.ok(await page.locator('.cc-tablet-effects').innerText().then(s=>!/(DD|initiative|concentration)/i.test(s)));
  assert.equal(await page.locator('#cc-turnbar-standard > .cc-turn-cell:visible').last().getAttribute('class').then(s=>s.includes('cc-turn-next')),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
  const group=page.locator('.cc-tablet-roll:visible').first();
  const mode=group.getByRole('button',{name:'Avantage',exact:true});await mode.click();
  const current=await page.evaluate(id=>{const s=window.__CompanionBridge.read();return id==='kentaro'?s.attackRollModes.sun:id==='nans'?s.attackRollMode:s.rollMode},id);
  assert.equal(current,'adv');
  await group.getByRole('button',{name:'Normal',exact:true}).click();
  const manual=group.getByRole('button',{name:'Saisie manuelle du d20'});await manual.click();
  const input=group.locator('input[type=number]:visible').first();
  await input.fill('17');assert.equal(await input.inputValue(),'17');
  await input.fill('');await manual.click();
  assert.equal(await input.isVisible(),false);
  assert.deepEqual(await state(),baseline,'selectors must not spend resources');
  assert.ok(await manual.boundingBox().then(r=>r.width>=44&&r.height>=44),'manual touch target');
  assert.ok(await page.locator('.rpg-ds-characteristic button:visible').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().width>=44 && b.getBoundingClientRect().height>=44)));
 }
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>!document.querySelector('.cc-tablet-effects'));
 await page.setViewportSize({width:1180,height:820});
 await page.waitForFunction(()=>document.querySelector('.cc-tablet-effects'));
 assert.deepEqual(await state(),baseline,'rotation must not spend resources');
 assert.deepEqual(errors,[]);
 console.log(id,engine.name(),'TC-02 820/760, native mode selection, manual input, 44px, effects, rotation PASS');
}finally{await browser?.close();server.close()}
