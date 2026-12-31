const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const {default:worker}=await import('../_worker.js');
 const {validateHomeBanner}=await import('../home-banner.js');
 const base='https://adltmckypuqwzbcuvuuh.supabase.co';
 const banner={desktopUrl:base+'/storage/v1/object/public/site-media/banners/123-aaaa.jpg'};
 const env={SUPABASE_SERVICE_ROLE_KEY:'mock',ASSETS:{fetch:async()=>new Response(fs.readFileSync('index.html'),{headers:{'Content-Type':'text/html'}})}};
 global.fetch=async u=>String(u).includes('home-banner.json')?Response.json(banner):Response.json({message:'not found'},{status:404});
 const page=async path=>(await worker.fetch(new Request('https://test.local'+path),env,{})).text();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const p=await browser.newPage();p.setDefaultTimeout(5500);
 p.on('pageerror',e=>console.log(e.message.slice(0,90)));
 await p.addInitScript(()=>sessionStorage.setItem('bareIntroPlayed:v2','1'));
 await p.route('**/*',async r=>{
  const req=r.request(),url=new URL(req.url());
  if(req.isNavigationRequest())return r.fulfill({contentType:'text/html',body:await page(url.pathname)});
  if(url.hostname==='cdn.jsdelivr.net'&&url.pathname.includes('supabase'))return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/javascript',body:'export function createClient(){return {auth:{getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({}),getSession:async()=>({data:{session:{access_token:"mock"}}})}}}'});
  if(url.pathname==='/api/admin/site/home-banner'){
   if(req.method()==='PUT')Object.assign(banner,validateHomeBanner(req.postDataJSON(),env,{base:()=>base}));
   const {initialSplit}=await import('../split-hero.js');
   return r.fulfill({json:{banner:{...banner,split:banner.split||initialSplit(banner,base)}}});
  }
  if(req.resourceType()==='image')return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="140"></svg>'});
  return r.abort();
 });
 await p.goto('https://test.local/admin/home-banner');
 await p.fill('#seconds','1');await p.fill('#leftTitle','New tops');
 await p.locator('#split-list button').nth(1).click();await p.click('#save');
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('저장 완료'));
 assert.equal(banner.split.seconds,1);assert.match(banner.split.left[0],/thumbnails/);
 await p.goto('https://test.local/');
 await p.waitForTimeout(550);assert.equal(await p.locator('.split-stage.ready').count(),0);
 await p.waitForSelector('.split-stage.ready');
 const current=()=>p.locator('.split-panel img.current').evaluateAll(nodes=>nodes.map(n=>n.src));
 const first=await current();assert.equal(first.length,2);
 await p.waitForTimeout(1150);const next=await current();assert.notEqual(next[0],first[0]);assert.equal(next[1],first[1]);
 for(const width of [1440,390]){
  await p.setViewportSize({width,height:900});
  const rect=await p.locator('.split-panel').first().boundingBox();assert.equal(rect.width,width/2);assert(rect.height>150);
 }
 console.log('Split hero browser test passed');
 }finally{await browser.close()}
})()
