import {sendEmailNotification,orderEmailParams,emailJSReady} from './emailjs.js?v=0.9.9';
import {getPublicEmailPreferences} from './firebase.js?v=0.9.9';
// Sweet Symphony v0.9.7 - storefront and homepage image reliability
import {displayImage} from './images.js?v=0.9.7';
import {defaults,money,escapeHTML as e,placeholder} from './data.js?v=0.9.7';
import {configured,watchCatalog,submitOrder} from './firebase.js?v=0.9.9';
let products=[],cart=JSON.parse(localStorage.getItem('ssCartV07')||'{}'),featureIndex=0;
const $=id=>document.getElementById(id),img=p=>displayImage(p.imageLink||p.image,placeholder);
function save(){localStorage.setItem('ssCartV07',JSON.stringify(cart));document.querySelectorAll('.cart-count').forEach(n=>n.textContent=Object.values(cart).reduce((a,b)=>a+b,0))}
function total(){return Object.entries(cart).reduce((s,[id,q])=>s+(products.find(p=>p.id===id)?.price||0)*q,0)}
function items(){return Object.entries(cart).map(([id,quantity])=>({product:products.find(p=>p.id===id),quantity})).filter(x=>x.product&&x.quantity>0)}
function card(p){return `<article class="product-card"><img src="${e(img(p))}" alt="${e(p.name)}" loading="lazy" onerror="this.src='${placeholder}'"><div class="details"><div class="row"><h3>${e(p.name)}</h3><span class="small-price">${money(p.price)}</span></div><p>${e(p.desc)}</p><button class="btn" data-view="${e(p.id)}">VIEW COOKIE</button></div></article>`}
function render(){
 const visible=products.filter(p=>p.published===true);
 document.querySelectorAll('[data-products]').forEach(el=>el.innerHTML=visible.length?visible.map(card).join(''):'<p class="catalog-notice">No cookies are currently available.</p>');
 if($('featured-name')){
   const featured=visible.filter(p=>p.featured===true);
   window.featured=featured.length?featured:visible;
   featureIndex=Math.max(0,Math.min(featureIndex,window.featured.length-1));
   if(window.featured.length)showFeature();
   else { $('featured-name').textContent='COOKIES COMING SOON';$('featured-desc').textContent='Check back for freshly baked cookies.';$('featured-price').textContent='';$('featured-img').src=placeholder;$('featured-add').disabled=true; }
 }
 save();
}
function showFeature(){const p=window.featured?.[featureIndex];if(!p)return;$('featured-name').textContent=p.name.toUpperCase();$('featured-desc').textContent=p.desc;$('featured-price').textContent=money(p.price);$('featured-img').src=img(p);$('featured-img').onerror=()=>{$('featured-img').onerror=null;$('featured-img').src=placeholder};$('featured-add').disabled=false;$('featured-add').onclick=()=>addToCart(p.id);document.querySelector('.feature .eyebrow').textContent='SIGNATURE COOKIE / '+String(featureIndex+1).padStart(2,'0')}
window.shiftFeature=n=>{if(!window.featured?.length)return;featureIndex=(featureIndex+n+window.featured.length)%window.featured.length;showFeature()};
function open(html){$('modal-content').innerHTML=html;$('overlay').classList.add('open');document.body.style.overflow='hidden';$('overlay').querySelector('.close')?.focus()}
window.closeModal=()=>{$('overlay').classList.remove('open');document.body.style.overflow=''};
function openProduct(id){const p=products.find(x=>x.id===id);if(!p)return;open(`<div class="dialog-grid"><img src="${e(img(p))}" alt="${e(p.name)}" onerror="this.src='${placeholder}'"><div class="product-info"><div class="eyebrow">SWEET SYMPHONY / COOKIE</div><h2>${e(p.name)}</h2><p>${e(p.desc)}</p><div class="price">${money(p.price)}</div><label for="quantity">Quantity</label><div class="qty-control"><button type="button" data-step="-1">−</button><input id="quantity" type="number" min="1" max="99" value="1"><button type="button" data-step="1">+</button></div><button class="btn" data-add="${e(id)}">ADD TO CART</button></div></div>`)}
function addToCart(id,n=1){if(!Number.isInteger(n)||n<1||n>99)return alert('Choose 1–99 cookies.');cart[id]=(cart[id]||0)+n;save();const p=products.find(x=>x.id===id);open(`<div class="confirmation"><div class="eyebrow">SWEET NEWS</div><h2>Added to your cart!</h2><p>${e(p.name)} × ${n}</p><p>Subtotal: <strong>${money(p.price*n)}</strong></p><div class="button-row"><button class="btn secondary" data-close>KEEP SHOPPING</button><button class="btn" data-checkout>ORDER NOW</button></div></div>`)}
function openCart(){const rows=items();open(`<h2>Your cookie box</h2>${rows.length?rows.map(({product:p,quantity:q})=>`<div class="cart-row"><div><strong>${e(p.name)}</strong><br>${money(p.price)} × ${q}</div><div class="cart-qty"><button data-qty="${e(p.id)}" data-delta="-1">−</button><span>${q}</span><button data-qty="${e(p.id)}" data-delta="1">+</button><button data-remove="${e(p.id)}" aria-label="Remove ${e(p.name)}">×</button></div></div>`).join('')+`<div class="cart-total">Total: ${money(total())}</div><div class="button-row"><button class="btn secondary" data-close>KEEP SHOPPING</button><button class="btn" data-checkout>ORDER NOW</button></div>`:'<p>Your cookie box is empty.</p>'}`)}
function checkout(){if(!items().length)return openCart();open(`<div class="checkout"><h2>Your order</h2><div class="checkout-grid"><form id="checkout-form"><label>Full name *<input name="name" autocomplete="name" required maxlength="120"></label><label>Email *<input type="email" name="email" autocomplete="email" required></label><label>Phone *<input type="tel" name="phone" autocomplete="tel" required minlength="7"></label><p class="muted">The cookies will be delivered by meet-up.</p><label>Notes<textarea name="notes" maxlength="1000" placeholder="Special requests (optional)"></textarea></label><label class="consent"><input type="checkbox" required> I consent to my buyer and order details being processed and sent to Sweet Symphony to fulfill this order.</label><div class="button-row"><button type="button" class="btn secondary" data-cart>BACK TO CART</button><button class="btn" type="submit" id="submit-order">SUBMIT ORDER</button></div><p id="checkout-error" role="alert"></p></form><aside class="checkout-summary"><h3>Order summary</h3>${items().map(({product:p,quantity:q})=>`<div class="summary-row"><span>${e(p.name)} × ${q}</span><strong>${money(p.price*q)}</strong></div>`).join('')}<div class="cart-total">Total: ${money(total())}</div><p>Total pieces: ${items().reduce((s,x)=>s+x.quantity,0)} pcs</p><p>Meet-up only · Payment arrangements confirmed separately.</p></aside></div></div>`)}
async function sendOrder(form) {
  const button = $('submit-order');
  const errorMessage = $('checkout-error');
  button.disabled = true;
  button.textContent = 'SUBMITTING…';
  const data = new FormData(form);
  const customer = Object.fromEntries(['name', 'email', 'phone', 'notes'].map(key => [key, data.get(key).trim()]));
  let order;
  try {
    order = await submitOrder({
      customer,
      items: items().map(({product, quantity}) => ({id: product.id, quantity}))
    });
  } catch (error) {
    errorMessage.textContent = error.message || 'Unable to submit your order. Please try again.';
    button.disabled = false;
    button.textContent = 'SUBMIT ORDER';
    return;
  }

  const tracking = new URL('track.html', location.href);
  tracking.hash = order.trackingToken;
  cart = {};
  save();
  open(`<div class="confirmation"><h2>Order received!</h2><p>Your order reference is</p><h3>${e(order.orderNumber)}</h3><p>Save your private tracking link to check your status. We will contact you to confirm meet-up arrangements.</p><a class="btn" href="${e(tracking.href)}">Track my order</a></div>`);

  try {
    const prefs = await getPublicEmailPreferences();
    if (!prefs.enabled) return;
    const events = prefs.events || [];
    const params = orderEmailParams(order, customer, order.items);
    const send = async (type, payload) => {
      try {
        await sendEmailNotification(type, payload);
      } catch (error) {
        console.warn('[Sweet Symphony] Order saved, email notification failed:', type, error);
      }
    };
    if (events.includes('customer_confirmation') && emailJSReady('customer_confirmation')) {
      const {order_number, order_status, order_items, order_total} = params;
      const started = Date.now();
      await send('customer_confirmation', {
        confirmation_recipient: customer.email,
        order_number, order_status, order_items, order_total, tracking_token: order.trackingToken
      });
      // EmailJS allows one send per second.
      if (events.includes('new_order')) {
        await new Promise(resolve => setTimeout(resolve, Math.max(0, 1100 - (Date.now() - started))));
      }
    }
    if (events.includes('new_order')) await send('new_order', params);
  } catch (error) {
    console.warn('[Sweet Symphony] Order saved, notification settings unavailable:', error);
  }
}
window.openCart=openCart;
document.addEventListener('click',ev=>{let b=ev.target.closest('[data-view],[data-add],[data-close],[data-checkout],[data-cart],[data-remove],[data-qty],[data-step]');if(!b)return;if(b.dataset.view)openProduct(b.dataset.view);else if(b.dataset.add){const n=Number($('quantity')?.value||1);addToCart(b.dataset.add,n)}else if('close'in b.dataset)closeModal();else if('checkout'in b.dataset)checkout();else if('cart'in b.dataset)openCart();else if(b.dataset.remove){delete cart[b.dataset.remove];save();openCart()}else if(b.dataset.qty){const id=b.dataset.qty;cart[id]=Math.max(0,(cart[id]||0)+Number(b.dataset.delta));if(!cart[id])delete cart[id];save();openCart()}else if(b.dataset.step){$('quantity').value=Math.max(1,Math.min(99,Number($('quantity').value)+Number(b.dataset.step)))}});
document.addEventListener('submit',ev=>{if(ev.target.id==='checkout-form'){ev.preventDefault();sendOrder(ev.target)}});
async function initializeStorefront(){console.info('[Sweet Symphony v0.9.7] Storefront initializing; readyState:',document.readyState);render();document.querySelector('.mobile-toggle')?.addEventListener('click',()=>{let nav=document.querySelector('.nav-links');nav.classList.toggle('show')});$('overlay')?.addEventListener('click',ev=>{if(ev.target.id==='overlay')closeModal()});document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeModal()});let contact=$('contact-form');contact?.addEventListener('submit',ev=>{ev.preventDefault();if(!contact.reportValidity())return;const d=new FormData(contact);location.href=`mailto:hello@sweetsymphonies.net?subject=${encodeURIComponent('Sweet Symphony enquiry from '+d.get('name'))}&body=${encodeURIComponent(d.get('message')+'\nFrom: '+d.get('name')+'\nEmail: '+d.get('email'))}`});if(configured){
  const status=document.getElementById('catalog-status');
  console.info('[Sweet Symphony v0.9.7] Connecting published cookie listener');
  watchCatalog(
    catalog=>{products=catalog;render();if(status){status.textContent='';status.hidden=true;}console.info('[Sweet Symphony] Published cookies loaded:',catalog.length);},
    error=>{console.error('[Sweet Symphony] Cannot load published products:',error);if(status){status.hidden=false;status.textContent='Unable to load cookies. Please refresh or contact the store. ('+(error.code||error.message||'unknown error')+')';}else if($('featured-desc'))$('featured-desc').textContent='Unable to load the latest cookies. Please try refreshing.';}
  );
}else{console.error('[Sweet Symphony] Firebase configuration missing.');const status=$('catalog-status');if(status){status.hidden=false;status.textContent='Cookie catalog is unavailable: Firebase is not configured.';}}
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',initializeStorefront,{once:true});}else{initializeStorefront();}
