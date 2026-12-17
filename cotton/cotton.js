
const PRODUCTS=[
 {id:1,name:'Футболка «Field»',cat:'tshirt',mat:'Органический хлопок, 180 г/м²',price:2900,stock:12,img:'../img/goods/p1.webp'},
 {id:2,name:'Худи «Moss»',cat:'hoodie',mat:'Хлопок 80% / лён 20%',price:5400,stock:5,img:'../img/goods/p2.webp'},
 {id:3,name:'Платье «Linen Air»',cat:'dress',mat:'Лён, растительное окрашивание',price:6100,stock:3,img:'../img/goods/p3.webp'},
 {id:4,name:'Брюки «Slope»',cat:'pants',mat:'Переработанный хлопок',price:5900,stock:8,img:'../img/goods/p4.webp'},
 {id:5,name:'Свитшот «Canopy»',cat:'hoodie',mat:'Органический хлопок, 320 г/м²',price:4800,stock:6,img:'../img/goods/p5.webp'},
 {id:6,name:'Футболка «Reed»',cat:'tshirt',mat:'Хлопок, безворсовая отделка',price:2700,stock:0,img:'../img/goods/p6.webp'},
 {id:7,name:'Платье «Dune»',cat:'dress',mat:'Хлопок с льном',price:6700,stock:4,img:'../img/goods/p7.webp'},
 {id:8,name:'Брюки «Terra»',cat:'pants',mat:'Мягкий хлопок, свободный крой',price:5200,stock:9,img:'../img/goods/p8.webp'}
];
let cart={};
const rub=n=>n.toLocaleString('ru-RU')+' ₽';

function stockClass(s){return s===0?'out':s<=3?'low':''}
function stockText(s){return s===0?'нет в наличии':s<=3?('осталось '+s+' шт'):('в наличии '+s+' шт')}

function renderGrid(f='all'){
  const g=document.getElementById('grid');
  g.innerHTML=PRODUCTS.filter(p=>f==='all'||p.cat===f).map(p=>`
    <article class="card">
      <div class="ph">
        <img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none'">
        <span class="badge eco">GOTS</span>
      </div>
      <div class="body">
        <h3>${p.name}</h3>
        <div class="mat">${p.mat}</div>
        <div class="stock-line ${stockClass(p.stock)}" data-stock="${p.id}">${stockText(p.stock)}</div>
        <div class="bottom">
          <span class="price">${rub(p.price)}</span>
          <button class="add" ${p.stock===0?'disabled':''} onclick="addToCart(${p.id})" aria-label="Добавить ${p.name} в корзину">+</button>
        </div>
      </div>
    </article>`).join('');
}

document.getElementById('filters').addEventListener('click',e=>{
  const b=e.target.closest('.chip'); if(!b)return;
  document.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));
  b.classList.add('on'); renderGrid(b.dataset.f);
});

function addToCart(id){
  const p=PRODUCTS.find(x=>x.id===id);
  const cur=cart[id]?.q||0;
  if(cur>=p.stock){toast('Больше нет на складе');return}
  cart[id]={q:cur+1};
  renderCart(); toast(p.name+' — в корзине');
  if(navigator.vibrate)navigator.vibrate(12);
}
function changeQ(id,d){
  const p=PRODUCTS.find(x=>x.id===id);
  const q=(cart[id]?.q||0)+d;
  if(q<=0)delete cart[id]; else if(q>p.stock){toast('Максимум на складе: '+p.stock);return}
  else cart[id]={q};
  renderCart();
}
function renderCart(){
  const items=Object.entries(cart);
  const count=items.reduce((s,[,v])=>s+v.q,0);
  document.getElementById('cartCount').textContent=count;
  const box=document.getElementById('drItems');
  if(!items.length){box.innerHTML='<div class="empty">Корзина пуста.<br>Добавьте вещи из каталога.</div>'}
  else{
    box.innerHTML=items.map(([id,v])=>{
      const p=PRODUCTS.find(x=>x.id==id);
      return `<div class="ci">
        <img src="${p.img}" alt="" onerror="this.style.visibility='hidden'">
        <div class="info">
          <b>${p.name}</b><span>${rub(p.price)}</span>
          <div class="qty">
            <button onclick="changeQ(${id},-1)" aria-label="Меньше">−</button>
            <span>${v.q}</span>
            <button onclick="changeQ(${id},1)" aria-label="Больше">+</button>
          </div>
        </div>
        <b>${rub(p.price*v.q)}</b>
      </div>`;
    }).join('');
  }
  const sum=items.reduce((s,[id,v])=>s+PRODUCTS.find(x=>x.id==id).price*v.q,0);
  document.getElementById('subT').textContent=rub(sum);
  document.getElementById('totT').textContent=rub(sum);
}
function openCart(){document.getElementById('drawer').classList.add('on');document.getElementById('overlay').classList.add('on')}
function closeAll(){
  document.getElementById('drawer').classList.remove('on');
  document.getElementById('overlay').classList.remove('on');
  document.getElementById('modal').classList.remove('on');
}
function toast(msg){
  const t=document.getElementById('toast');t.textContent=msg;t.classList.add('on');
  clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2400);
}
function openTg(){toast('Mini App откроется в вашем Telegram-боте');}

/* ---- payment flow ---- */
let payTimers=[];
function openPay(){
  const items=Object.entries(cart);
  if(!items.length){toast('Корзина пуста');return}
  document.getElementById('drawer').classList.remove('on');
  const m=document.getElementById('modal');m.classList.add('on');
  document.getElementById('mIc').classList.remove('ok');
  document.getElementById('mIc').innerHTML='✈';
  document.getElementById('mTitle').textContent='Оплата в Telegram';
  document.getElementById('mText').textContent='Открываем Mini App и подтверждаем заказ.';
  document.getElementById('mBtn').style.display='none';
  document.getElementById('mSteps').style.display='flex';
  document.getElementById('mSteps').querySelectorAll('.step-dot').forEach(d=>d.classList.remove('done'));
  const labels=['Подключение к боту…','Проверяем остаток на складе…','Списываем оплату…','Заказ оформлен!'];
  payTimers.forEach(clearTimeout);payTimers=[];
  labels.forEach((lb,i)=>{
    payTimers.push(setTimeout(()=>{
      document.getElementById('mLabel').textContent=lb;
      const dots=document.getElementById('mSteps').querySelectorAll('.step-dot');
      if(dots[i])dots[i].classList.add('done');
      if(i===3)finishPay();
    },700*(i+1)));
  });
}
function finishPay(){
  // списываем купленное со склада — синхронизация остатков
  Object.entries(cart).forEach(([id,v])=>{
    const p=PRODUCTS.find(x=>x.id==id);
    p.stock=Math.max(0,p.stock-v.q);
  });
  cart={};renderCart();renderGrid(document.querySelector('.chip.on').dataset.f);
  updateSyncPanel();
  document.getElementById('mIc').classList.add('ok');
  document.getElementById('mIc').innerHTML='✓';
  document.getElementById('mTitle').textContent='Заказ оплачен';
  document.getElementById('mText').textContent='Подтверждение отправлено в чат. Остаток обновлён на всех площадках.';
  document.getElementById('mSteps').style.display='none';
  document.getElementById('mLabel').textContent='';
  const b=document.getElementById('mBtn');b.style.display='inline-flex';
  if(navigator.vibrate)navigator.vibrate([20,60,20]);
}

/* ---- live stock sync demo ---- */
function updateSyncPanel(){
  const map={1:'s1',2:'s2',3:'s3'};
  Object.keys(map).forEach(id=>{
    const p=PRODUCTS.find(x=>x.id==id);
    document.getElementById(map[id]).textContent=p.stock+' шт';
  });
  document.getElementById('syncTime').textContent='последнее обновление: только что';
}
setInterval(()=>{
  // имитация чужой покупки — живая синхронизация
  const pool=PRODUCTS.filter(p=>p.stock>0);
  if(!pool.length)return;
  const p=pool[Math.floor(Math.random()*pool.length)];
  p.stock--;
  const el=document.querySelector(`[data-stock="${p.id}"]`);
  if(el){el.textContent=stockText(p.stock);el.className='stock-line '+stockClass(p.stock);}
  updateSyncPanel();
  document.getElementById('syncTime').textContent='последнее обновление: только что';
},9000);

/* ---- reveal + init ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
renderGrid();renderCart();
