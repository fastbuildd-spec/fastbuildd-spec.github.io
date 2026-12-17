
const RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rub=n=>'₽ '+Math.round(n).toLocaleString('ru-RU');

/* clock */
setInterval(()=>{
  const d=new Date();
  document.getElementById('clock').textContent='LIVE · '+d.toTimeString().slice(0,8);
},1000);

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* count-up KPIs + orb */
function countUp(el,target,fmt){
  if(RM){el.textContent=fmt==='rub'?rub(target):fmt==='pct'?target.toFixed(1)+'%':target;return}
  const dur=1500,t0=performance.now();
  (function step(t){
    const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3),v=target*e;
    el.textContent=fmt==='rub'?rub(v):fmt==='pct'?v.toFixed(1)+'%':Math.round(v);
    if(p<1)requestAnimationFrame(step);
  })(t0);
}
const kio=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){countUp(e.target,+e.target.dataset.count,e.target.dataset.fmt);kio.unobserve(e.target)}
}),{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>kio.observe(el));

/* bars */
const bio=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){setTimeout(()=>e.target.style.width=e.target.dataset.w+'%',120);bio.unobserve(e.target)}
}),{threshold:.4});
document.querySelectorAll('.fill').forEach(el=>bio.observe(el));

/* orb counter — живая выручка */
let revenue=4820000;
function drawOrb(){document.getElementById('orbVal').textContent=revenue>=1e6?'₽ '+(revenue/1e6).toFixed(2)+'M':rub(revenue)}
drawOrb();
setInterval(()=>{revenue+=Math.floor(Math.random()*3800)+400;drawOrb();
  document.getElementById('upd').textContent='ОБНОВЛЕНО '+new Date().toTimeString().slice(0,8)+' · ИСТОЧНИК: CRM + TELEGRAM + САЙТ';
},3200);

/* ---------- chart ---------- */
const SERIES={
  today:{pts:[60,95,80,140,120,190,165,220,205,260,240,310],max:400},
  week:{pts:[180,240,210,300,280,350,330,390,360,420,400,460],max:500},
  month:{pts:[120,180,260,230,320,300,380,350,430,410,480,520],max:600}
};
let curKey='today',curPts=SERIES.today.pts.slice();
const W=640,H=240,PAD=14;
function toPath(pts,max){
  const step=(W-PAD*2)/(pts.length-1);
  const y=v=>H-26-(v/max)*(H-60);
  let d='M'+PAD+' '+y(pts[0]);
  for(let i=1;i<pts.length;i++){
    const x=PAD+i*step,px=PAD+(i-1)*step,py=y(pts[i-1]),cy=y(pts[i]);
    d+=` C${px+step*.45} ${py} ${x-step*.45} ${cy} ${x} ${cy}`;
  }
  return d;
}
function renderChart(key,animate=true){
  const s=SERIES[key],pts=s.pts;
  const line=document.getElementById('lineP'),area=document.getElementById('areaP'),dots=document.getElementById('dots');
  const d=toPath(pts,s.max);
  line.setAttribute('d',d);
  area.setAttribute('d',d+` L${W-PAD} ${H-26} L${PAD} ${H-26} Z`);
  if(animate&&!RM){line.style.animation='none';line.offsetWidth;line.style.animation='';}
  dots.innerHTML='';
  pts.forEach((v,i)=>{
    const step=(W-PAD*2)/(pts.length-1),x=PAD+i*step,y=H-26-(v/s.max)*(H-60);
    const c=document.createElementNS('http://www.w3.org/2000/svg','circle');
    c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',4.5);
    c.setAttribute('class','dotP'+(i===pts.length-1?' pulseDot':''));
    c.style.animationDelay=(animate&&!RM?(1.6+i*.06):0)+'s';
    dots.appendChild(c);
  });
}
renderChart('today');
document.getElementById('tabs').addEventListener('click',e=>{
  const b=e.target.closest('.tab');if(!b)return;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('on'));
  b.classList.add('on');curKey=b.dataset.t;renderChart(curKey);
});

/* chart hover tooltip */
const chart=document.getElementById('chart'),cursor=document.getElementById('cursor'),tip=document.getElementById('tip');
chart.addEventListener('mousemove',e=>{
  const r=chart.getBoundingClientRect(),x=e.clientX-r.left;
  const s=SERIES[curKey],idx=Math.max(0,Math.min(s.pts.length-1,Math.round((x/r.width*(s.pts.length-1)))));
  const val=s.pts[idx];
  cursor.style.left=(idx/(s.pts.length-1))*100+'%';cursor.style.opacity=1;
  tip.style.opacity=1;
  const h=9+idx;
  tip.innerHTML=`${String(h).padStart(2,'0')}:00 — <b>${rub(val*1000)}</b>`;
  const frac=idx/(s.pts.length-1);
  const tw=tip.offsetWidth,th=tip.offsetHeight;
  const px=Math.min(Math.max(frac*r.width,tw/2+6),Math.max(r.width-tw/2-6,tw/2+6));
  const py=Math.min(Math.max((H-26-(val/s.max)*(H-60))/H*r.height,th*1.2+6),r.height-6);
  tip.style.left=px+'px';tip.style.top=py+'px';
});
chart.addEventListener('mouseleave',()=>{cursor.style.opacity=0;tip.style.opacity=0});

/* ---------- feed ---------- */
const PEOPLE=[
  ['Анна Ковалёва','#5EE6D2'],['Дмитрий Морозов','#FF7BA9'],['Елена Соколова','#F5C86B'],
  ['Игорь Лебедев','#A78BFA'],['Мария Волкова','#5EE6D2'],['Сергей Гусев','#FF7BA9']
];
const DEALS=[
  ['закрыла сделку','Подписка Pro'],['закрыла сделку','Лиценсия Team'],['закрыла сделку','Внедрение'],
  ['ответила клиенту','Лид из Telegram'],['отправила счёт','Заявка с сайта'],['позвонила клиенту','Повторная продажа'],
  ['закрыла сделку','Годовой план'],['назначила демо','Лид из CRM']
];
const feed=document.getElementById('feed');let feedN=0;
function addEvent(){
  const p=PEOPLE[Math.floor(Math.random()*PEOPLE.length)];
  const d=DEALS[Math.floor(Math.random()*DEALS.length)];
  const amt=Math.floor((Math.random()*90+10))*1000;
  const time=new Date().toTimeString().slice(0,8);
  const el=document.createElement('div');
  el.className='ev';
  el.innerHTML=`<div class="av" style="background:${p[1]}">${p[0].split(' ').map(w=>w[0]).join('')}</div>
    <div class="t"><b>${p[0]} ${d[0]}</b><span>${d[1]} · ${time}</span></div>
    <div class="amt">+ ${rub(amt)}</div>`;
  feed.prepend(el);
  while(feed.children.length>5)feed.lastChild.remove();
  feedN++;document.getElementById('feedCount').textContent=feedN+' СОБЫТИЙ';
  // живые KPI
  revenue+=amt;
  const k=document.querySelector('[data-count="4820000"]');
  if(k){const cv=+k.textContent.replace(/\D/g,'')||4820000;k.dataset.count=cv+amt;k.textContent=rub(cv+amt);}
}
addEvent();addEvent();addEvent();
if(!RM)setInterval(addEvent,4200);

/* team deals tick */
if(!RM)setInterval(()=>{
  const el=document.querySelector(`[data-mem="${Math.ceil(Math.random()*3)}"]`);
  if(el)el.textContent=+el.textContent+1;
},11000);
