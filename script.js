const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const nav=$('#navigation'),toggle=$('.nav-toggle');
function closeNav(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть меню')}
toggle.onclick=()=>{const open=!nav.classList.contains('open');nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')};
nav.querySelectorAll('a').forEach(a=>a.onclick=closeNav);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()});matchMedia('(min-width:681px)').addEventListener('change',closeNav);
let category='all',collection='all';
function filterProducts(){$$('.product').forEach(c=>c.hidden=!(category==='all'||c.dataset.category===category)||!(collection==='all'||c.dataset.collection===collection));let empty=$('#empty-menu');if(!empty){empty=document.createElement('p');empty.id='empty-menu';empty.className='dialog-note';empty.setAttribute('role','status');empty.textContent='В этой категории нет позиций выбранной подборки. Выберите «Всё меню» или «Все подборки».';$('.products').after(empty)}empty.hidden=[...$$('.product')].some(c=>!c.hidden)}
$$('[data-filter]').forEach(b=>b.onclick=()=>{category=b.dataset.filter;$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});filterProducts()});
$$('button[data-collection]').forEach(b=>b.onclick=()=>{collection=b.dataset.collection;$$('button[data-collection]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});filterProducts()});
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽',cart=new Map();let timer;
function toast(text){$('.toast').textContent=text;$('.toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('.toast').classList.remove('visible'),3000)}
function save(){try{localStorage.setItem('tiho-cart-v4',JSON.stringify([...cart]))}catch{}}
function variant(card,size='base',milk='0',syrup='none'){
const configurable=card.dataset.configurable==='true';
if(!configurable){size='base';milk='0';syrup='none'}
if(!['base','large'].includes(size)||!['0','70','80'].includes(milk)||!['none','vanilla','caramel'].includes(syrup))return null;
const baseSize=card.querySelector('small').textContent.split(' · ')[0];
const options=configurable?[(size==='large'?'350 мл':baseSize),(milk==='70'?'овсяное молоко':milk==='80'?'кокосовое молоко':'обычное молоко'),(syrup==='vanilla'?'ваниль':syrup==='caramel'?'карамель':'без доп. сиропа')]:[];
return {key:[card.dataset.id,size,milk,syrup].join(':'),name:card.dataset.name+(options.length?' · '+options.join(', '):''),price:Number(card.dataset.price)+(size==='large'?80:0)+Number(milk)+(syrup==='none'?0:40),qty:0};
}
try{const entries=JSON.parse(localStorage.getItem('tiho-cart-v4')||'[]');if(Array.isArray(entries))for(const entry of entries){if(!Array.isArray(entry)||typeof entry[0]!=='string'||!entry[1])continue;const [id,size,milk,syrup]=entry[0].split(':');const card=$(`[data-id="${CSS.escape(id)}"]`);if(!card)continue;const v=variant(card,size,milk,syrup),qty=entry[1].qty;if(v&&Number.isInteger(qty)&&qty>0&&qty<=99){v.qty=qty;cart.set(v.key,v)}}}catch{}
function invalidateReview(){$('#order-review').hidden=true}
function updateCart(){let count=0,total=0;cart.forEach(i=>{count+=i.qty;total+=i.qty*i.price});$('#cart-count').textContent=count;const mobileCount=$('#mobile-cart-count');if(mobileCount)mobileCount.textContent=count;$('#cart-total').textContent=money(total);$('#order-total').textContent=money(total);$('#floating-cart').hidden=!count;$('#review-order').disabled=!count;$('#clear-cart').disabled=!count;const list=$('#order-items');list.replaceChildren();if(!count){const empty=document.createElement('p');empty.textContent='Пока пусто. Выберите что-нибудь в меню.';list.append(empty)}cart.forEach((item,key)=>{const row=document.createElement('div');row.className='order-row';const name=document.createElement('span');name.textContent=item.name+' · '+money(item.qty*item.price);const controls=document.createElement('div');controls.className='order-controls';for(const delta of [-1,1]){if(delta===1){const qty=document.createElement('span');qty.textContent=item.qty;controls.append(qty)}const b=document.createElement('button');b.textContent=delta<0?'−':'+';b.setAttribute('aria-label',(delta<0?'Уменьшить: ':'Увеличить: ')+item.name);b.disabled=delta===1&&item.qty>=99;b.onclick=()=>{item.qty+=delta;if(!item.qty)cart.delete(key);invalidateReview();updateCart();const rowIndex=[...cart.keys()].indexOf(key);const rows=$$('#order-items .order-row');const target=rows[Math.max(0,rowIndex)]?.querySelectorAll('button')[delta<0?0:1]||$('#clear-cart');target.focus()};controls.append(b)}row.append(name,controls);list.append(row)});save()}
let selectedCard=null;
function currentVariant(){return variant(selectedCard,$('#option-size').value==='80'?'large':'base',$('#option-milk').value,$('#option-syrup').value)}
function updateOptions(){$('#option-total').textContent=money(currentVariant().price)}
function addVariant(v){const old=cart.get(v.key);if(old&&old.qty>=99){toast('Максимум 99 одинаковых позиций');return}v.qty=old?old.qty+1:1;cart.set(v.key,v);invalidateReview();updateCart();toast('Добавлено: '+v.name)}
$$('.product').forEach(card=>{card.querySelector('.add').onclick=()=>{if(card.dataset.configurable==='true'){selectedCard=card;$('#product-title').textContent=card.dataset.name;$('#product-form').reset();const base=card.querySelector('small').textContent.split(' · ')[0];$('#option-size').options[0].textContent=base;updateOptions();$('#product-dialog').showModal()}else addVariant(variant(card))};card.querySelector('.photo-open').onclick=()=>{const image=card.querySelector('img');$('#photo-title').textContent=card.dataset.name;$('#large-photo').removeAttribute('srcset');$('#large-photo').src=image.getAttribute('src');$('#large-photo').alt=image.alt;$('#photo-dialog').showModal()}});
['#option-size','#option-milk','#option-syrup'].forEach(s=>$(s).onchange=updateOptions);
$('#product-form').onsubmit=e=>{e.preventDefault();addVariant(currentVariant());$('#product-dialog').close()};
function localDate(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const visitDate=$('#visit-date'),visitTime=$('[name=time]'),pickupDate=$('#pickup-date'),pickupTime=$('#pickup-time');
function slots(date,select,lead){const old=select.value;select.replaceChildren();const now=new Date(),today=localDate(now);for(let minutes=480;minutes<=1230;minutes+=30){if(date===today&&minutes<now.getHours()*60+now.getMinutes()+lead)continue;const option=document.createElement('option');option.value=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');option.textContent=option.value;select.append(option)}if([...select.options].some(o=>o.value===old))select.value=old;if(!select.options.length){const option=document.createElement('option');option.value='';option.textContent='На сегодня время закончилось';select.append(option)}}
function refresh(date,select,lead){date.min=localDate(new Date());if(!date.value||date.value<date.min)date.value=date.min;slots(date.value,select,lead)}
visitTime.required=true;visitDate.onchange=()=>{slots(visitDate.value,visitTime,1);$('#form-status').textContent=''};pickupDate.onchange=()=>{slots(pickupDate.value,pickupTime,30);invalidateReview()};pickupTime.onchange=invalidateReview;
function validTime(date,time,lead){const stamp=new Date(date+'T'+time);return Number.isFinite(stamp.getTime())&&stamp.getTime()>=Date.now()+lead*60000-60000&&time>='08:00'&&time<='20:30'}
function openOrder(){refresh(pickupDate,pickupTime,30);updateCart();$('#order-dialog').showModal()}
$('#floating-cart').onclick=openOrder;$('#open-order').onclick=openOrder;$('#pickup-cta').onclick=openOrder;$('#group-cta').onclick=()=>{refresh(visitDate,visitTime,1);$('#visit-dialog').showModal()};
$$('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()})});
$('#clear-cart').onclick=()=>{cart.clear();invalidateReview();updateCart()};
$('#checkout-form').onsubmit=e=>{e.preventDefault();if(!cart.size)return;if(!validTime(pickupDate.value,pickupTime.value,30)){refresh(pickupDate,pickupTime,30);toast('Выберите доступное время получения');return}$('#review-text').textContent=[...cart.values()].map(i=>i.name+' × '+i.qty+' — '+money(i.qty*i.price)).join('; ')+'. Итого: '+$('#order-total').textContent+'. Самовывоз: '+new Date(pickupDate.value+'T12:00').toLocaleDateString('ru-RU')+' в '+pickupTime.value+'.';$('#order-review').hidden=false;$('#order-review').focus()};
const nameInput=$('[name=name]');nameInput.oninput=()=>{nameInput.setCustomValidity('');$('#form-status').textContent=''};
$('#visit-form').onsubmit=e=>{e.preventDefault();if(nameInput.value.trim().length<2){nameInput.setCustomValidity('Введите имя: минимум две буквы, не пробелы.');nameInput.reportValidity();return}if(!validTime(visitDate.value,visitTime.value,1)){refresh(visitDate,visitTime,1);$('#form-status').textContent='Выберите доступное время визита.';return}$('#form-status').textContent=nameInput.value.trim()+', ваш выбор: '+new Date(visitDate.value+'T12:00').toLocaleDateString('ru-RU')+' в '+visitTime.value+', '+$('[name=guests]').value+' гостей. Это демо: запрос не отправлен, столик не забронирован.'};
$('#year').textContent=new Date().getFullYear();updateCart();

$$('[data-social]').forEach(button=>button.addEventListener('click',()=>toast(button.dataset.social+': демо-аккаунт пока не подключён.')));

const mobileOrder=$('#mobile-order');if(mobileOrder)mobileOrder.onclick=openOrder;

// Show validation next to fields, including browser constraint failures.
function showFieldError(field,message){const error=document.getElementById(field.id+'-error');if(error)error.textContent=message;field.setAttribute('aria-invalid',String(Boolean(message)))}
$$('form').forEach(form=>{
 form.addEventListener('invalid',event=>showFieldError(event.target,event.target.validationMessage),true);
 form.addEventListener('input',event=>{if(event.target.matches('input,select,textarea'))showFieldError(event.target,'')});
 form.addEventListener('change',event=>{if(event.target.matches('input,select,textarea'))showFieldError(event.target,'')});
});
$('#privacy-open').onclick=()=>$('#privacy-dialog').showModal();
$('#visit-dialog').addEventListener('close',()=>{$('#visit-form').reset();$('#form-status').textContent='';nameInput.setCustomValidity('');$('#visit-form').querySelectorAll('input,select,textarea').forEach(field=>showFieldError(field,''))});
// Recheck the pickup summary whenever the dialog is reopened.
$('#order-dialog').addEventListener('close',invalidateReview);
