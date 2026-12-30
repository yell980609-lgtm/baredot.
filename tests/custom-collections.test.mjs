import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import worker from '../_worker.js';
import {collectionsApi} from '../custom-collections.js';

test('admin lifecycle, reserved URLs, stale writes, storefront ordering and visibility',async t=>{
 let saved;
 const products=['aaa','bbb','ccc'].map(slug=>({slug,name:slug.toUpperCase(),status:slug==='ccc'?'draft':'published',price:100}));
 const env={SUPABASE_SERVICE_ROLE_KEY:'mock',ASSETS:{fetch:async()=>new Response(await fs.readFile(new URL('../index.html',import.meta.url),'utf8'),{headers:{'Content-Type':'text/html'}})}};
 const old=global.fetch;t.after(()=>global.fetch=old);
 global.fetch=async(url,options={})=>{
  if(String(url).includes('/rest/v1/products?'))return Response.json(products);
  if(String(url).includes('custom-collections.json')){
   if(options.method==='POST')saved=JSON.parse(options.body);
   if(saved)return Response.json(saved);
  }
  return Response.json({message:'Object not found'},{status:400});
 };
 const deps={fetch,base:()=>'',headers:()=>({}),ensureBucket:async()=>{},requireAdmin:async()=>{}};
 const call=(body,method='PUT')=>collectionsApi(new Request('https://bare.test/api/admin/collections',{method,body:JSON.stringify(body)}),env,deps);
 const page=path=>worker.fetch(new Request('https://bare.test'+path),env,{});
 assert.equal((await page('/api/admin/collections')).status,403);
 assert.match(await (await page('/admin/products')).text(),/href="\/admin\/collections"/);
 const item={version:'',slug:'summer',title:'<Summer>',intro:'New season',home:true,products:['bbb','aaa','ccc']};
 assert.equal((await call({...item,slug:'signature'})).status,400);
 assert.equal((await call(item)).status,200);
 assert.equal((await call(item)).status,409);
 const html=await (await page('/collections/summer')).text();
 assert.match(html,/&lt;Summer&gt;/);
 assert.ok(html.indexOf('>BBB<')>=0&&html.indexOf('>AAA<')>html.indexOf('>BBB<'));
 assert.ok(!html.includes('>CCC<'));
 assert.match(await (await page('/')).text(),/href="\/collections\/summer"/);
 assert.equal((await call({...item,version:saved.version,original:'summer',home:false})).status,200);
 assert.doesNotMatch(await (await page('/')).text(),/href="\/collections\/summer"/);
 assert.equal((await page('/collections/summer')).status,200);
 assert.equal((await call({version:saved.version,original:'summer'},'DELETE')).status,200);
 assert.equal((await page('/collections/summer')).status,404);
 assert.equal(products.length,3);
});
