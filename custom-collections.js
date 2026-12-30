import {validateCollectionBanner} from './collection-banners.js';
import {FEATURED_COLLECTIONS} from './featured-collections.js';

const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const locationFor=(env,d)=>d.base(env)+'/storage/v1/object/site-media/settings/custom-collections.json';
const validSlug=s=>typeof s==='string'&&s.length<=64&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)&&!Object.hasOwn(FEATURED_COLLECTIONS,'/collections/'+s);

export async function readCollections(env,d){
 const get=d.fetch;
 const r=await get(locationFor(env,d)+'?v='+crypto.randomUUID(),{headers:d.headers(env),signal:AbortSignal.timeout(4000)});
 const data=await r.json();
 if(!r.ok&&(r.status===404||r.status===400)&&/not found|does not exist/i.test(data.message||data.error||''))return {version:'',items:[]};
 if(!r.ok||!Array.isArray(data.items)||!data.version)throw Error('컬렉션 조회 실패');
 return data;
}

export async function collectionsApi(req,env,d){
 try{await d.requireAdmin(req,env)}catch{return json({message:'관리자 로그인이 필요합니다.'},403)}
 try{
  const state=await readCollections(env,d);
  if(req.method==='GET')return json(state);
  if(!['PUT','DELETE'].includes(req.method))return json({},405);
  const body=await req.json();
  if(body.version!==state.version)return json({message:'변경된 내용이 있습니다. 새로고침 후 다시 시도해주세요.'},409);
  const index=state.items.findIndex(x=>x.slug===body.original);
  if((body.original||req.method==='DELETE')&&index<0)return json({message:'컬렉션이 없습니다.'},404);
  if(req.method==='DELETE')state.items.splice(index,1);
  else{
   const {slug,products,home,desktopUrl}=body;
   const title=String(body.title||'').trim();
   if(!validSlug(slug)||!title||title.length>90)return json({message:'이름과 주소를 확인해주세요. 기존 컬렉션 주소는 사용할 수 없습니다.'},400);
   if(state.items.some((x,i)=>i!==index&&x.slug===slug))return json({message:'이미 사용 중인 주소입니다.'},409);
   if(!Array.isArray(products)||new Set(products).size!==products.length||!products.length||products.length>500||products.some(s=>typeof s!=='string'||!s||s.length>250))return json({message:'상품을 1~500개 선택해주세요.'},400);
   let banner;
   try{banner=validateCollectionBanner({desktopUrl,intro:body.intro},env,d)}catch(e){return json({message:e.message},400)}
   const item={title,slug,products,home:home===true,desktopUrl:banner.desktopUrl,intro:banner.intro};
   if(index<0)state.items.unshift(item);else state.items[index]=item;
  }
  state.version=crypto.randomUUID();
  await d.ensureBucket(env);
  const send=d.fetch;
  const r=await send(locationFor(env,d),{method:'POST',headers:{...d.headers(env),'Content-Type':'application/json','x-upsert':'true','Cache-Control':'0'},body:JSON.stringify(state)});
  if(!r.ok)throw Error();
  return json(state);
 }catch{return json({message:'컬렉션을 처리하지 못했습니다. 다시 시도해주세요.'},503)}
}

export function homeLinks(items){
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 return items.filter(x=>x.home&&validSlug(x.slug)).map(x=>`<a href="/collections/${x.slug}" style="display:block;text-align:center;color:#161616;text-decoration:none;padding-bottom:32px">${x.desktopUrl?'<img loading="lazy" alt="" style="display:block;width:100%" src="'+esc(x.desktopUrl)+'">':''}<strong style="display:block;padding:24px 12px;font:500 clamp(20px,3vw,36px) Arial,sans-serif;overflow-wrap:anywhere">${esc(x.title)} ↗</strong></a>`).join('');
}

export function editor(base,key){
 return new Response(`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>컬렉션 관리 | BARE.</title>
<style>
*{box-sizing:border-box}body{background:#f5f5f3;color:#20211f;font:14px/1.6 system-ui;margin:0 auto;padding:28px 5vw;max-width:1150px}a{color:inherit}header,section,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header b,section span{flex:1;overflow-wrap:anywhere}fieldset{background:white;border:1px solid #deded9;padding:clamp(16px,3vw,36px);margin:16px 0;min-width:0;border-radius:12px}label{display:block;margin:15px 0;font-weight:600}input:not([type=checkbox]),textarea,select{width:100%;margin-top:6px}input,textarea,select,button{border:1px solid #ccc;border-radius:6px;background:white;color:inherit;padding:11px;font:inherit;max-width:100%}button{cursor:pointer}button[type=submit]{background:#181916;color:white;padding-inline:30px}button:disabled{opacity:.45}section{border-bottom:1px solid #eee;padding:9px 0}img{max-width:100%;max-height:220px}footer{margin-top:24px}#del{color:#a32;margin-left:auto}#msg{position:sticky;top:0;background:#ebece6;padding:10px}small{color:#666}
</style><header><b>BARE.　/　ADMIN</b><a href="/admin/products">상품관리</a><a href="/admin/collection-banners">기존 컬렉션 배너</a></header>
<h1>컬렉션 관리</h1><p id="msg" role="status">관리자 로그인 확인 중…</p>
<form><fieldset disabled><select id="list" aria-label="편집할 컬렉션"></select>
<label>컬렉션 이름<input id="title" required maxlength="90" placeholder="SUMMER EDIT"></label>
<label>페이지 주소　/collections/<input id="slug" required maxlength="64" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="summer-edit"></label>
<small>영문 소문자, 숫자, 하이픈만 사용하세요. 주소를 변경하면 이전 링크가 만료됩니다.</small>
<label>소개 문구<textarea rows="3" maxlength="500" id="intro"></textarea></label>
<label>배너 이미지 · 최대 10MB<input type="file" id="file" accept="image/jpeg,image/png,image/webp,image/gif"></label>
<img id="preview" hidden alt="배너 미리보기"><button type="button" id="clear">사진 제거</button>
<label><input type="checkbox" id="home"> 홈 컬렉션 아래에 노출</label>
<small>저장하면 홈 노출 여부와 관계없이 링크로 누구나 볼 수 있습니다.</small>
<h2>진열 상품</h2><select id="catalog" aria-label="추가할 상품"></select><div id="rows"></div>
<footer><button type="submit">저장</button><a hidden id="view" target="_blank" rel="noopener">페이지 보기 ↗</a><button id="del" type="button">삭제</button></footer>
</fieldset></form><script type="module">
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
const sb=createClient(${JSON.stringify(base)},${JSON.stringify(key)});
const $=id=>document.getElementById(id),box=document.querySelector('fieldset');
let state,catalog,original='',products=[],desktopUrl='',dirty=false;
async function api(method='GET',body){
 const token=(await sb.auth.getSession()).data.session?.access_token;
 if(!token)throw Error('상품관리에서 관리자 로그인 후 새로고침해주세요.');
 const upload=body instanceof FormData;
 const r=await fetch(upload?'/api/admin/site/home-banner':'/api/admin/collections',{method,headers:{Authorization:'Bearer '+token,...(upload?{}:{'Content-Type':'application/json'})},body:upload?body:JSON.stringify(body)});
 const data=await r.json();if(!r.ok)throw Error(data.message||'요청 실패');return data;
}
function draw(){
 $('catalog').replaceChildren(new Option('＋ 진열할 상품 선택',''));
 for(const [slug,name] of catalog)if(!products.includes(slug))$('catalog').add(new Option(name,slug));
 $('rows').replaceChildren();
 products.forEach((s,i)=>{
  const row=document.createElement('section'),label=document.createElement('span');
  label.textContent=(i+1)+'. '+(catalog.get(s)||s+' (현재 미노출)');row.append(label);
  for(const [text,offset] of [['↑',-1],['↓',1],['제외',0]]){
   const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=i+offset<0||i+offset>=products.length;
   b.onclick=()=>{dirty=true;products.splice(i,1);if(offset)products.splice(i+offset,0,s);draw()};row.append(b);
  }
  $('rows').append(row);
 });
}
function preview(url){$('preview').hidden=!url;if(url)$('preview').src=url}
function openItem(slug){
 original=slug;dirty=false;
 const x=state.items.find(x=>x.slug===slug)||{};
 $('list').replaceChildren(new Option('＋ 새 컬렉션 만들기',''),...state.items.map(x=>new Option(x.title+'  /'+x.slug,x.slug)));
 $('list').value=slug;
 for(const id of ['title','slug','intro'])$(id).value=x[id]||'';
 $('home').checked=!!x.home;$('file').value='';desktopUrl=x.desktopUrl||'';preview(desktopUrl);
 $('view').hidden=$('del').hidden=!slug;$('view').href='/collections/'+slug;
 products=[...(x.products||[])];draw();
}
$('list').onchange=()=>{if(dirty&&!confirm('저장하지 않은 변경을 버릴까요?')){$('list').value=original;return}openItem($('list').value);$('msg').textContent='편집 중'};
box.oninput=e=>{if(e.target!==$('list'))dirty=true};
$('catalog').onchange=()=>{if($('catalog').value)products.push($('catalog').value);draw()};
$('file').onchange=()=>{const f=$('file').files[0];preview(f?URL.createObjectURL(f):desktopUrl)};
$('clear').onclick=()=>{dirty=true;desktopUrl='';$('file').value='';preview('')};
async function save(remove){
 box.disabled=true;$('msg').textContent='처리 중…';
 try{
  if(!remove&&!products.length)throw Error('상품을 선택해주세요.');
  const file=$('file').files[0];
  if(!remove&&file){const form=new FormData();form.append('file',file);desktopUrl=(await api('POST',form)).image.url;$('file').value=''}
  const slug=$('slug').value;
  state=await api(remove?'DELETE':'PUT',{version:state.version,original,slug,title:$('title').value,intro:$('intro').value,home:$('home').checked,desktopUrl,products});
  openItem(remove?'':slug);$('msg').textContent=remove?'삭제했습니다.':'저장했습니다. /collections/'+slug;
 }catch(e){$('msg').textContent=e.message}finally{box.disabled=false}
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();save(false)};
$('del').onclick=()=>{if(original&&confirm('/collections/'+original+' 페이지를 삭제할까요? 상품은 유지됩니다.'))save(true)};
try{
 state=await api();
 const r=await fetch('/api/products');if(!r.ok)throw Error('상품 조회 실패');
 catalog=new Map((await r.json()).products.filter(p=>p.slug&&['published','soldout'].includes(p.status)).map(p=>[p.slug,p.name]));
 openItem('');box.disabled=false;$('msg').textContent='새로 만들거나 목록에서 수정할 컬렉션을 선택하세요.';
}catch(e){$('msg').textContent=e.message}
</script></html>`,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
}
