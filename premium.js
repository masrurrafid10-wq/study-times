/* Premium upgrade: task editor, Routine system, Live students, subject gate, Home-first nav, light/dark mode.
   Loads last. Uses the app's own state (S, save, go, dayDraw...) so all old data keeps working. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const BN=(window.RD_LOC||'').startsWith('bn'),L=(e,b)=>BN?b:e;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const rid=()=>Math.random().toString(36).slice(2,9);
const SV=p=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const IC={
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',plus:'<path d="M12 5v14M5 12h14"/>',back:'<path d="M15 5l-7 7 7 7"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',
  moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',
  note:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
  spark:'<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>'
};
const btn=(cls,html,label,fn)=>{const b=E('button',cls);b.type='button';b.innerHTML=html;if(label)b.setAttribute('aria-label',label);if(fn)b.onclick=fn;return b};
const toast=m=>{const d=E('div','toast',m);d.setAttribute('role','status');document.body.append(d);requestAnimationFrame(()=>d.classList.add('show'));setTimeout(()=>{d.classList.remove('show');setTimeout(()=>d.remove(),700)},2200)};
const area=t=>{const g=()=>{t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,Math.round(innerHeight*.42))+'px'};t.addEventListener('input',g);return g};

/* ---------- generic bottom sheet ---------- */
function mkSheet(id){
  const w=E('div','sheetwrap psheet');w.id=id;w.hidden=true;
  w.innerHTML='<div class="backdrop"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab" aria-hidden="true"></div><div class="line"><h2 style="font-size:1.25rem"></h2><button type="button" class="sx" style="min-height:40px">'+L('Close','বন্ধ')+'</button></div><form class="pform" autocomplete="off"></form></div>';
  document.body.append(w);
  const close=()=>showSheet(w,false);
  w.querySelector('.backdrop').onclick=w.querySelector('.sx').onclick=close;
  w.setTitle=t=>w.querySelector('h2').textContent=t;w.form=w.querySelector('form');w.close=close;
  return w;
}

/* =====================================================================
   1. PLAN: tasks with description, notes, edit / update / delete
   ===================================================================== */
const TK=mkSheet('tkSheet');
TK.form.innerHTML='<label>'+L('Task name','টাস্কের নাম')+'<input name="t" maxlength="120" required></label>'+
 '<label>'+L('Description (write as much as you need)','বিস্তারিত বিবরণ (যত খুশি লিখুন)')+'<textarea name="d" rows="6" maxlength="20000"></textarea></label>'+
 '<label>'+L('Notes & extra info','নোট ও অতিরিক্ত তথ্য')+'<textarea name="n" rows="3" maxlength="5000"></textarea></label>'+
 '<label>'+L('Plan','প্ল্যান')+'<select name="p"><option value="d">'+L('Daily','দৈনিক')+'</option><option value="w">'+L('Weekly','সাপ্তাহিক')+'</option><option value="m">'+L('Monthly','মাসিক')+'</option></select></label>'+
 '<small class="mut tcount"></small><div class="two"><button class="main">'+L('Save','সংরক্ষণ')+'</button><button type="button" class="dng tdel">'+L('Delete','মুছুন')+'</button></div>';
const tf=TK.form.elements,growD=area(tf.d),growN=area(tf.n);let editT=null;
tf.d.addEventListener('input',()=>{TK.form.querySelector('.tcount').textContent=tf.d.value.length.toLocaleString()+' / 20,000'});
function openTask(t){
  editT=t||null;TK.setTitle(t?L('Edit task','টাস্ক সম্পাদনা'):L('New task','নতুন টাস্ক'));
  tf.t.value=t?t.text:'';tf.d.value=t?t.desc||'':'';tf.n.value=t?t.note||'':'';tf.p.value=t?t.p:plan;
  TK.form.querySelector('.tdel').hidden=!t;TK.form.querySelector('.tcount').textContent=tf.d.value.length.toLocaleString()+' / 20,000';
  showSheet(TK,true);setTimeout(()=>{growD();growN();if(!t)tf.t.focus()},60);
}
TK.form.onsubmit=e=>{
  e.preventDefault();const v=tf.t.value.trim();if(!v)return;
  const data={text:v,desc:tf.d.value.trim(),note:tf.n.value.trim(),p:tf.p.value};
  if(editT)Object.assign(editT,data);else{newPeriods();S.todos.push(Object.assign({done:false,at:Date.now()},data))}
  plan=data.p;save();TK.close();dayDraw();toast(L('Saved','সংরক্ষিত'));
};
TK.form.querySelector('.tdel').onclick=()=>{const t=editT;TK.close();if(t)undoable(L('Task deleted','টাস্ক মুছেছে'),['todos'],()=>{S.todos=S.todos.filter(z=>z!==t);save();dayDraw()})};
$('openTodo').onclick=()=>openTask(null);

function taskRow(t,i){
  const r=E('div','task tk2'+(t.done?' done':''));r.style.animationDelay=Math.min(i,8)*40+'ms';
  const tk=btn('tick',IC_CHECK,(t.done?'Undo ':'Finish ')+t.text,()=>{t.done=!t.done;save();dayDraw();if(t.done&&S.todos.filter(x=>x.p===t.p).every(x=>x.done))party()});
  const tb=btn('tb','','',()=>openTask(t));tb.append(E('b',null,t.text));
  if(t.desc)tb.append(E('small','tprev',t.desc.length>120?t.desc.slice(0,120)+'…':t.desc));
  if(t.note){const n=E('span','tnote');n.innerHTML=SV(IC.note)+'';n.append(L('Note','নোট'));tb.append(n)}
  const x=btn('x','✕','Delete '+t.text,()=>undoable(L('Task deleted','টাস্ক মুছেছে'),['todos'],()=>{S.todos=S.todos.filter(z=>z!==t);save();dayDraw()}));
  r.append(tk,tb,btn('x ed',SV(IC.edit),'Edit '+t.text,()=>openTask(t)),x);return r;
}
const IC_CHECK=ICON.check;
const _dd=dayDraw;
dayDraw=function(){_dd.apply(this,arguments);const list=S.todos.filter(t=>t.p===plan).sort((a,b)=>a.done-b.done);if(list.length)$('todos').replaceChildren(...list.map(taskRow))};

/* =====================================================================
   2. ROUTINE system (separate from Plan)
   ===================================================================== */
const RS=()=>S.routines=Array.isArray(S.routines)?S.routines:[];
const RD=()=>S.rdone=S.rdone&&typeof S.rdone==='object'?S.rdone:{};
const KIND={daily:L('Daily','দৈনিক'),weekly:L('Weekly','সাপ্তাহিক'),days:L('Day-wise checklist','দিনভিত্তিক চেকলিস্ট')};
const WD=BN?['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র']:['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
const dkey=(r,g)=>r.kind==='days'?r.id:r.id+'@'+(r.kind==='weekly'?iso(g-weekBack()):iso());
const isDone=(r,it)=>!!(RD()[dkey(r,it.g)]||{})[it.id];
function setDone(r,it,on){const k=dkey(r,it.g),m=RD()[k]||(RD()[k]={});if(on)m[it.id]=1;else delete m[it.id];if(!Object.keys(m).length)delete RD()[k];save()}
const prog=r=>{const n=r.items.length,d=r.items.filter(i=>isDone(r,i)).length;return{n,d,p:n?Math.round(d/n*100):0}};
const sortItems=a=>[...a].sort((x,y)=>(x.g||0)-(y.g||0)||(x.from||'99').localeCompare(y.from||'99'));
let openId=null,wd=weekBack();
const getR=()=>RS().find(r=>r.id===openId);
const clone=r=>({id:rid(),name:r.name,kind:r.kind,items:r.items.map(i=>Object.assign({},i,{id:rid()}))});

/* presets: a sample like the JU checklist, plus two quick starters */
const JU={bn:['কবিতা','কবি-লেখক পরিচিতি ও উপাধি','ছোটগল্প','উপন্যাস','নাটক','প্রবন্ধ, উক্তি ও বক্তৃতা','গান ও সংগীত','পত্রিকা ও সম্পাদক','বানান','ধ্বনি-বর্ণ ও উচ্চারণ','ব্যাকরণ: সন্ধি','ব্যাকরণ: সমাস','ব্যাকরণ: উপসর্গ','ব্যাকরণ: প্রত্যয়','ব্যাকরণ: পদ প্রকরণ'],
 en:['Poem comprehension','Poem comprehension (set solve)','Reading comprehension (1)','Reading comprehension (2)','Reading comprehension (set solve)','Analogy','Analogy (set solve)','Error detection (1)','Error detection (topic-wise)','Correct sentence','Grammar rules (Parts of speech, Article)','Grammar rules (Tense, Voice)','Grammar rules (Preposition)','Grammar rules (Narration, Right form of verb)','Grammar rules (Subject-verb agreement)'],
 mc:['সংখ্যাধারা','হারানো সংখ্যা','লজিক্যাল রিজনিং','লজিক্যাল রিজনিং','Code','সাদৃশ্য','ধাঁধা','সংখ্যাধারা','Blood relation','Blood relation ও ranking','বয়সের অঙ্ক','অনুপাত','লজিক্যাল রিজনিং','সংখ্যাধারা','Code']};
const PRESETS=[
 {t:L('Admission checklist (sample, 15 days)','ভর্তি চেকলিস্ট (নমুনা, ১৫ দিন)'),d:L('Day-wise: Bangla, English, Mental skill','দিনভিত্তিক: বাংলা, English, মানসিক দক্ষতা'),mk:()=>({name:L('Admission checklist','ভর্তি চেকলিস্ট'),kind:'days',items:JU.bn.flatMap((b,i)=>[['বাংলা',b],['English',JU.en[i]],['মানসিক দক্ষতা',JU.mc[i]]].map(([s,tp])=>({id:rid(),g:i+1,sub:s,topic:tp,from:'',to:'',note:''})))})},
 {t:L('Daily study day','দৈনিক পড়ার রুটিন'),d:L('Five focused blocks','পাঁচটি মনোযোগী ব্লক'),mk:()=>({name:L('My daily routine','আমার দৈনিক রুটিন'),kind:'daily',items:[['06:00','08:00','Bangla 1st Paper'],['08:30','10:30','English 1st Paper'],['11:00','12:00','GK'],['16:00','17:30','Written'],['20:00','21:00','Vocabulary']].map(([f,t,s])=>({id:rid(),g:0,sub:s,topic:'',from:f,to:t,note:''}))})},
 {t:L('Weekly study plan','সাপ্তাহিক পড়ার রুটিন'),d:L('Saturday to Thursday, Friday revision','শনি–বৃহ নিয়মিত, শুক্র রিভিশন'),mk:()=>({name:L('My weekly routine','আমার সাপ্তাহিক রুটিন'),kind:'weekly',items:[0,1,2,3,4,5].flatMap(g=>[['08:00','10:00',['Bangla 1st Paper','Bangla 2nd Paper','English 1st Paper','English 2nd Paper','Composition','GK'][g]],['17:00','18:30','Vocabulary']].map(([f,t,s])=>({id:rid(),g,sub:s,topic:'',from:f,to:t,note:''}))).concat([{id:rid(),g:6,sub:'Others',topic:L('Weekly revision','সাপ্তাহিক রিভিশন'),from:'09:00',to:'12:00',note:''}])})}
];

/* routine create / template sheets */
const RN=mkSheet('rnSheet');let editR=null;
RN.form.innerHTML='<label>'+L('Routine name','রুটিনের নাম')+'<input name="n" maxlength="60" required></label><label>'+L('Type','ধরন')+'<select name="k"><option value="daily">'+KIND.daily+'</option><option value="weekly">'+KIND.weekly+'</option><option value="days">'+KIND.days+'</option></select></label><button class="main">'+L('Save','সংরক্ষণ')+'</button>';
function askRoutine(r){editR=r||null;RN.setTitle(r?L('Rename routine','রুটিনের নাম বদলান'):L('New routine','নতুন রুটিন'));const f=RN.form.elements;f.n.value=r?r.name:'';f.k.value=r?r.kind:'daily';f.k.disabled=!!r;showSheet(RN,true);setTimeout(()=>f.n.focus(),60)}
RN.form.onsubmit=e=>{e.preventDefault();const f=RN.form.elements,n=f.n.value.trim();if(!n)return;
  if(editR)editR.name=n;else{const r={id:rid(),name:n,kind:f.k.value,items:[]};RS().push(r);openId=r.id;wd=weekBack()}
  save();RN.close();rtDraw()};
const TP=mkSheet('tpSheet');TP.setTitle(L('Start from a template','টেমপ্লেট থেকে শুরু'));
function fillTemplates(){TP.form.replaceChildren();
  PRESETS.forEach(p=>{const b=E('button','tplbtn');b.type='button';b.append(E('b',null,p.t),E('small',null,p.d));b.onclick=()=>{const r=Object.assign({id:rid()},p.mk());RS().push(r);openId=r.id;save();TP.close();rtDraw();toast(L('Routine added','রুটিন যোগ হয়েছে'))};TP.form.append(b)});
  const done=RS();if(done.length){TP.form.append(E('h3',null,L('Your saved routines — use again','আপনার সংরক্ষিত রুটিন — আবার ব্যবহার')));
    done.forEach(r=>{const b=E('button','tplbtn');b.type='button';b.append(E('b',null,r.name),E('small',null,KIND[r.kind]+' · '+r.items.length+' '+L('items','আইটেম')));b.onclick=()=>reuse(r);TP.form.append(b)})}}
function reuse(r){const c=clone(r);c.name=r.name+' ('+L('copy','কপি')+')';RS().push(c);save();TP.close();openId=c.id;rtDraw();toast(L('Copied with fresh progress','নতুন করে কপি হয়েছে'))}

/* item sheet */
const IT=mkSheet('itSheet');let editI=null;
IT.form.innerHTML='<label class="gwrap"><span class="glab"></span><select name="gs"></select><input name="gn" type="number" min="1" max="366" inputmode="numeric"></label>'+
 '<label>'+L('Subject','বিষয়')+'<input name="s" list="rtSubs" maxlength="40" required></label><datalist id="rtSubs"></datalist>'+
 '<label>'+L('Topic','টপিক')+'<input name="t" maxlength="120"></label>'+
 '<div class="two"><label>'+L('From','শুরু')+'<input name="f" type="time"></label><label>'+L('To','শেষ')+'<input name="e" type="time"></label></div>'+
 '<label>'+L('Notes','নোট')+'<textarea name="o" rows="3" maxlength="2000"></textarea></label>'+
 '<div class="two"><button class="main">'+L('Save','সংরক্ষণ')+'</button><button type="button" class="dng idel">'+L('Delete','মুছুন')+'</button></div>';
IT.form.elements.gs.innerHTML=WD.map((w,i)=>'<option value="'+i+'">'+w+'</option>').join('');
const growO=area(IT.form.elements.o);
function openItem(it){
  const r=getR();if(!r)return;editI=it||null;IT.setTitle(it?L('Edit item','আইটেম সম্পাদনা'):L('Add to routine','রুটিনে যোগ করুন'));
  const f=IT.form.elements,gw=IT.form.querySelector('.gwrap');
  gw.hidden=r.kind==='daily';f.gs.hidden=r.kind!=='weekly';f.gn.hidden=r.kind!=='days';
  gw.querySelector('.glab').textContent=r.kind==='weekly'?L('Day','বার'):L('Day number','দিন নম্বর');
  f.gs.value=it&&r.kind==='weekly'?it.g:wd;f.gn.value=it&&r.kind==='days'?it.g:(Math.max(0,...r.items.map(i=>i.g))||1);
  f.s.value=it?it.sub:'';f.t.value=it?it.topic:'';f.f.value=it?it.from:'';f.e.value=it?it.to:'';f.o.value=it?it.note:'';
  $('rtSubs').replaceChildren(...S.subs.map(s=>{const o=E('option');o.value=s;return o}));
  IT.form.querySelector('.idel').hidden=!it;showSheet(IT,true);setTimeout(growO,60);
}
IT.form.onsubmit=e=>{e.preventDefault();const r=getR(),f=IT.form.elements;if(!r)return;const s=f.s.value.trim();if(!s)return;
  const g=r.kind==='weekly'?+f.gs.value:r.kind==='days'?Math.max(1,+f.gn.value||1):0;
  const d={g,sub:s,topic:f.t.value.trim(),from:f.f.value,to:f.e.value,note:f.o.value.trim()};
  if(editI)Object.assign(editI,d);else r.items.push(Object.assign({id:rid()},d));
  if(r.kind==='weekly')wd=g;save();IT.close();rtDraw()};
IT.form.querySelector('.idel').onclick=()=>{const r=getR(),it=editI;IT.close();if(r&&it)undoable(L('Item deleted','আইটেম মুছেছে'),['routines','rdone'],()=>{r.items=r.items.filter(z=>z!==it);save();rtDraw()})};

/* routine screen */
const timeTxt=it=>it.from?(it.to?it.from+' – '+it.to:it.from):'';
function itemRow(r,it,i){
  const on=isDone(r,it),row=E('div','task tk2'+(on?' done':''));row.style.animationDelay=Math.min(i,8)*35+'ms';
  const tk=btn('tick',IC_CHECK,'Toggle '+it.sub,()=>{setDone(r,it,!isDone(r,it));rtDraw()});
  const tb=btn('tb','','',()=>openItem(it)),top=E('div','rtop2');
  const dot=E('i','sdot');dot.style.background=S.subs.includes(it.sub)?colorOf(it.sub):'var(--violet)';
  top.append(dot,E('b',null,it.sub));if(timeTxt(it))top.append(E('span','rtime',timeTxt(it)));tb.append(top);
  if(it.topic)tb.append(E('span','rtopic',it.topic));
  if(it.note)tb.append(E('small','tprev',it.note.length>110?it.note.slice(0,110)+'…':it.note));
  row.append(tk,tb,btn('x ed',SV(IC.edit),'Edit',()=>openItem(it)),btn('x','✕','Delete',()=>undoable(L('Item deleted','আইটেম মুছেছে'),['routines','rdone'],()=>{r.items=r.items.filter(z=>z!==it);save();rtDraw()})));
  return row;
}
function rtDraw(){
  const body=$('rtBody');if(!body)return;const r=getR();if(openId&&!r)openId=null;
  if(!r){
    $('rtSub').textContent=L('Your own daily and weekly study routines.','আপনার নিজের দৈনিক ও সাপ্তাহিক পড়ার রুটিন।');
    const bar=E('div','two');bar.append(btn('main',SV(IC.plus)+L('New routine','নতুন রুটিন'),'',()=>askRoutine()),btn('',SV(IC.spark)+L('Templates','টেমপ্লেট'),'',()=>{fillTemplates();showSheet(TP,true)}));
    const list=E('div','rlist');
    if(!RS().length)list.append(emptyState('cal',L('No routine yet','এখনও কোনো রুটিন নেই'),L('Create one, or start from a template.','নতুন বানান, অথবা টেমপ্লেট থেকে শুরু করুন।')));
    RS().forEach((x,i)=>{const p=prog(x),c=E('article','card rcard');c.style.animationDelay=i*50+'ms';
      const h=E('div','line');h.append(E('b','rname',x.name),E('span','badge',KIND[x.kind]));
      const tr=E('div','track'),fl=E('i');fl.style.width=p.p+'%';tr.append(fl);
      const a=E('div','ract');a.append(btn('main',L('Open','খুলুন'),'',()=>{openId=x.id;wd=weekBack();rtDraw();scrollTo(0,0)}),btn('',SV(IC.copy)+L('Use again','আবার ব্যবহার'),'',()=>reuse(x)),
        btn('dng',SV(IC.trash),'Delete routine',()=>undoable(L('Routine deleted','রুটিন মুছেছে'),['routines','rdone'],()=>{S.routines=S.routines.filter(z=>z!==x);save();rtDraw()})));
      c.append(h,E('small','mut',x.items.length+' '+L('items','আইটেম')+' · '+p.p+'% '+L('done','সম্পন্ন')),tr,a);list.append(c)});
    body.replaceChildren(bar,list);return;
  }
  $('rtSub').textContent=KIND[r.kind];
  const p=prog(r),head=E('div','card rhead'),top=E('div','line');
  top.append(btn('back',SV(IC.back)+L('All','সব'),'Back to all routines',()=>{openId=null;rtDraw()}),btn('x ed',SV(IC.edit),'Rename routine',()=>askRoutine(r)));
  const tr=E('div','track'),fl=E('i');fl.style.width=p.p+'%';tr.append(fl);
  head.append(top,E('h2','rname',r.name),E('small','mut',p.d+' / '+p.n+' '+L('done','সম্পন্ন')+' · '+p.p+'%'),tr);
  const parts=[head];
  let items=sortItems(r.items);
  if(r.kind==='weekly'){
    const ch=E('div','chips');WD.forEach((w,i)=>{const b=E('button',null,w+(i===weekBack()?' •':''));b.type='button';b.setAttribute('aria-pressed',i===wd);b.onclick=()=>{wd=i;rtDraw()};ch.append(b)});parts.push(ch);
    items=items.filter(i=>i.g===wd);
  }
  const list=E('div','rlist');
  if(!items.length)list.append(emptyState('check',L('Nothing here yet','এখানে কিছু নেই'),L('Add a subject and topic below.','নিচে বিষয় ও টপিক যোগ করুন।')));
  else if(r.kind==='days'){let last=null;items.forEach((it,i)=>{if(it.g!==last){last=it.g;list.append(E('h3','dayh',L('Day ','দিন ')+it.g))}list.append(itemRow(r,it,i))})}
  else items.forEach((it,i)=>list.append(itemRow(r,it,i)));
  parts.push(list,btn('main addit',SV(IC.plus)+L('Add item','আইটেম যোগ করুন'),'',()=>openItem(null)));
  const ft=E('div','two');
  ft.append(btn('',L('Reset progress','অগ্রগতি রিসেট'),'',()=>undoable(L('Progress reset','রিসেট হয়েছে'),['rdone'],()=>{r.items.forEach(it=>{delete RD()[dkey(r,it.g)]});save();rtDraw()})),btn('',SV(IC.copy)+L('Use again','আবার ব্যবহার'),'',()=>reuse(r)));
  parts.push(ft);body.replaceChildren(...parts);
}

/* =====================================================================
   3. NAV: Home first, direct dashboard, smooth pill
   ===================================================================== */
const NAV=['home','daily','routine','report','friends','studying'];
const pillTo=tab=>{const i=NAV.indexOf(tab);$('pill').style.transform='translateX('+Math.max(i,0)*100+'%)';$('pill').style.opacity=i<0?'0':''};
const _go=go;
go=function(id){
  _go.apply(this,arguments);
  const tab=window.__tab||'home';pillTo(tab);
  if(tab!=='studying')stStop();
  if(id==='routine')rtDraw();
  if(id==='studying')stStart();
};
/* Home always lands on the main dashboard, even while a timer is running */
const homeBtn=document.querySelector('nav [data-go="home"]');
homeBtn.onclick=()=>{
  if(!cur()){go('home');return}
  document.querySelectorAll('main>section').forEach(s=>{const on=s.id==='home';s.hidden=!on;s.classList.remove('enter');if(on){void s.offsetWidth;s.classList.add('enter')}});
  window.__tab='home';document.querySelectorAll('nav [data-go]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.go==='home'));pillTo('home');stStop();draw();scrollTo(0,0);
};

/* =====================================================================
   4. "+ / − Time" appears only after MORE than 10 hours today
   ===================================================================== */
const OVER=36000; /* seconds: strictly more than 10h */
function gateTime(){const b=$('openAdj');if(!b)return;const on=totalSecs()>OVER;if(b.hidden===!on)return;b.hidden=!on;if(!on&&!$('adj').hidden)$('adjClose').click()}
gateTime();setInterval(()=>{if(!document.hidden)gateTime()},2000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)gateTime()});

/* =====================================================================
   5. LIVE: everyone studying right now (real time)
   ===================================================================== */
let unsub=null,rows=[],stTm=0,stErr='';
const acct=()=>window.rdAcct;
function stSubscribe(){
  const a=acct();if(unsub||!a||!a.user||!a.ready)return;const {F,db}=a;
  try{unsub=F.onSnapshot(F.query(F.collection(db,'board'),F.where('live','==',true),F.where('day','==',iso())),s=>{
    stErr='';rows=s.docs.map(d=>{const x=d.data(),at=x.at&&x.at.toMillis?x.at.toMillis():Date.now();return{id:d.id,name:a.clean(x.name)||'Student',photo:typeof x.photo==='string'?x.photo:'',td:Math.min(1440,+x.td||0),at}});stPaint()},
    e=>{stErr=e&&e.code==='permission-denied'?'rules':'net';unsub=null;stPaint()})}catch(e){stErr='net'}
}
function stStart(){stStop();stPaint();stSubscribe();stTm=setInterval(()=>{stSubscribe();stPaint()},10000)}
function stStop(){clearInterval(stTm);stTm=0;if(unsub){try{unsub()}catch(e){}unsub=null}}
function stPaint(){
  const body=$('stBody');if(!body||$('studying').hidden)return;
  const a=acct(),signed=!!(a&&a.user),now=Date.now(),me=signed?a.user.uid:'';
  const list=rows.filter(r=>r.id!==me&&now-r.at<240000);
  if(cur())list.push({me:1,name:(a&&a.me&&a.me.name)||L('You','আপনি'),photo:a&&a.me&&a.me.photo,td:total()});
  list.sort((x,y)=>y.td-x.td);
  $('stSub').textContent=list.length?list.length+' '+L('studying right now','জন এখন পড়ছে'):L('Only people with a running timer appear here.','যাদের টাইমার চলছে শুধু তারাই এখানে দেখা যায়।');
  const out=[];
  if(!signed){const c=E('div','card');c.append(E('p','mut',L('Sign in with Google to see other students studying live.','অন্যদের লাইভ পড়া দেখতে Google দিয়ে সাইন ইন করুন।')),btn('main',L('Sign in with Google','Google দিয়ে সাইন ইন'),'',()=>window.rdSignIn&&window.rdSignIn()));out.push(c)}
  else if(stErr)out.push(E('p','mut',stErr==='rules'?L('Publish the new firestore.rules to enable this list.','এই তালিকার জন্য নতুন firestore.rules Publish করুন।'):L('Could not load. Check your internet.','লোড হয়নি। ইন্টারনেট দেখুন।')));
  if(!list.length&&!out.length)out.push(emptyState('check',L('No one is studying right now','এখন কেউ পড়ছে না'),L('Start your timer and you will show up here.','টাইমার চালু করলে আপনিও এখানে দেখা যাবেন।')));
  list.forEach((r,i)=>{
    const c=E('article','pcard'+(r.me?' me':''));c.style.setProperty('--i',i);
    const av=E('span','pav'),im=E('span');if(a&&a.avatar)a.avatar(im,r.photo,r.name);else im.textContent=(r.name||'?')[0];av.append(im);
    const w=E('div','pwho');w.append(E('b',null,r.name+(r.me?' ('+L('You','আপনি')+')':'')),E('small',null,L('Daily study','আজকের পড়া')+': '+hm(r.td||0)));
    const live=E('span','plive',L('Live','লাইভ'));
    c.append(E('span','prank',String(i+1)),av,w,live);out.push(c);
  });
  body.replaceChildren(...out);
}

/* =====================================================================
   6. Light / Dark mode
   ===================================================================== */
const mb=$('modeBtn');
const paintMode=()=>{const l=document.documentElement.dataset.mode==='light';mb.innerHTML=SV(l?IC.moon:IC.sun);mb.setAttribute('aria-label',l?'Switch to dark mode':'Switch to light mode')};
mb.onclick=()=>{const l=document.documentElement.dataset.mode==='light'?'dark':'light';document.documentElement.dataset.mode=l;try{localStorage.setItem('rd_mode',l)}catch(e){}paintMode()};
paintMode();

/* start state */
pillTo(window.__tab||'home');rtDraw();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('studying').hidden)stStart()});
})();
