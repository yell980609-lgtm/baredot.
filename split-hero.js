const origin='https://adltmckypuqwzbcuvuuh.supabase.co';
const media=origin+'/storage/v1/object/public/';
const thumbs=media+'product-images/products/thumbnails/';
const defaults={
 enabled:true,seconds:3,
 left:[media+'site-media/banners/1794875423032-659490c6-40d7-48b8-b25d-9cf6c9720ebb.jpg',
 thumbs+'1791447509481-ed63dd94-c9b6-4060-8edc-0c43636086cf.png',
 thumbs+'1791448163461-511f5247-970b-49ef-8d93-cbd2fcc2b71c.jpg'],
 right:media+'site-media/banners/1794874294885-d022166e-7a36-4731-8cc2-12853fe2c8ff.jpg',
 leftTitle:'MEET OUR SIGNATURE',rightTitle:'WINE PAIRING EDITION',
 leftLink:'/collections/signature',rightLink:'/collections/wine-pairing'
};
export function initialSplit(banner,base){
 return banner.desktopUrl&&!banner.teaserUrl&&base===origin?defaults:undefined;
}
export function validateSplit(s,image,link){
 if(!s)return undefined;
 if(!Array.isArray(s.left)||s.left.length>10)throw Error('왼쪽 사진은 최대 10장입니다.');
 const enabled=s.enabled===true,seconds=Number(s.seconds);
 if(!Number.isInteger(seconds)||seconds<1||seconds>30)throw Error('전환 간격은 1~30초 정수로 입력해주세요.');
 if(enabled&&(!s.right||s.left.length<2))throw Error('왼쪽 사진 2장 이상과 오른쪽 사진 1장을 등록해주세요.');
 const left=s.left.map(url=>defaults.left.includes(url)?url:image(url,true));
 return {enabled,seconds,left,right:image(s.right,enabled),leftLink:link(s.leftLink),rightLink:link(s.rightLink),
  leftTitle:String(s.leftTitle||'').slice(0,80),rightTitle:String(s.rightTitle||'').slice(0,80)};
}
export function renderSplit(s,escape){
 const panel=(side,urls)=>{
  const title=escape(s[side+'Title']),href=escape(s[side+'Link']);
  const tag=href?'a':'div';
  return '<'+tag+' class="split-panel"'+(href?' href="'+href+'"':'')+'>'+
   urls.map((url,i)=>'<img data-photo="'+escape(url)+'" alt="'+(i?'':title)+'" decoding="async">').join('')+
   '<span>'+title+(href?'<small>SHOP NOW</small>':'')+'</span></'+tag+'>';
 };
 return `<style>
 .campaign-banner .split-stage{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;opacity:0;visibility:hidden;transition:opacity .35s;z-index:2}
 .campaign-banner .split-stage.ready{opacity:1;visibility:visible}
 .split-stage .split-panel{position:relative;overflow:hidden;display:block;color:white;text-decoration:none;background:#292929}
 .campaign-banner .split-panel img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .45s}
 .campaign-banner .split-panel img.current{opacity:1}
 .split-panel>span{position:absolute;left:3%;right:3%;top:50%;transform:translateY(-50%);font:700 clamp(14px,2vw,42px)/1.1 Arial,sans-serif;letter-spacing:-.04em;color:white;text-shadow:0 1px 8px #0007;overflow-wrap:anywhere}
 .split-panel small{display:block;margin-top:1.5em;font:700 clamp(10px,.8vw,16px) Arial,sans-serif;text-decoration:underline;text-underline-offset:5px;letter-spacing:0}
 .split-stage button{position:absolute;bottom:12px;left:12px;background:#0007;color:white;border:1px solid #fff7;border-radius:50%;width:34px;height:34px;cursor:pointer;padding:0}
 @media(prefers-reduced-motion:reduce){.campaign-banner .split-stage,.campaign-banner .split-panel img{transition:none}}
 </style><div class="split-stage" inert aria-hidden="true" data-delay="${s.seconds*1000}">${panel('left',s.left)}${panel('right',[s.right])}<button type="button" aria-label="슬라이드 일시정지">Ⅱ</button></div>`;
}
export const splitRuntime=String.raw`<script>(()=>{
 const stage=document.querySelector('.campaign-banner .split-stage');
 if(!stage||!['/','/index.html'].includes(location.pathname))return;
 const intro=stage.parentNode.querySelector('picture img');
 const slides=[...stage.firstElementChild.querySelectorAll('img')],right=stage.children[1].querySelector('img');
 const visible=()=>!window.bareIntroPlaying&&!document.hidden&&stage.getClientRects().length;
 let start=0;
 function wait(){
  if(!visible()||!intro.getAttribute('src')||!intro.complete){start=0;return}
  clearInterval(poll);
  const load=img=>{img.src=img.dataset.photo;return img.decode().then(()=>true,()=>false)};
  const fixed=load(right),pending=slides.map(load);start=performance.now();
  const clock=setInterval(()=>{
   if(!visible()){start=0;return}
   if(!start)start=performance.now();
   if(performance.now()-start<1000)return;
   clearInterval(clock);
   show();
  },40);
  async function show(){
   if(!await fixed)return;
   let index=0;
   while(index<slides.length&&!await pending[index])index++;
   if(index===slides.length)return;
   right.classList.add('current');slides[index].classList.add('current');
   intro.closest('a')?.setAttribute('inert','');
   stage.inert=false;stage.removeAttribute('aria-hidden');stage.classList.add('ready');
   const button=stage.querySelector('button');
   let paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
   function update(){button.textContent=paused?'▶':'Ⅱ';button.setAttribute('aria-label',paused?'슬라이드 재생':'슬라이드 일시정지')}
   button.onclick=()=>{paused=!paused;update()};update();
   setInterval(()=>{
    if(paused||!visible())return;
    for(let i=1;i<slides.length;i++){
     const n=(index+i)%slides.length;
     if(!slides[n].naturalWidth)continue;
     slides[index].classList.remove('current');slides[n].classList.add('current');index=n;break;
    }
   },Number(stage.dataset.delay));
  }
 }
 const poll=setInterval(wait,50);
})();</script>`;
export const splitFields=`<fieldset id="split-fields"><legend>1초 후 2분할 배너</legend>
<style>#split-fields{min-width:0;margin:26px 0;padding:18px;border:1px solid #ccc}#split-fields input[type=checkbox]{width:auto}#split-fields img{width:84px;aspect-ratio:6/7;object-fit:cover}#split-list div{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:10px 0}#split-list button{padding:8px}</style>
<label><input type="checkbox" id="split-on"> 2분할 사용</label>
<p>첫 화면이 1초간 표시된 후 전환됩니다. 사용 중에는 Coming Soon 대신 2분할이 표시됩니다. 각 사진 권장 1200×1400px, 파일당 10MB 이하.</p>
<h3>왼쪽 · 자동 슬라이드</h3><div id="split-list"></div>
<label>사진 추가 (총 2~10장)<input id="split-left" type="file" multiple accept="image/jpeg,image/png,image/gif,image/webp"></label>
<label>사진 전환 간격 (초)<input id="seconds" type="number" min="1" max="30"></label>
<label>왼쪽 문구<input id="leftTitle" maxlength="80"></label><label>왼쪽 링크<input id="leftLink" placeholder="/collections/signature"></label>
<h3>오른쪽 · 고정 사진</h3><img id="split-preview" hidden alt="오른쪽 미리보기">
<label>사진 교체<input id="split-right" type="file" accept="image/jpeg,image/png,image/gif,image/webp"></label>
<label>오른쪽 문구<input id="rightTitle" maxlength="80"></label><label>오른쪽 링크<input id="rightLink" placeholder="/collections/wine-pairing"></label>
<p>링크는 /로 시작하는 사이트 내부 주소를 입력하세요. 하단의 홈 배너 저장을 눌러 적용합니다.</p></fieldset>`;
export const splitEditor=String.raw`
function split(){return banner.split??={enabled:false,left:[],right:'',seconds:3}}
function drawSplit(){
 const s=split();
 $('#split-on').checked=s.enabled;
 for(const key of ['seconds','leftTitle','rightTitle','leftLink','rightLink']){
  const input=$('#'+key);input.value=s[key]??'';
  input.oninput=()=>{dirty=true;s[key]=key==='seconds'?Number(input.value):input.value};
 }
 const list=$('#split-list');list.replaceChildren();
 s.left.forEach((url,i)=>{
  const row=document.createElement('div'),img=document.createElement('img');img.src=url;img.alt='사진 '+(i+1);row.append(img);
  for(const [label,dir] of [['↑',-1],['↓',1],['삭제',0]]){
   const b=document.createElement('button');b.textContent=label;
   b.onclick=()=>{if(i+dir<0||i+dir>=s.left.length)return;dirty=true;s.left.splice(i,1);if(dir)s.left.splice(i+dir,0,url);drawSplit()};
   row.append(b);
  }
  list.append(row);
 });
 $('#split-preview').hidden=!s.right;if(s.right)$('#split-preview').src=s.right;
}
$('#split-on').onchange=e=>{dirty=true;split().enabled=e.target.checked};
for(const side of ['left','right'])$('#split-'+side).onchange=async e=>{
 const input=e.target,files=Array.from(input.files),s=split();input.value='';
 if(busy||!files.length)return;
 if(side==='left'&&files.length+s.left.length>10)return status('왼쪽은 최대 10장입니다.');
 lock(true);
 try{
  for(const file of files){
   if(file.size>10485760)throw Error('사진당 10MB 이하로 올려주세요.');
   status('업로드 중…');const form=new FormData();form.append('file',file);
   const {image}=await api({method:'POST',body:form});
   if(side==='left')s.left.push(image.url);else s.right=image.url;
   dirty=true;
  }
  status('업로드 완료 · 홈 배너 저장을 눌러 적용해주세요.');
 }catch(error){status(error.message)}finally{drawSplit();lock(false)}
};
`;
