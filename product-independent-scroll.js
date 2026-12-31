const style=String.raw`<style id="bare-product-page-scroll">
.product-detail>.wrap{max-width:none!important}
.product-detail .bare-related{border:0;border-top:1px solid #ddd;margin:36px auto 0;padding:30px 0;max-width:1100px}
.product-detail .bare-related-grid{gap:clamp(10px,2vw,28px)}
.product-detail .bare-related-note{line-height:1.6}
.purchase-panel .purchase-count{display:flex;align-items:center;gap:10px;font:600 13px system-ui}
.purchase-panel .purchase-count[hidden]{display:none}
.purchase-count button{border:1px solid #ddd;background:white;color:#111;width:34px;height:34px;cursor:pointer;font:18px Arial}
.purchase-count button:disabled{color:#aaa;cursor:default}
.purchase-count output{min-width:20px;text-align:center}
.purchase-panel .total-row:has(.purchase-count){gap:6px;align-items:center;flex-wrap:wrap;height:auto}
.purchase-count{margin-right:auto}
.product-facts details{border-top:1px solid #ddd}
.product-facts details:last-child{border-bottom:1px solid #ddd}
.product-facts summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;padding:12px 0;font:600 13px/1.4 system-ui}
.product-facts summary::-webkit-details-marker{display:none}
.product-facts summary:after{content:'+'}
.product-facts details[open] summary:after{content:'−'}
.product-facts p{margin:0 0 14px;font:13px/1.65 system-ui;color:#444;white-space:pre-line;overflow-wrap:anywhere}
.product-facts a{color:inherit;text-decoration:underline}
.product-facts{margin-top:16px}
@media(min-width:861px){
 .product-detail>.wrap{width:calc(100% - 48px)!important}
 .product-detail .product-top{display:grid;grid-template-columns:minmax(0,3fr) minmax(340px,2fr)!important;gap:clamp(20px,2.6vw,52px)!important;align-items:start!important}
 .product-detail .product-top>.product-left,.product-detail .product-top>.purchase-panel{min-height:0;max-height:none!important;overflow:visible!important}
 .product-detail .product-top>.product-left{position:static!important}
 .product-detail .product-top>.purchase-panel{position:sticky!important;top:min(calc(var(--promo-height) + var(--topbar-height) + 16px),calc(100dvh - var(--panel-size,0px) - var(--consent-space,0px) - 14px))!important;padding:6px clamp(10px,1.4vw,26px) 12px!important;min-width:0}
 body:has(.bare-analytics-consent:not([hidden])) .purchase-panel{--consent-space:84px}

 .product-detail .purchase-panel .detail-title{font-size:clamp(21px,1.9vw,32px)!important;line-height:1.12!important}

 .product-detail .purchase-panel .option-block label{min-width:70px;width:auto;margin-right:12px}
 .product-detail .purchase-panel .size-buttons{flex-wrap:wrap}
 .product-detail .purchase-panel .total-row{margin:15px 0 0!important}
 .product-detail .member-shop-actions{margin-top:12px;gap:8px}
 .product-detail .member-shop-actions button{min-height:48px}
 .product-detail .product-left>.how-bared,.product-detail .product-left>.product-welcome-banner{width:100%;max-width:640px;margin:0 auto!important}
 .product-detail .product-left>.how-bared:not(:has(img)){display:none}
 .product-detail .purchase-panel .option-block{gap:8px!important;flex-wrap:wrap;height:auto!important;min-height:52px!important;padding:6px 0!important}
 .product-detail .purchase-panel .detail-coupon{margin-bottom:10px!important}
 body.detail-route .bare-channel-status{left:22px!important;right:auto!important}
 .product-detail .purchase-panel .product-facts p{overflow-wrap:anywhere}
 .product-detail .purchase-panel .product-facts details{scroll-margin-block:110px}
 .product-detail .purchase-panel .product-summary{margin-bottom:8px!important}
 .product-detail .product-facts summary{padding:9px 0}
 body.detail-route .bare-channel-launcher,body.detail-route .bare-instagram-launcher,body.detail-route .scroll-top{right:3px!important;width:36px!important;height:36px!important}
 body.detail-route .bare-channel-launcher{bottom:105px!important}
 body.detail-route .bare-instagram-launcher{bottom:148px!important}
 body.detail-route .scroll-top{bottom:191px!important}
 body.detail-route .bare-channel-launcher svg,body.detail-route .bare-instagram-launcher svg{width:19px;height:19px}
}
@media(max-width:860px){.purchase-panel .total-row:has(.purchase-count){margin-top:16px!important}.purchase-count{gap:6px!important}.product-detail .bare-related{margin-top:18px;padding:18px 0}}
</style>`;

const script=String.raw`<script id="bare-product-page-scroll-script">(()=>{
 const panel=document.querySelector('.product-top .purchase-panel'),total=panel?.querySelector('.total-row');
 if(!total)return;
 const count=document.createElement('div');count.className='purchase-count';
 count.innerHTML='<span>수량</span><button type="button" aria-label="수량 줄이기">−</button><output aria-live="polite">1</output><button type="button" aria-label="수량 늘리기">+</button>';
 total.prepend(count);
 const [minus,plus]=count.querySelectorAll('button'),number=count.querySelector('output');
 const facts=document.createElement('div');facts.className='product-facts';
 facts.innerHTML='<details><summary>상품 설명</summary><p></p></details><details><summary>사이즈 가이드</summary><p></p></details><details><summary>배송 및 교환</summary><p>상품 수령 후 7일 이내 교환·반품을 신청할 수 있습니다. 일부 상품은 제한될 수 있습니다. <a href="/terms-of-use.html" target="_blank" rel="noopener">배송 및 교환 조건 보기</a></p></details>';
 const [description,sizes]=facts.querySelectorAll('p');
 const place=()=>{if(!facts.isConnected||facts.previousElementSibling!==panel.querySelector('.member-action-note'))(panel.querySelector('.member-action-note')||panel.querySelector('.member-shop-actions')||total).after(facts)};
 place();
 const desktop=matchMedia('(min-width:861px)');
 function positionMedia(){
  const left=document.querySelector('.product-top .product-left'),how=document.querySelector('.product-detail .how-bared');
  if(!left||!how)return;
  const dest=desktop.matches?left:panel;
  if(how.parentElement===dest)return;
  const welcome=document.querySelector('.product-detail .product-welcome-banner');
  dest.append(how);if(welcome)dest.append(welcome);
 }
 desktop.addEventListener('change',positionMedia);positionMedia();
 const ro=new ResizeObserver(()=>{panel.style.setProperty('--panel-size',panel.offsetHeight+'px')});ro.observe(panel);
 let quantity=1;
 const product=()=>window.bareStorefrontProducts?.find(p=>'#product-db-'+p.slug===location.hash);
 const groups=()=>[...panel.querySelectorAll('.product-options .option-block')];
 function simple(){
  const p=product();
  return p?.status==='published'&&p.stock>0&&!p.variants?.length&&!p.sizes?.length&&!p.colors?.length&&!groups().length;
 }
 window.bareSingleOption=simple;
 function limit(){
  const p=product();if(!p)return 1;
  const chosen=groups().map(g=>[g.dataset.optionGroup,g.querySelector('.is-selected')?.dataset.value]);
  if(chosen.some(([,v])=>!v))return 1;
  const variant=p.variants?.find(v=>v.active!==false&&!v.soldout&&chosen.every(([key,value])=>(v.options?.[key]||v[key])===value));
  return Math.max(1,Math.min(20,Number(p.variants?.length?variant?.stock:p.stock)||1));
 }
 function update(n){
  const max=limit();count.hidden=!groups().length&&!simple();quantity=Math.max(1,Math.min(max,n));number.value=quantity;
  minus.disabled=quantity<=1;plus.disabled=quantity>=max;
  const amount=total.querySelector('#set-total');
  if(amount&&typeof currentDetailPrice==='function'&&(groups().length||simple())&&groups().every(g=>g.querySelector('.is-selected'))){
   const price=Number(currentDetailPrice())*quantity;
   if(price)amount.textContent=typeof formatWon==='function'?formatWon(price):'₩'+price.toLocaleString('ko-KR');
  }
 }
 minus.onclick=()=>update(quantity-1);plus.onclick=()=>update(quantity+1);
 window.addEventListener('click',e=>{if(e.target.closest('.size-button'))setTimeout(()=>update(1),20)},true);
 window.bareDetailQuantity=()=>Math.min(quantity,limit());
 window.bareOptionsComplete=()=>groups().every(g=>g.querySelector('.size-button.is-selected'));
 window.bareDetailSelection=()=>Object.fromEntries(groups().map(g=>[g.dataset.optionGroup,g.querySelector('.is-selected')?.dataset.value]).filter(([k,v])=>k&&v));
 function sync(){
  const p=product();positionMedia();place();update(1);
  const desc=p?.description?.trim();
  description.textContent=desc&&!/Current storefront product imported|<[^>]+>/.test(desc)?desc:(p?.name||panel.querySelector('.detail-title')?.textContent||'')+' · 상세 이미지에서 소재와 핏을 확인해주세요.';
  sizes.textContent=simple()?'별도 사이즈 선택이 없는 상품입니다.':groups().map(g=>[g.querySelector('label')?.textContent,[...g.querySelectorAll('.size-button')].map(b=>b.textContent.trim()).join(' / ')].join(' · ')).join('\n')||'상품 상세 이미지에서 사이즈 정보를 확인해주세요.';
 }
 const options=panel.querySelector('.product-options');
 if(options)new MutationObserver(sync).observe(options,{childList:true});
 document.addEventListener('bare-catalog-loaded',()=>setTimeout(sync,0));
 addEventListener('hashchange',()=>{facts.querySelectorAll('details').forEach(d=>d.open=false);setTimeout(sync,0)});
 sync();
})();</script>`;
export function withProductIndependentScroll(html){
 return html.replace('</head>',style+'</head>').replace('</body>',script+'</body>')
 .replace('const option=selectedOptionText();if(!option)return null;return{title:activeProduct.title', "const option=window.bareOptionsComplete?.()===false?'':selectedOptionText()||(window.bareSingleOption?.()?'기본':'');if(!option)return null;return{title:activeProduct.title")
 .replace("if(!option)return null;return{title:activeProduct.title,price:typeof currentDetailPrice==='function'?currentDetailPrice():activeProduct.price,image:activeProduct.main,option,createdAt:Date.now()}",
 "if(!option)return null;const quantity=window.bareDetailQuantity?.()||1,unitPrice=typeof currentDetailPrice==='function'?currentDetailPrice():activeProduct.price;return{title:activeProduct.title,price:unitPrice*quantity,quantity,unitPrice,options:window.bareDetailSelection?.()||{},image:activeProduct.main,option:option+(quantity>1?' / 수량: '+quantity:''),createdAt:Date.now()}");
}
