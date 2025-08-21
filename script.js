// Header blur on scroll
const header = document.getElementById('header');
addEventListener('scroll', ()=> header.classList.toggle('scrolled', scrollY>40));

// Plans data (6 plans, each with 4 sub-options)
const plansData = [
  {name:'پلن ۱', desc:'مناسب شروع سریع کمپین'},
  {name:'پلن ۲', desc:'برای استارتاپ‌ها'},
  {name:'پلن ۳', desc:'کسب‌وکار رو‌به‌رشد'},
  {name:'پلن ۴', desc:'حرفه‌ای سازمانی'},
  {name:'پلن ۵', desc:'سفارشی‌سازی پیشرفته'},
  {name:'پلن ۶', desc:'ویژه کمپین‌های حجیم'}
];
const subOptions = ['ارسال عادی','ارسال زمان‌بندی','گزارش پیشرفته','پشتیبانی ویژه'];

// Cart state
const cart = new Map(); // key: label, val: qty
const cartBadge = document.getElementById('cartBadge');
const cartPanel = document.getElementById('cartPanel');
const cartItems = document.getElementById('cartItems');
const cartEmpty = document.getElementById('cartEmpty');

function renderPlans(){
  const host = document.getElementById('plans');
  host.innerHTML = '';
  plansData.forEach((p, idx)=>{
    const card = document.createElement('div');
    card.className = 'plan';
    card.innerHTML = `
      <h3>${p.name}</h3>
      <p class="desc">${p.desc}</p>
      <ul class="features">
        <li>تحویل سریع</li>
        <li>داشبورد کاربری</li>
        <li>پشتیبانی آنلاین</li>
      </ul>
      <div class="subopts">
        ${subOptions.map((s,i)=>`
          <div class="subopt" data-plan="${p.name}" data-sub="${s}">
            <span>${i+1}. ${s}</span>
            <div class="counter">
              <button class="dec">-</button>
              <span class="qty">0</span>
              <button class="inc">+</button>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="footer">
        <span class="ghost">اقلام انتخاب‌شده به سبد خرید افزوده می‌شوند</span>
        <button class="btn outline addAll">افزودن همه انتخاب‌ها</button>
      </div>
    `;
    host.appendChild(card);
  });

  // Wire events
  host.querySelectorAll('.subopt').forEach(row=>{
    const qtyEl = row.querySelector('.qty');
    const label = `${row.dataset.plan} - ${row.dataset.sub}`;
    row.querySelector('.inc').addEventListener('click',()=>{
      qtyEl.textContent = Number(qtyEl.textContent)+1;
      updateCart(label, Number(qtyEl.textContent));
    });
    row.querySelector('.dec').addEventListener('click',()=>{
      const v = Math.max(0, Number(qtyEl.textContent)-1);
      qtyEl.textContent = v;
      updateCart(label, v);
    });
  });
  host.querySelectorAll('.addAll').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const card = e.target.closest('.plan');
      card.querySelectorAll('.subopt').forEach(row=>{
        const qtyEl = row.querySelector('.qty');
        const label = `${row.dataset.plan} - ${row.dataset.sub}`;
        const v = Number(qtyEl.textContent);
        updateCart(label, v);
      });
      openCart();
    });
  });
}

function updateCart(label, qty){
  if(qty<=0){ cart.delete(label); }
  else{ cart.set(label, qty); }
  refreshCartUI();
}

function refreshCartUI(){
  // badge
  const total = Array.from(cart.values()).reduce((a,b)=>a+b,0);
  cartBadge.textContent = total;
  // list
  cartItems.innerHTML = '';
  if(cart.size===0){
    cartEmpty.style.display='block';
  }else{
    cartEmpty.style.display='none';
    cart.forEach((qty, label)=>{
      const li = document.createElement('li');
      li.textContent = `${label} × ${qty}`;
      cartItems.appendChild(li);
    });
  }
}

// Cart controls
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const clearCart = document.getElementById('clearCart');
const checkout = document.getElementById('checkout');

function openCart(){ cartPanel.style.display='block'; cartPanel.setAttribute('aria-hidden','false'); }
function closeCartPanel(){ cartPanel.style.display='none'; cartPanel.setAttribute('aria-hidden','true'); }
cartBtn.addEventListener('click',()=> cartPanel.style.display==='block' ? closeCartPanel() : openCart());
closeCart.addEventListener('click', closeCartPanel);
clearCart.addEventListener('click', ()=>{ cart.clear(); refreshCartUI(); });
checkout.addEventListener('click', ()=>{
  if(cart.size===0){ alert('سبد خرید خالی است.'); return; }
  alert('سفارش ثبت شد ✅');
  cart.clear(); refreshCartUI(); closeCartPanel();
});

// Stats counter with IntersectionObserver
const nums = document.querySelectorAll('.num');
const obs = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{
    if(en.isIntersecting){
      const el = en.target;
      const target = Number(el.dataset.target||0);
      let cur = 0;
      const step = Math.max(1, Math.round(target/60));
      const t = setInterval(()=>{
        cur += step; if(cur>=target){ cur=target; clearInterval(t); }
        el.textContent = cur;
      }, 20);
      obs.unobserve(el);
    }
  });
}, {threshold:.4});
nums.forEach(n=>obs.observe(n));

// FAQ toggle
document.querySelectorAll('.faq-item').forEach(it=>{
  it.addEventListener('click', ()=>{
    const opened = it.classList.contains('active');
    document.querySelectorAll('.faq-item').forEach(i=>{i.classList.remove('active'); i.querySelector('.faq-toggle').textContent='+';});
    if(!opened){ it.classList.add('active'); it.querySelector('.faq-toggle').textContent='-'; }
  });
});

// Init
renderPlans();
