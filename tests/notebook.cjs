const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try {
  const p=await browser.newPage();
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>console.error(e));
  p.on('requestfailed',r=>console.log(r.url().slice(0,90),r.failure()));
  for(const width of [1360,390,320,768]){
   await p.setViewportSize({width,height:900});
   await p.goto('http://127.0.0.1:4034/preview/notebook/',{waitUntil:'domcontentloaded',timeout:18000});
   const shot=label=>p.screenshot({path:__dirname+'/artifacts/nb-'+label+width+'.png'});
   const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await fits();await shot('top');
   await p.click('[data-view=read]');
   assert.equal(await p.locator('.nb-input:visible').count(),0);
   assert(await p.locator('.nb-md').first().isVisible());
   await p.click('[data-view=results]');
   assert.equal(await p.locator('.nb-md:visible').count(),0);
   await fits();await shot('results');
   const frame=p.locator('.nb-frame').first();
   await frame.getByText('Age',{exact:true}).click();
   const ages=await frame.locator('tbody tr:visible td:nth-child(3)').allTextContents();
   assert.equal(ages.length,5);
   assert.deepEqual(ages,ages.slice().sort((a,b)=>Number(a)-Number(b)));
   await frame.getByText('다음').click();
   await frame.getByText('전체 보기').click();
   assert.equal(await frame.locator('tbody tr:visible').count(),12);
   await p.locator('.nb-plot button').first().click();
   assert.match(await p.locator('.nb-plot output').innerText(),/Earth/);
   await p.locator('figure a').first().click();
   await p.waitForSelector('.nb dialog[open]');
   await p.keyboard.press('Escape');
   await p.click('[data-view=all]');
   await p.locator('.nb-input summary').first().click();
   assert.equal(await p.locator('.nb-input pre:visible').count(),6);
   if(width===1360){
     const [file]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')]);
     assert.deepEqual(fs.readFileSync(await file.path()),fs.readFileSync(process.argv[2] || __dirname+'/designs/notebook/spaceship.ipynb'));
     console.log('math',await p.locator('.MathJax_Display').count());
   }
   console.log(width,'OK');
  }
 }finally{await browser.close()}
})();
