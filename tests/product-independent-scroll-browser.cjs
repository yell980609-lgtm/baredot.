const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {default:worker}=await import('../_worker.js');
 const products=['one','two','three','four'].map(slug=>({slug,name:slug,price:12000,status:'published',stock:6,category:'TOP',images:Array(6).fill('https://bare.test/model.png'),sizes:['S','M'],variants:[{size:'S',options:{size:'S'},stock:2,active:true}]}));
 global.fetch=async()=>Response.json({message:'not found'},{status:404});
 const env={SUPABASE_SERVICE_ROLE_KEY:'mock',ASSETS:{fetch:async()=>new Response(fs.readFileSync('index.html'),{headers:{'Content-Type':'text/html'}})}};
 const html=await(await worker.fetch(new Request('https://bare.test/'),env,{})).text();
 assert(html.includes('quantity=window.bareDetailQuantity'));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:768}});
  page.setDefaultTimeout(4000);
  await page.route('**/*',route=>{
   const req=route.request();
   if(req.isNavigationRequest())return route.fulfill({contentType:'text/html',body:html});
   if(req.url().includes('/api/products'))return route.fulfill({json:{products}});
   if(req.resourceType()==='image')return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"></svg>'});
   return route.abort();
  });
  await page.goto('https://bare.test/#product-db-one');
  const panel=page.locator('.purchase-panel'),left=page.locator('.product-left');
  await page.waitForSelector('.purchase-count');
  assert.equal(await panel.evaluate(el=>getComputedStyle(el).position),'sticky');
  assert(Math.abs((await left.boundingBox()).width/(await panel.boundingBox()).width-1.5)<0.01);
  for(const pane of [panel,left]){
   const box=await pane.boundingBox(),before=await page.evaluate(()=>scrollY);
   await page.mouse.move(box.x+100,320);await page.mouse.wheel(0,520);await page.waitForTimeout(300);
   assert(await page.evaluate(()=>scrollY)>before);assert.equal(await pane.evaluate(el=>el.scrollTop),0);
  }
  const action=await page.locator('.member-shop-actions').boundingBox();assert(action.y>80&&action.y+action.height<680);
  assert.equal(await panel.locator('.bare-related').count(),0);
  await page.locator('.product-facts summary').first().click();assert(await page.locator('.product-facts details[open]').count());
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);
  assert.equal(await panel.evaluate(e=>getComputedStyle(e).position),'static');
  assert(await panel.evaluate(e=>e.previousElementSibling.classList.contains('detail-main-image')));
  console.log('PASS desktop single scroll, sticky purchase actions, mobile inline layout');
 }finally{await browser.close()}
})();
