const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:390,height:845},deviceScaleFactor:3});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const el=s=>page.locator(s);
 const shoot=async name=>{await el('#map').screenshot({path:'views/'+name+'.png'})};
 await page.goto(require('url').pathToFileURL(path.resolve('docs/index.html')).href);
 assert.match(await el('#notice').innerText(),/4 of 5/);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await shoot('before');
 await el('#better').click();assert.match(await el('#notice').innerText(),/nearest 10/);await shoot('after');
 await el('#sheet').screenshot({path:'views/table.png'});
 await el('[name=gap]').fill('11');await el('.primary').click();assert.match(await el('#notice').innerText(),/too close/);await shoot('eleven');
 await el('[name=gap]').fill('10');await el('.primary').click();await shoot('ten');
 await el('[name=strips]').fill('16,21');assert.match(await el('#error').innerText(),/Short/);
 assert(await el('#sheet').isHidden());
 await el('#sample').click();await el('.primary').click();
 const dl=page.waitForEvent('download');await el('#save').click();
 const csv=fs.readFileSync(await (await dl).path(),'utf8');assert.match(csv,/E,27.5,25,Top,15,15/);
 await page.setViewportSize({width:1200,height:1000});await page.screenshot({path:'views/wide.jpg',quality:92,fullPage:true});
 await page.pdf({format:'A4'});assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
