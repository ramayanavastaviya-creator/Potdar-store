/* Frontend-only storefront preview. Product catalog is explicitly sample content. */
(() => {
  'use strict';
  const products = [
    {id:'rice',name:'Everyday Basmati Rice',category:'Grocery',size:'1 kg · Sample pack',price:145,emoji:'🍚',tag:'PANTRY PICK',description:'A sample pantry staple for the storefront preview. Product information and price are illustrative only.',offer:true},
    {id:'atta',name:'Whole Wheat Atta',category:'Grocery',size:'1 kg · Sample pack',price:58,emoji:'🌾',tag:'DAILY ESSENTIAL',description:'An illustrative everyday flour listing. Real ingredients, brand, weight and price should be supplied by the store.',offer:false},
    {id:'dal',name:'Toor Dal',category:'Grocery',size:'500 g · Sample pack',price:76,emoji:'🫘',tag:'PANTRY PICK',description:'Sample catalog content only. Availability and product details are not connected to live store data.',offer:false},
    {id:'tea',name:'Assam Breakfast Tea',category:'Beverages',size:'250 g · Sample pack',price:132,emoji:'🍵',tag:'STORE FAVOURITE',description:'A sample tea listing for testing search, product details, saved items and cart interactions.',offer:true},
    {id:'juice',name:'Mango Fruit Drink',category:'Beverages',size:'1 L · Sample pack',price:99,emoji:'🥭',tag:'REFRESHING',description:'Illustrative catalog entry. Replace the sample description and price with verified product information.',offer:false},
    {id:'biscuits',name:'Cashew Tea Biscuits',category:'Snacks',size:'200 g · Sample pack',price:48,emoji:'🍪',tag:'TEA-TIME PICK',description:'A sample listing for the UI preview; it does not represent confirmed stock or a real offer.',offer:true},
    {id:'namkeen',name:'Classic Savoury Mix',category:'Snacks',size:'150 g · Sample pack',price:55,emoji:'🥨',tag:'CRUNCHY PICK',description:'Sample product content. Real brand details, ingredients, allergens and pricing need to be added before launch.',offer:false},
    {id:'soap',name:'Gentle Bath Soap',category:'Personal care',size:'100 g · Sample pack',price:42,emoji:'🧼',tag:'CARE ESSENTIAL',description:'Illustrative personal-care product; product claims and ingredients are intentionally not invented.',offer:false},
    {id:'cleaner',name:'Everyday Surface Cleaner',category:'Home care',size:'500 ml · Sample pack',price:115,emoji:'🧴',tag:'HOME ESSENTIAL',description:'Sample-only catalog entry. Confirm product safety information and pack details before publishing real listings.',offer:true},
    {id:'milk',name:'Fresh Milk',category:'Dairy',size:'500 ml · Sample pack',price:34,emoji:'🥛',tag:'CHILLED PICK',description:'A demo item for the interface. No freshness, source, delivery or availability claim is being made.'}
  ];
  const categories = [
    {name:'Grocery',emoji:'🌾',caption:'Pantry favourites'},
    {name:'Snacks',emoji:'🍪',caption:'Little treats'},
    {name:'Beverages',emoji:'🍵',caption:'Sip & savour'},
    {name:'Dairy',emoji:'🥛',caption:'Everyday chilled'},
    {name:'Home care',emoji:'🧹',caption:'For your home'},
    {name:'Personal care',emoji:'🧼',caption:'Daily care'}
  ];
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const safeRead = (key, fallback) => { try { const value=JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
  const state = {category:'All',query:'',sort:'featured',maxPrice:1000,offers:false,cart:safeRead('potdar-preview-cart',{}),wishlist:safeRead('potdar-preview-wishlist',[]),area:safeRead('potdar-preview-area','')};
  const price = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const toast = message => {const node=$('#toast');node.textContent=message;node.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.classList.remove('show'),2300);};
  const save = () => {try{localStorage.setItem('potdar-preview-cart',JSON.stringify(state.cart));localStorage.setItem('potdar-preview-wishlist',JSON.stringify(state.wishlist));localStorage.setItem('potdar-preview-area',JSON.stringify(state.area));}catch{toast('Browser storage is unavailable; changes may not persist.');}};
  const itemCount = () => Object.values(state.cart).reduce((sum,qty)=>sum+(Number(qty)||0),0);
  const subtotal = () => products.reduce((sum,item)=>sum+item.price*(Number(state.cart[item.id])||0),0);
  const renderCategories = () => {
    $('#category-grid').innerHTML=categories.slice(0,5).map(cat=>`<button class="category-card" type="button" data-pick-category="${escapeHtml(cat.name)}"><span class="category-emoji" aria-hidden="true">${cat.emoji}</span><span><strong>${escapeHtml(cat.name)}</strong><br><small>${escapeHtml(cat.caption)}</small></span></button>`).join('');
    const counts=products.reduce((acc,p)=>(acc[p.category]=(acc[p.category]||0)+1,acc),{});
    $('#category-filters').innerHTML=`<label class="filter-option"><input type="radio" name="category" value="All" ${state.category==='All'?'checked':''}><span>All products</span><span class="filter-count">${products.length}</span></label>`+categories.map(cat=>`<label class="filter-option"><input type="radio" name="category" value="${escapeHtml(cat.name)}" ${state.category===cat.name?'checked':''}><span>${escapeHtml(cat.name)}</span><span class="filter-count">${counts[cat.name]||0}</span></label>`).join('');
  };
  const filteredProducts = () => {
    let list=products.filter(p=>(state.category==='All'||p.category===state.category)&&(!state.query||`${p.name} ${p.category} ${p.size}`.toLowerCase().includes(state.query.toLowerCase()))&&p.price<=state.maxPrice&&(!state.offers||p.offer));
    if(state.sort==='price-low') list.sort((a,b)=>a.price-b.price); if(state.sort==='price-high') list.sort((a,b)=>b.price-a.price); if(state.sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name)); return list;
  };
  const renderProducts = () => {
    const list=filteredProducts();$('#results-count').textContent=`Showing ${list.length} sample ${list.length===1?'item':'items'}`;
    $('#product-grid').innerHTML=list.map(p=>{const qty=Number(state.cart[p.id])||0;const saved=state.wishlist.includes(p.id);return `<article class="product-card"><div class="product-image" data-detail="${p.id}" role="button" tabindex="0" aria-label="View ${escapeHtml(p.name)} details"><span class="product-tag">${escapeHtml(p.tag)}</span><button class="save-product" type="button" data-save="${p.id}" aria-label="${saved?'Remove':'Save'} ${escapeHtml(p.name)}" aria-pressed="${saved}">${saved?'♥':'♡'}</button><span class="emoji" aria-hidden="true">${p.emoji}</span><span class="image-caption">sample catalog item</span></div><div class="product-info"><span class="product-category">${escapeHtml(p.category)}</span><button class="product-name" type="button" data-detail="${p.id}">${escapeHtml(p.name)}</button><span class="product-size">${escapeHtml(p.size)}</span><div class="product-bottom"><span class="product-price">${price(p.price)}<small>sample price</small></span>${qty?`<div class="quantity-control" aria-label="Quantity"><button type="button" data-qty="${p.id}" data-delta="-1" aria-label="Remove one ${escapeHtml(p.name)}">−</button><span>${qty}</span><button type="button" data-qty="${p.id}" data-delta="1" aria-label="Add one ${escapeHtml(p.name)}">+</button></div>`:`<button class="add-button" type="button" data-add="${p.id}">＋ Add</button>`}</div></div></article>`;}).join('');
    $('#empty-state').classList.toggle('hidden',list.length>0);$('#product-grid').classList.toggle('hidden',list.length===0);
  };
  const renderCart = () => {
    const count=itemCount();$('#cart-count').textContent=count;$('#mobile-cart-count').textContent=count;$('#wishlist-count').textContent=state.wishlist.length;$('#drawer-cart-count').textContent=count?`(${count})`:'';
    const entries=products.filter(p=>state.cart[p.id]);$('#cart-items').innerHTML=entries.map(p=>`<div class="cart-line"><div class="cart-line-art" aria-hidden="true">${p.emoji}</div><div><div class="cart-line-name">${escapeHtml(p.name)}</div><div class="cart-line-size">${escapeHtml(p.size)}</div><div class="quantity-control"><button type="button" data-qty="${p.id}" data-delta="-1" aria-label="Remove one ${escapeHtml(p.name)}">−</button><span>${state.cart[p.id]}</span><button type="button" data-qty="${p.id}" data-delta="1" aria-label="Add one ${escapeHtml(p.name)}">+</button></div></div><div><div class="cart-line-price">${price(p.price*state.cart[p.id])}</div><button class="remove-line" type="button" data-remove="${p.id}">Remove</button></div></div>`).join('');
    $('#cart-subtotal').textContent=price(subtotal());$('#cart-empty').classList.toggle('hidden',entries.length>0);$('#cart-summary').classList.toggle('hidden',entries.length===0);$('#cart-items').classList.toggle('hidden',entries.length===0);
    $('#location-label').textContent=state.area?state.area:'Your area';
  };
  const render = () => {renderCategories();renderProducts();renderCart();};
  const setCategory = category => {state.category=category;render();$('#shop').scrollIntoView({behavior:'smooth'});$('#primary-nav').classList.remove('open');$('#menu-toggle').setAttribute('aria-expanded','false');};
  const setQty = (id,delta) => {const next=(Number(state.cart[id])||0)+delta;if(next<=0)delete state.cart[id];else state.cart[id]=Math.min(next,99);save();render();};
  const showCart = () => {$('#overlay').hidden=false;requestAnimationFrame(()=>$('#overlay').classList.add('open'));$('#cart-drawer').classList.add('open');$('#cart-drawer').setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('.drawer-close').focus();};
  const closeCart = () => {$('#overlay').classList.remove('open');$('#cart-drawer').classList.remove('open');$('#cart-drawer').setAttribute('aria-hidden','true');document.body.style.overflow='';setTimeout(()=>$('#overlay').hidden=true,220);$('#cart-open').focus();};
  const showDialog = dialog => {if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');};
  const productDetails = id => {const p=products.find(item=>item.id===id);if(!p)return;$('#product-detail').innerHTML=`<div class="detail-layout"><div class="detail-art" aria-hidden="true">${p.emoji}</div><div class="detail-copy"><span class="eyebrow">${escapeHtml(p.category)} · SAMPLE ITEM</span><h2>${escapeHtml(p.name)}</h2><span class="detail-size">${escapeHtml(p.size)}</span><div class="detail-price">${price(p.price)} <span class="detail-size">sample price</span></div><p>${escapeHtml(p.description)}</p><p class="filter-note">Catalog preview only. Product, price and availability are not verified.</p><div class="detail-actions"><button class="button button-dark" data-add="${p.id}">Add to basket</button><button class="button button-outline" data-save="${p.id}" aria-pressed="${state.wishlist.includes(p.id)}">${state.wishlist.includes(p.id)?'♥ Saved':'♡ Save item'}</button></div></div></div>`;showDialog($('#product-dialog'));};
  const openCheckout = () => {if(!itemCount()){toast('Add a sample item to continue.');return;}$('#checkout-content').innerHTML=`<span class="eyebrow">Preview checkout</span><h2>Almost there.</h2><p>This is a user-interface demo. No order, payment or delivery request will be sent.</p><div class="checkout-items">${products.filter(p=>state.cart[p.id]).map(p=>`<p><span>${escapeHtml(p.name)} × ${state.cart[p.id]}</span><strong>${price(p.price*state.cart[p.id])}</strong></p>`).join('')}</div><div class="checkout-total"><span>Sample total</span><span>${price(subtotal())}</span></div><p class="checkout-warning">Demo only — do not enter payment details or personal information. Backend, real prices, taxes and delivery must be connected before launch.</p><form id="demo-checkout-form"><label for="demo-name">Name (optional, not saved)</label><input id="demo-name" maxlength="80" autocomplete="name" placeholder="Your name"><label for="demo-area">Delivery area (optional, not verified)</label><input id="demo-area" maxlength="80" placeholder="Area or PIN code"><button class="button button-dark" type="submit">Preview confirmation</button></form>`;showDialog($('#checkout-dialog'));};
  const bind = () => {
    document.addEventListener('click',event=>{
      const add=event.target.closest('[data-add]');if(add){setQty(add.dataset.add,1);toast('Added to your preview basket.');if($('#product-dialog').open)$('#product-dialog').close();return;}
      const qty=event.target.closest('[data-qty]');if(qty){setQty(qty.dataset.qty,Number(qty.dataset.delta));return;}
      const saveButton=event.target.closest('[data-save]');if(saveButton){const id=saveButton.dataset.save;state.wishlist=state.wishlist.includes(id)?state.wishlist.filter(x=>x!==id):[...state.wishlist,id];save();render();if($('#product-dialog').open)productDetails(id);toast(state.wishlist.includes(id)?'Saved in this browser.':'Removed from saved items.');return;}
      const detail=event.target.closest('[data-detail]');if(detail){productDetails(detail.dataset.detail);return;}
      const category=event.target.closest('[data-pick-category]');if(category){setCategory(category.dataset.pickCategory);return;}
      const categoryLink=event.target.closest('[data-category-link]');if(categoryLink){event.preventDefault();setCategory(categoryLink.dataset.categoryLink);return;}
      const remove=event.target.closest('[data-remove]');if(remove){delete state.cart[remove.dataset.remove];save();render();return;}
      if(event.target.closest('#cart-open,.mobile-cart')){showCart();return;}
      if(event.target.closest('.wishlist-open,.mobile-wishlist')){const ids=state.wishlist;if(!ids.length){toast('No saved items yet. Tap ♡ on a product to save it.');return;}state.query='';$('#search-input').value='';$('#mobile-search-input').value='';state.category='All';state.offers=false;render();$$('.product-card').forEach(card=>{const id=card.querySelector('[data-save]')?.dataset.save;if(!ids.includes(id))card.classList.add('hidden');});$('#results-count').textContent=`${ids.length} saved sample ${ids.length===1?'item':'items'}`;$('#shop').scrollIntoView({behavior:'smooth'});return;}
      if(event.target.closest('#delivery-button,#hero-delivery,#footer-delivery')){showDialog($('#location-dialog'));return;}
      if(event.target.closest('#checkout-open')){openCheckout();return;}
      if(event.target.closest('#continue-shopping')){closeCart();$('#shop').scrollIntoView({behavior:'smooth'});return;}
      if(event.target.closest('#clear-cart')){state.cart={};save();render();return;}
      if(event.target.closest('#filter-mobile')){$('#overlay').hidden=false;requestAnimationFrame(()=>$('#overlay').classList.add('open'));$('.filters').classList.add('open');return;}
      if(event.target.closest('#clear-filters,#empty-clear')){state.category='All';state.query='';state.maxPrice=1000;state.offers=false;$('#search-input').value='';$('#mobile-search-input').value='';$('#price-range').value=1000;$('#offers-only').checked=false;render();return;}
      if(event.target.closest('#privacy-button')){$('#message-content').innerHTML='<span class="eyebrow">Privacy preview</span><h2>No account or server storage</h2><p>This frontend stores only your preview cart, saved items and area label in this browser\'s local storage. Newsletter and checkout forms do not send data. Clear browser storage to remove preview state. A real privacy policy and consent review are needed before launch.';showDialog($('#message-dialog'));return;}
      if(event.target.closest('#mobile-search-open')){$('#mobile-search-form').classList.toggle('open');$('#mobile-search-input').focus();return;}
      if(event.target.closest('.drawer-close')){closeCart();return;}
      if(event.target=== $('#overlay')){if($('#cart-drawer').classList.contains('open'))closeCart();else{$('.filters').classList.remove('open');$('#overlay').classList.remove('open');setTimeout(()=>$('#overlay').hidden=true,220);}return;}
      const close=event.target.closest('.dialog-close');if(close){close.closest('dialog').close();return;}
    });
    document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-detail]')){event.preventDefault();productDetails(event.target.dataset.detail);}if(event.key==='Escape'){$('.filters').classList.remove('open');if($('#cart-drawer').classList.contains('open'))closeCart();}});
    $('#search-form').addEventListener('submit',event=>{event.preventDefault();state.query=$('#search-input').value.trim();$('#mobile-search-input').value=state.query;render();$('#shop').scrollIntoView({behavior:'smooth'});});
    $('#mobile-search-form').addEventListener('submit',event=>{event.preventDefault();state.query=$('#mobile-search-input').value.trim();$('#search-input').value=state.query;render();$('#shop').scrollIntoView({behavior:'smooth'});$('#mobile-search-form').classList.remove('open');});
    $('#search-input').addEventListener('input',event=>{if(!event.target.value){state.query='';renderProducts();}});
    $('#category-filters').addEventListener('change',event=>{if(event.target.name==='category'){state.category=event.target.value;renderProducts();}});
    $('#sort-select').addEventListener('change',event=>{state.sort=event.target.value;renderProducts();});
    $('#price-range').addEventListener('input',event=>{state.maxPrice=Number(event.target.value);$('#price-value').textContent=price(state.maxPrice)+(state.maxPrice>=1000?'+':'');renderProducts();});
    $('#offers-only').addEventListener('change',event=>{state.offers=event.target.checked;renderProducts();});
    $('#location-form').addEventListener('submit',event=>{event.preventDefault();state.area=$('#location-input').value.trim();save();renderCart();$('#location-dialog').close();toast('Area label saved in this browser. Availability is not checked.');});
    $('#newsletter-form').addEventListener('submit',event=>{event.preventDefault();$('#newsletter-message').textContent='Thanks — preview only. Your email was not sent or saved.';event.target.reset();});
    $('#checkout-dialog').addEventListener('submit',event=>{if(event.target.id!=='demo-checkout-form')return;event.preventDefault();$('#checkout-content').innerHTML='<span class="eyebrow">Preview complete</span><h2>That’s the flow.</h2><p>No order was placed, no payment was taken and the details were not saved. A real checkout needs secure server-side order and payment integrations.</p><button class="button button-dark" id="finish-preview">Back to shopping</button>';});
    $('#checkout-content').addEventListener('click',event=>{if(event.target.closest('#finish-preview')){$('#checkout-dialog').close();state.cart={};save();render();closeCart();toast('Preview basket cleared. No order was placed.');}});
    $('#menu-toggle').addEventListener('click',()=>{const nav=$('#primary-nav'),open=nav.classList.toggle('open');$('#menu-toggle').setAttribute('aria-expanded',String(open));$('#menu-toggle').setAttribute('aria-label',open?'Close navigation':'Open navigation');});
    $('#product-dialog').addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close();});$('#location-dialog').addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close();});$('#checkout-dialog').addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close();});$('#message-dialog').addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close();});
  };
  $('#year').textContent=new Date().getFullYear();if(state.area)$('#location-input').value=state.area;render();bind();
})();
