const {chromium}=require('playwright');
const fs=require('node:fs');
const label=process.argv[2]==='before'?'before':'after';
const port=process.env.PREVIEW_PORT || '4032';
const dir=__dirname+'/artifacts/shift-'+port;
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 try {
 await Promise.all([390,1440].map(async width=>{
  const mobile=width===390, viewport={width,height:mobile?844:900};
  const ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,recordVideo:{dir,size:viewport}});
  const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
  await page.addInitScript(()=>{
   window.shifts=[];
   new PerformanceObserver(l=>l.getEntries().forEach(e=>window.shifts.push({t:e.startTime,v:e.value,input:e.hadRecentInput,nodes:e.sources.map(s=>s.node?.id||s.node?.nodeName)}))).observe({type:'layout-shift',buffered:true});
  });
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:562.5,downloadThroughput:180000,uploadThroughput:84375});
  if(mobile)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.goto('http://127.0.0.1:'+port+'/preview/projects/',{waitUntil:'networkidle',timeout:90000});
  await page.waitForTimeout(3000);
  const buttons=page.locator('#project-filters button');
  const positions=()=>buttons.evaluateAll(bs=>bs.map(b=>{
   const r=document.createRange();r.selectNodeContents(b);
   return [b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight,r.getBoundingClientRect().x];
  }));
  const base=await positions(),delta=base[0].map(()=>0);
  for(let i=1;i<=base.length;i++){
   const b=buttons.nth(i%base.length);
   if(mobile)await b.tap();else await b.click();
   await page.waitForTimeout(350);
   (await positions()).forEach((row,j)=>row.forEach((v,k)=>delta[k]=Math.max(delta[k],Math.abs(v-base[j][k]))));
  }
  const shifts=await page.evaluate(()=>window.shifts);
  let cls=0,start=-Infinity,last=-Infinity,sum=0;
  for(const {t,v,input} of shifts)if(!input){
   if(t-last>=1000||t-start>=5000){start=t;sum=0}
   last=t;sum+=v;cls=Math.max(cls,sum);
  }
  const file=dir+'/'+label+width;
  fs.writeFileSync(file+'.json',JSON.stringify({delta,cls,shifts},null,2));
  console.log(width,delta,cls,shifts.length);
  await ctx.close();
  fs.renameSync(await page.video().path(),file+'.webm');
  if(label==='after'&&delta.some(x=>x>0))process.exitCode=1;
 }));
 }finally{await browser.close()}
})();
