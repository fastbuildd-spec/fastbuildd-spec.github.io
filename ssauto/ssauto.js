
const TOKEN="9144979063:AAF5pYeiguqjVMBOMvIOCKwOoaHtCn_CPPc";
const CHAT="8607687271";
function calc(){
  const price=+document.getElementById('price').value||0;
  const year=+document.getElementById('year').value||2022;
  const hp=+document.getElementById('hp').value||0;
  const country=document.getElementById('country').value;
  const age=new Date().getFullYear()-year;
  let dutyRate=0.15;
  if(country==='japan') dutyRate=0.12;
  if(country==='korea') dutyRate=0.13;
  const duty=price*dutyRate;
  const util= age<=3 ? 3400*hp/100 : (age<=5?5200*hp/100:8000*hp/100);
  const sbor=Math.max(1000,price*0.001);
  const logistics= country==='japan'?180000: (country==='korea'?150000:120000);
  const total=price+duty+util+sbor+logistics;
  document.getElementById('total').textContent=total.toLocaleString('ru-RU')+' ₽';
  document.getElementById('breakdown').innerHTML=
    `<div><span>Пошлина</span><b>${duty.toLocaleString('ru-RU')} ₽</b></div>`+
    `<div><span>Утильсбор</span><b>${util.toLocaleString('ru-RU')} ₽</b></div>`+
    `<div><span>Таможенные сборы</span><b>${sbor.toLocaleString('ru-RU')} ₽</b></div>`+
    `<div><span>Логистика</span><b>${logistics.toLocaleString('ru-RU')} ₽</b></div>`;
}
calc();
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('change',calc));
document.getElementById('lead').addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target;const btn=document.getElementById('send');
  btn.disabled=true;btn.textContent='Отправка...';
  const name=f.name.value,phone=f.phone.value,car=f.car.value;
  const text=`🔔 Новая заявка QS auto\nИмя: ${name}\nКонтакт: ${phone}\nАвто: ${car||'—'}`;
  const status=document.getElementById('status');
  try{
    const r=await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:CHAT,text})});
    const j=await r.json();
    if(j.ok){status.textContent='✅ Заявка отправлена! Менеджер свяжется с вами.';f.reset();}
    else{status.textContent='Ошибка: '+j.description;}
  }catch(err){status.textContent='Сеть недоступна';}
  btn.disabled=false;btn.textContent='Отправить в Telegram';
});
const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
