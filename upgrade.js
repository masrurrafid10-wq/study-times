/* Upgrade pack: dark only, Back buttons, Routine inside Plan, top-down task animation, per-subject 10 hour lock. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const BN=(window.RD_LOC||'').startsWith('bn'),L=(e,b)=>BN?b:e;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const SV=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';

/* ---------- 1. one look: dark. No white theme, no switch ---------- */
document.documentElement.dataset.mode='dark';
try{localStorage.removeItem('rd_mode')}catch(e){}
const mb=$('modeBtn');if(mb)mb.remove();

/* ---------- 2. Back button on every inner page ---------- */
const norm=id=>id==='live'?'home':id;
const nowTab=()=>{const s=[...document.querySelectorAll('main>section')].find(x=>!x.hidden);return norm(s?s.id:'home')};
const stack=[];let here=nowTab(),skip=null;
new MutationObserver(()=>{
  const n=nowTab();if(n===here)return;
  if(skip!==null){skip=null;here=n;return}
  if(n==='home')stack.length=0;
  else{if(stack[stack.length-1]!==here)stack.push(here);if(stack.length>12)stack.shift()}
  here=n;
}).observe($('home').parentNode,{subtree:true,attributes:true,attributeFilter:['hidden']});
function back(){
  const n=nowTab();if(n==='home')return false;
  let p=stack.pop()||'home';if(p===n)p='home';
  skip=p;setTimeout(()=>{skip=null},400);
  go(p);return true;
}
window.rdBack=back;
['goal','timer','daily','report','friends','studying'].forEach(id=>{
  const sec=$(id);if(!sec||sec.querySelector(':scope>.pgback'))return;
  const b=E('button','pgback',null);b.type='button';b.innerHTML=SV('<path d="M15 5l-7 7 7 7"/>')+'<span>'+L('Back','পিছনে')+'</span>';
  b.setAttribute('aria-label',L('Go back','আগের পেজে ফিরুন'));b.onclick=back;sec.prepend(b);
});

/* ---------- 3. Routine lives inside Plan ---------- */
const daily=$('daily'),host=$('rtHost');
if(daily&&host){
  const head=daily.querySelector('.head'),sw=E('div','pmode');sw.setAttribute('role','group');sw.setAttribute('aria-label',L('Plan view','প্ল্যান ভিউ'));
  sw.innerHTML='<i class="pslide" aria-hidden="true"></i><button type="button" data-m="t" aria-pressed="true">'+L('Tasks','টাস্ক')+'</button><button type="button" data-m="r" aria-pressed="false">'+L('Routine','রুটিন')+'</button>';
  head.after(sw);
  const tk=$('planTitle')&&$('planTitle').closest('.card');if(tk)tk.classList.add('tk');
  daily.append(host);
  const setMode=m=>{
    daily.classList.toggle('rt-mode',m==='r');host.hidden=m!=='r';
    sw.classList.toggle('r',m==='r');sw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
    if(m==='r'&&window.rtFilesDraw)window.rtFilesDraw();
    scrollTo({top:0,behavior:'auto'});
  };
  sw.onclick=e=>{const b=e.target.closest('button[data-m]');if(b)setMode(b.dataset.m)};
  window.rdPlanMode=setMode;
}

/* ---------- 4. tasks come down from the top ---------- */
(()=>{
  const list=$('todos');if(!list)return;
  const seen=new Set();let all=true;
  const key=n=>(n.textContent||'').trim();
  new MutationObserver(()=>{
    const fresh=[...list.querySelectorAll('.task')].filter(n=>!n.dataset.dropped);
    let i=0;
    fresh.forEach(n=>{
      n.dataset.dropped='1';
      if(!all&&seen.has(key(n)))return;
      n.classList.add('drop');n.style.animationDelay=Math.min(i++,8)*45+'ms';
      n.addEventListener('animationend',()=>{n.classList.remove('drop');n.style.animationDelay=''},{once:true});
    });
    list.querySelectorAll('.task').forEach(n=>seen.add(key(n)));all=false;
  }).observe(list,{childList:true});
  /* a new visit or another period (day / week / month) drops the whole list again */
  new MutationObserver(()=>{if(!daily.hidden){all=true;seen.clear()}}).observe(daily,{attributes:true,attributeFilter:['hidden']});
  const plans=daily.querySelector('.plans');if(plans)plans.addEventListener('click',()=>{all=true;seen.clear()});
})();

/* ---------- 5. Study time: adding is locked per subject until 10 hours of real study ---------- */
const NEED=10*3600;                                     /* seconds */
const keys=()=>Object.keys(S.log||{}).filter(k=>k!==iso());
const lifetime=n=>keys().reduce((a,k)=>a+((S.log[k]||{})[n]||0),0)+(S.secs[n]||0);
const handNet=n=>(S.ses||[]).filter(e=>e.by==='hand'&&e.n===n&&!e.off).reduce((a,e)=>a+e.s,0);
function ensure(n,pending){
  S.real=S.real&&typeof S.real==='object'?S.real:{};
  if(S.real[n]===undefined)S.real[n]=Math.max(0,Math.round(lifetime(n)-handNet(n)-(pending||0)));   /* first time: work it out from what is already saved */
  return S.real[n];
}
const realSecs=n=>{let v=ensure(n);const r=cur_();if(r&&r.name===n)v+=Math.max(0,(Date.now()-r.at)/1000);return v};
const cur_=()=>typeof cur==='function'?cur():null;
const unlocked=n=>realSecs(n)>=NEED;
/* every real session counts for its own subject; hand changes are tallied separately */
const _addEntry=addEntry;
addEntry=function(k,n,at,s,by){
  const had=S.real&&S.real[n]!==undefined;
  if(by==='hand'){ensure(n,s);S.hand=S.hand&&typeof S.hand==='object'?S.hand:{};const h=S.hand[n]||(S.hand[n]={add:0,cut:0});if(s>0)h.add+=s;else h.cut+=-s}
  else if(had)S.real[n]+=s;
  const r=_addEntry.apply(this,arguments);if(!by&&!had)ensure(n);return r;
};
const _adjust=adjust;
adjust=function(sign){
  if(sign>0){const n=$('adjSub').value;if(n&&!unlocked(n)){$('adjMsg').textContent=L('Adding time for '+n+' is locked until you study it for 10 hours.',n+' এ সময় বাড়ানো লক। আগে ১০ ঘণ্টা পড়তে হবে।');paintLock();return}}
  return _adjust.apply(this,arguments);
};
function lockBox(){
  let b=$('adjLock');if(b)return b;
  b=E('div','adjlock');b.id='adjLock';b.setAttribute('role','status');
  b.innerHTML='<div class="alt"><span class="alic"></span><div><b></b><small></small></div></div><div class="track"><i></i></div><p class="alh"></p>';
  $('adjNow').after(b);return b;           /* full-width row; the original grid keeps hours/minutes and the two buttons side by side */
}
const LOCK='<path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z"/>',OPEN='<path d="M7 11V8a5 5 0 0 1 9.500-2M6 11h12v9H6z"/>';
function paintLock(){
  const n=$('adjSub')&&$('adjSub').value;if(!n)return;
  const b=lockBox(),r=realSecs(n),ok=r>=NEED,left=Math.max(0,NEED-r),h=(S.hand||{})[n]||{add:0,cut:0};
  const hm_=s=>hm(Math.floor(s/60));
  b.classList.toggle('open',ok);
  b.querySelector('.alic').innerHTML=SV(ok?OPEN:LOCK);
  b.querySelector('b').textContent=ok?L('Adding time is unlocked','সময় বাড়ানো আনলক'):L('Adding time is locked','সময় বাড়ানো লক');
  b.querySelector('small').textContent=n;
  b.querySelector('.track i').style.width=Math.min(100,r/NEED*100)+'%';
  b.querySelector('.alh').textContent=ok
    ?L('You studied '+hm_(r)+' of '+n+'. You can add time.','আপনি '+n+' পড়েছেন '+hm_(r)+'। এখন সময় যোগ করতে পারবেন।')+(h.add||h.cut?' '+L('By hand so far: +'+hm_(h.add)+', −'+hm_(h.cut)+'.','এ পর্যন্ত হাতে: +'+hm_(h.add)+', −'+hm_(h.cut)+'।'):'')
    :L(hm_(r)+' of 10h studied. '+hm_(left)+' more to unlock. Removing time is always allowed.',"১০ ঘণ্টার মধ্যে "+hm_(r)+" পড়া হয়েছে। আনলকে আরও "+hm_(left)+" লাগবে। সময় কমানো সবসময় চলবে।");
  const add=$('adjAdd');add.disabled=!ok;add.classList.toggle('locked',!ok);add.setAttribute('aria-disabled',String(!ok));
  /* short icon labels: the pill only has room for a symbol */
  add.innerHTML=ok?SV('<path d="M12 5v14M5 12h14"/>'):SV(LOCK);
  add.setAttribute('aria-label',ok?L('Add time','সময় যোগ করুন'):L('Add time (locked)','সময় যোগ (লক করা)'));
  const cut=$('adjCut');cut.innerHTML=SV('<path d="M5 12h14"/>');cut.setAttribute('aria-label',L('Remove time','সময় কমান'));
}
const _info=window.adjInfo;
window.adjInfo=function(){const r=_info.apply(this,arguments);try{paintLock()}catch(e){}return r};
const _amt=showAmount;
showAmount=function(){_amt.apply(this,arguments);try{paintLock()}catch(e){}};
})();
