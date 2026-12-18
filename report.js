/* Report = Smart Study Dashboard & Analytics Center.
   Reads the app's own data (S.hist, S.log, S.ses, S.todos, S.exams, S.routines) and the live community board.
   Overrides drawReport() only. Nothing outside #report is changed. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const root=$('rpRoot');if(!root)return;
const BN=(window.RD_LOC||'').startsWith('bn'),LOC=window.RD_LOC||'en',L=(e,b)=>BN?b:e;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const sum=a=>a.reduce((x,y)=>x+y,0),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dn=k=>{const [y,m,d]=k.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const dOf=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const fmt=(k,o)=>dOf(k).toLocaleDateString(LOC,o||{weekday:'short',day:'numeric',month:'short'});
let memo={},memoAt=0;
const dmin=i=>{const n=Date.now();if(n-memoAt>800){memo={};memoAt=n}return i in memo?memo[i]:(memo[i]=dayTotal(iso(-i))||0)};
const series=n=>Array.from({length:n},(_,j)=>dmin(n-1-j));
const goal=()=>S.goal||120;
const r0=()=>(new Date().getDay()+1)%7;                       /* 0 = Saturday, weeks start on Saturday */
const wkDays=()=>Array.from({length:r0()+1},(_,i)=>iso(-i));
const myWeek=()=>sum(wkDays().map(k=>dayTotal(k)||0));
const IC={
  flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  trophy:'<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 2.8M16 6h4v2a3 3 0 0 1-4 2.8M12 14v4M8 20h8"/>',
  crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  seed:'<path d="M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  book:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.900c.7.600 1 1.300 1 2.100h5c0-.8.3-1.500 1-2.100A6 6 0 0 0 12 3z"/>',
  warn:'<path d="M12 4l9 16H3zM12 10v4M12 17h.01"/>',
  up:'<path d="M4 16l6-6 4 4 6-7M15 7h5v5"/>',
  pie:'<path d="M12 3v9h9a9 9 0 1 1-9-9z"/>',
  check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>'
};
const SV=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const ico=(cls,p)=>{const s=E('span',cls);s.innerHTML=SV(p);return s};
const x=(cls,txt,fn,label)=>{const b=E('button','rp-x '+(cls||''),txt);b.type='button';if(label)b.setAttribute('aria-label',label);if(fn)b.onclick=fn;return b};
const acct=()=>window.rdAcct;
const st={tab:'ov',range:7,sub:'t',proj:0,cm:'all',badge:'',heat:'',sc:0};

/* ---------- skeleton ---------- */
const NAV=[['ov','Overview','ওভারভিউ'],['tr','Trends','ট্রেন্ড'],['sb','Subjects','বিষয়'],['cal','Calendar','ক্যালেন্ডার'],['pg','Progress','অগ্রগতি'],['pl','Plan','পরিকল্পনা'],['in','Insights','পরামর্শ'],['cm','Community','কমিউনিটি']];
const hd=(t,s)=>`<div class="rp-hd"><h2>${t}</h2><small>${s||''}</small></div>`;
const seg=(id,opts)=>`<div class="rp-seg" id="${id}" role="group">${opts.map(([k,l],i)=>`<button type="button" class="rp-x" data-k="${k}" aria-pressed="${i===0}">${l}</button>`).join('')}</div>`;
root.innerHTML=`
<div class="rp-tabs" id="rpTabs" role="tablist" aria-label="${L('Report','রিপোর্ট')}">${NAV.map(([id,e,b])=>`<button type="button" class="rp-x" role="tab" data-tab="${id}" aria-selected="false">${L(e,b)}</button>`).join('')}</div>

<div class="rp-blk" id="rpOv" data-tab="ov" role="tabpanel">
  <div class="card rp-hero">
    <div class="rp-hl"><span class="rp-lab">${L('Total study hours','মোট পড়ার সময়')}</span><b class="rp-big" id="rpTotal"></b><span class="rp-sub" id="rpTotalSub"></span></div>
    <button type="button" class="rp-x rp-ringbtn" id="rpScoreBtn" aria-expanded="false" aria-controls="rpScoreInfo" aria-label="${L('Productivity score details','প্রোডাক্টিভিটি স্কোরের বিস্তারিত')}">
      <svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="rpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4de1e8"/><stop offset=".55" stop-color="#6f8dff"/><stop offset="1" stop-color="#a46bff"/></linearGradient></defs><circle class="t" cx="50" cy="50" r="42"/><circle class="p" id="rpRing" cx="50" cy="50" r="42" pathLength="100"/></svg>
      <span class="rp-rv"><b id="rpScore"></b><small id="rpScoreLbl"></small></span>
    </button>
  </div>
  <div class="card rp-score" id="rpScoreInfo" hidden>
    <div class="rp-top"><h3>${L('Productivity score','প্রোডাক্টিভিটি স্কোর')}</h3><span class="rp-sub">${L('Last 7 days','গত ৭ দিন')}</span></div>
    <div class="rp-brk" id="rpBrk"></div>
  </div>
  <div class="rp-kpis">
    <div class="rp-k"><span>${L('Daily average','দৈনিক গড়')}</span><b id="rpAvg"></b><small id="rpAvgS"></small></div>
    <div class="rp-k"><span>${L('Best day','সেরা দিন')}</span><b id="rpBest"></b><small id="rpBestS"></small></div>
    <div class="rp-k"><span>${L('This week','এই সপ্তাহ')}</span><b id="rpWk"></b><small id="rpWkS"></small></div>
  </div>
  <div class="card rp-tgt">
    <div class="rp-top"><h3>${L('Daily target','আজকের টার্গেট')}</h3><span class="rp-pct" id="rpTgtPct"></span></div>
    <div class="track"><i id="rpTgtBar"></i></div>
    <p class="rp-note" id="rpTgtTxt"></p>
  </div>
</div>

<div class="rp-blk" id="rpTr" data-tab="tr" role="tabpanel">
  ${hd(L('Weekly study graph','সাপ্তাহিক গ্রাফ'),L('Tap a bar for details','বারে ট্যাপ করুন'))}
  <div class="card">
    <div class="rp-top">${seg('rpRange',[['7',L('7 days','৭ দিন')],['30',L('30 days','৩০ দিন')]])}</div>
    <div class="rp-chips" id="rpChips"></div>
    <div class="rp-plot" id="rpPlot"></div>
    <div class="rp-lbls" id="rpLbls"></div>
    <p class="rp-note" id="rpBarInfo"></p>
  </div>
</div>

<div class="rp-blk" id="rpSb" data-tab="sb" role="tabpanel">
  ${hd(L('Subject-wise progress','বিষয়ভিত্তিক অগ্রগতি'),L('Where your time goes','সময় কোথায় যাচ্ছে'))}
  <div class="card">
    <div class="rp-top">${seg('rpSubSeg',[['t',L('Today','আজ')],['7',L('7 days','৭ দিন')],['30',L('30 days','৩০ দিন')]])}<span class="rp-sub" id="rpSubTot"></span></div>
    <div class="rp-stack" id="rpStack"></div>
    <div class="rp-sl" id="rpSubList"></div>
  </div>
</div>

<div class="rp-blk" id="rpCal" data-tab="cal" role="tabpanel">
  ${hd(L('Monthly calendar','মাসিক ক্যালেন্ডার'),L('Brighter day = more study','উজ্জ্বল দিন = বেশি পড়া'))}
  <div id="rpCalSlot" class="rp-blk"></div>
  <div class="card">
    <div class="rp-top"><h3>${L('Consistency heatmap','কনসিস্টেন্সি হিটম্যাপ')}</h3><span class="rp-sub">${L('Last 16 weeks','গত ১৬ সপ্তাহ')}</span></div>
    <div class="rp-hm"><div class="rp-hdays" aria-hidden="true">${(BN?['শ','র','সো','ম','বু','বৃ','শু']:['S','S','M','T','W','T','F']).map(d=>`<span>${d}</span>`).join('')}</div><div class="rp-hcells" id="rpHeat"></div></div>
    <div class="rp-legend">${L('Less','কম')} <i data-l="0"></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i> ${L('Goal','টার্গেট')}</div>
    <p class="rp-note" id="rpHeatInfo"></p>
  </div>
</div>

<div class="rp-blk" id="rpPg" data-tab="pg" role="tabpanel">
  ${hd(L('Streak, XP & achievements','স্ট্রিক, XP ও অর্জন'),'')}
  <div class="card">
    <div class="rp-streak"><div class="rp-flame">${SV(IC.flame)}</div><div><div class="rp-sn"><span id="rpStreak"></span><small>${L('day streak','দিনের স্ট্রিক')}</small></div><span class="rp-sub" id="rpStreakS"></span></div></div>
    <div class="rp-wk" id="rpWeekDots"></div>
  </div>
  <div class="card">
    <div class="rp-lv"><div class="rp-lvb"><small>${L('LEVEL','লেভেল')}</small><b id="rpLv"></b></div><div><div class="rp-top"><h3 id="rpLvName"></h3><span class="rp-sub" id="rpXp"></span></div><div class="track" style="margin-top:8px"><i id="rpXpBar"></i></div></div></div>
    <p class="rp-note" id="rpXpTxt"></p>
  </div>
  <div class="card">
    <div class="rp-top"><h3>${L('Achievement badges','অর্জনের ব্যাজ')}</h3><span class="rp-sub" id="rpBdCount"></span></div>
    <div class="rp-bds" id="rpBds"></div>
    <p class="rp-note" id="rpBdInfo"></p>
  </div>
</div>

<div class="rp-blk" id="rpPl" data-tab="pl" role="tabpanel">
  ${hd(L('Coming up','সামনে যা আছে'),'')}
  <div class="card"><div class="rp-top"><h3>${L('Upcoming revision','আসন্ন রিভিশন')}</h3><span class="rp-sub">${L('Exams and subjects to revise','পরীক্ষা ও রিভিশনের বিষয়')}</span></div><div class="rp-rows" id="rpRev"></div></div>
  <div class="card"><div class="rp-top"><h3>${L('Pending tasks','বাকি টাস্ক')}</h3><span class="rp-sub" id="rpTaskN"></span></div><div class="rp-rows" id="rpTasks"></div></div>
</div>

<div class="rp-blk" id="rpIn" data-tab="in" role="tabpanel">
  ${hd(L('AI study suggestions','AI স্টাডি পরামর্শ'),L('Built from your own data','আপনার নিজের ডেটা থেকে'))}
  <div class="rp-rows" id="rpTips"></div>
  <div class="card rp-proj">
    <div class="rp-top"><h3>${L('Future study projection','ভবিষ্যৎ পড়ার প্রজেকশন')}</h3>${seg('rpSc',[['0',L('As is','এভাবেই')],['30','+30m'],['60','+1h']])}</div>
    <div id="rpProj"></div>
    <div class="rp-tiles" id="rpProjT"></div>
    <p class="rp-sub" id="rpProjN"></p>
  </div>
</div>

<div class="rp-blk" id="rpCm" data-tab="cm" role="tabpanel">
  ${hd(L('Community','কমিউনিটি'),L('Live from the study board','লাইভ স্টাডি বোর্ড'))}
  <div class="card">
    <div class="rp-top"><div class="rp-live off" id="rpLive"><i></i><span id="rpLiveTx"></span></div></div>
    <div class="rp-tiles" id="rpCmT"></div>
    <div class="rp-rows" id="rpLiveList"></div>
  </div>
  <div class="card">
    <div class="rp-top"><h3>${L('Weekly leaderboard','সাপ্তাহিক লিডারবোর্ড')}</h3>${seg('rpCmSeg',[['all',L('Everyone','সবাই')],['fr',L('Friends','বন্ধু')]])}</div>
    <div class="rp-rows" id="rpLb"></div>
    <p class="rp-sub" id="rpLbN">${L('Counted from Saturday. Resets every week.','শনিবার থেকে গণনা। প্রতি সপ্তাহে রিসেট।')}</p>
  </div>
</div>

<div class="rp-blk" id="rpAn">
  ${hd(L('Detailed analytics','বিস্তারিত অ্যানালিটিক্স'),L('Last 30 days','গত ৩০ দিন'))}
  <div class="card">
    <div class="rp-tiles" id="rpAnT"></div>
    <div class="rp-top"><h3>${L('Average by weekday','বারভিত্তিক গড়')}</h3><span class="rp-sub">${L('Last 8 weeks','গত ৮ সপ্তাহ')}</span></div>
    <div class="rp-wd" id="rpWd"></div><div class="rp-wdl" id="rpWdL"></div>
  </div>
</div>`;

const lg=$('rpLegacy');if(lg)$('rpCalSlot').replaceWith(...lg.children);
$('rpAn').removeAttribute('id');const an=root.querySelector('.rp-blk:not([data-tab])');if(an){an.id='rpAn';$('rpTr').append(an)}
if($('monthCard'))$('rpSb').append($('monthCard'));

/* ---------- core numbers ---------- */
function core(){
  const m=Object.assign({},S.hist);m[iso()]=total();
  const keys=Object.keys(m).filter(k=>m[k]>0).sort();
  const tot=sum(keys.map(k=>m[k]));
  let best=0,bestK='';keys.forEach(k=>{if(m[k]>best){best=m[k];bestK=k}});
  let cur=0,i=dmin(0)>0?0:1;while(i<5000&&dmin(i)>0){cur++;i++}
  let bs=0,run=0,prev=-9;keys.forEach(k=>{const n=dn(k);run=n-prev===1?run+1:1;prev=n;bs=Math.max(bs,run)});
  const span=keys.length?Math.max(1,dn(iso())-dn(keys[0])+1):1;
  return{m,keys,tot,best,bestK,cur,bs:Math.max(bs,cur),span,first:keys[0]||''};
}
function score(){
  const w=series(7),p=series(14).slice(0,7),g=goal(),all=S.todos.length,done=S.todos.filter(t=>t.done).length;
  const parts=[
    {k:L('Target hit rate','টার্গেট পূরণের হার'),v:sum(w.map(v=>Math.min(1,v/g)))/7,w:.45},
    {k:L('Consistency','নিয়মিততা'),v:w.filter(v=>v>0).length/7,w:.3},
    {k:L('Task completion','টাস্ক সম্পন্ন'),v:all?done/all:null,w:.15},
    {k:L('Momentum vs last week','আগের সপ্তাহের তুলনায়'),v:sum(p)?Math.min(1,sum(w)/sum(p)):(sum(w)>0?1:0),w:.1}
  ];
  const use=parts.filter(q=>q.v!=null),tw=sum(use.map(q=>q.w));
  return{val:Math.round(sum(use.map(q=>q.v*q.w))/tw*100),parts};
}
const sLabel=v=>v>=80?L('Excellent','অসাধারণ'):v>=60?L('Strong','ভালো'):v>=35?L('Building','গড়ে উঠছে'):L('Just starting','সবে শুরু');

/* ---------- overview ---------- */
function drawOverview(c){
  $('rpTotal').textContent=hm(c.tot);
  $('rpTotalSub').textContent=c.keys.length?L('over '+c.keys.length+' study days','মোট '+c.keys.length+' দিনে'):L('Start a timer to build your total.','টাইমার চালিয়ে শুরু করুন।');
  const sc=score();$('rpScore').textContent=sc.val;$('rpScoreLbl').textContent=sLabel(sc.val);
  $('rpRing').style.strokeDasharray=sc.val+' 100';
  $('rpBrk').replaceChildren(...sc.parts.map(q=>{
    const r=E('div','line'),t=E('div','track'),f=E('i');f.style.width=(q.v==null?0:Math.round(q.v*100))+'%';t.append(f);
    r.append(E('span',null,q.k),t,E('strong',null,q.v==null?'–':Math.round(q.v*100)+'%'));return r}));
  $('rpAvg').textContent=hm(Math.round(c.tot/c.span));$('rpAvgS').textContent=c.first?L('since '+fmt(c.first,{day:'numeric',month:'short'}),fmt(c.first,{day:'numeric',month:'short'})+' থেকে'):'';
  $('rpBest').textContent=hm(c.best);$('rpBestS').textContent=c.bestK?fmt(c.bestK,{day:'numeric',month:'short',year:'2-digit'}):'';
  const wk=myWeek();$('rpWk').textContent=hm(wk);$('rpWkS').textContent=L('from Saturday','শনিবার থেকে');
  const t=total(),g=goal(),p=Math.min(100,Math.round(t/g*100));
  $('rpTgtPct').textContent=p+'%';$('rpTgtBar').style.width=p+'%';
  $('rpTgtTxt').textContent=t>=g?L('Target reached. '+hm(t-g)+' extra today.','টার্গেট পূরণ! আজ '+hm(t-g)+' বেশি পড়েছেন।'):L(hm(t)+' of '+hm(g)+'. '+hm(g-t)+' to go.',hm(t)+' / '+hm(g)+'। আর '+hm(g-t)+' বাকি।');
}
$('rpScoreBtn').onclick=()=>{const o=$('rpScoreInfo').hidden;$('rpScoreInfo').hidden=!o;$('rpScoreBtn').setAttribute('aria-expanded',o)};

/* ---------- weekly graph ---------- */
function drawChart(){
  const n=st.range,v=series(n),prev=series(n*2).slice(0,n),g=goal(),mx=Math.max(g,...v,1),dense=n>7,tot=sum(v),pt=sum(prev);
  const chips=[[L('Total','মোট'),hm(tot)],[L('Daily avg','দৈনিক গড়'),hm(Math.round(tot/n))],[L('Best','সেরা'),hm(Math.max(...v))]];
  const ch=chips.map(([a,b])=>{const e=E('span','rp-chip',a+' ');e.append(E('b',null,b));return e});
  if(pt>0){const d=Math.round((tot-pt)/pt*100),e=E('span','rp-chip '+(d>=0?'up':'dn'),L('vs previous','আগের তুলনায়')+' ');e.append(E('b',null,(d>=0?'+':'')+d+'%'));ch.push(e)}
  $('rpChips').replaceChildren(...ch);
  const bars=E('div','rp-bars'+(dense?' dense':'')),gl=E('div','rp-goal');gl.style.bottom='calc('+(g/mx)+' * (100% - '+(dense?0:16)+'px))';gl.append(E('span',null,hm(g)));
  const lb=$('rpLbls');lb.className='rp-lbls'+(dense?' dense':'');lb.replaceChildren();
  v.forEach((val,j)=>{
    const k=iso(-(n-1-j)),now=j===n-1,c=E('button','rp-x rp-col'+(now?' now':'')+(val>=g&&val>0?' hit':''));c.type='button';c.dataset.k=k;
    c.setAttribute('aria-label',fmt(k)+': '+hm(val));
    const b=E('div','rp-bar');b.style.height='calc('+(val/mx)+' * (100% - '+(dense?0:16)+'px))';b.style.animationDelay=(dense?j*6:j*35)+'ms';
    c.append(E('em',null,val?hm(val).replace(' ',''):''),b);bars.append(c);
    const d=dOf(k),lab=dense?(j%5===(n-1)%5||now?String(d.getDate()):''):d.toLocaleDateString(LOC,{weekday:'short'});
    lb.append(E('span',now?'now':'',lab));
  });
  $('rpPlot').replaceChildren(gl,bars);
  bars.onclick=e=>{const c=e.target.closest('.rp-col');if(!c)return;bars.querySelectorAll('.sel').forEach(z=>z.classList.remove('sel'));c.classList.add('sel');
    const val=dayTotal(c.dataset.k)||0;$('rpBarInfo').textContent=fmt(c.dataset.k)+': '+hm(val)+' ('+Math.round(val/g*100)+'% '+L('of target','টার্গেটের')+')'};
  $('rpBarInfo').textContent=L('Dashed line is your daily target.','ডটেড লাইনটি আপনার দৈনিক টার্গেট।');
}

/* ---------- subjects ---------- */
function subRows(r){
  if(r==='t')return S.subs.map(n=>[n,minsOf(n)]);
  const n=+r;return S.subs.map(s=>[s,sum(Array.from({length:n},(_,i)=>i===0?minsOf(s):Math.floor(((S.log[iso(-i)]||{})[s]||0)/60)))]);
}
function drawSubjects(){
  const rows=subRows(st.sub).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]),tot=sum(rows.map(r=>r[1])),top=rows.length?rows[0][1]:1;
  $('rpSubTot').textContent=tot?hm(tot):'';
  $('rpStack').replaceChildren(...rows.map(([n,v])=>{const i=E('i');i.style.flex=v;i.style.background=colorOf(n);i.title=n+' '+hm(v);return i}));
  $('rpStack').hidden=!rows.length;
  $('rpSubList').replaceChildren(...(rows.length?rows.map(([n,v])=>{
    const r=E('div','rp-sr'),d=E('i','dot'),t=E('div','track'),f=E('i');d.style.background=d.style.color=colorOf(n);f.style.width=v/top*100+'%';f.style.background=colorOf(n);t.append(f);
    r.append(d,E('span','nm',n),E('strong',null,hm(v)),t,E('small',null,Math.round(v/tot*100)+'%'));return r}):[E('p','rp-empty',st.sub==='t'?L('Run a subject timer and today’s split will appear here.','কোনো বিষয়ের টাইমার চালান, আজকের ভাগ এখানে দেখা যাবে।'):L('Your subject time will show here.','বিষয়ভিত্তিক সময় এখানে দেখা যাবে।'))]));
}

/* ---------- heatmap ---------- */
function drawHeat(){
  const g=goal(),rr=r0(),cells=[];
  for(let c=0;c<16;c++)for(let r=0;r<7;r++){
    const ago=(15-c)*7+(rr-r),i=E('i');
    if(ago<0){i.className='gap';cells.push(i);continue}
    const v=dmin(ago),k=iso(-ago);
    i.dataset.l=v<=0?0:v>=g?4:v>=g*.5?3:v>=g*.25?2:1;i.dataset.k=k;if(ago===0)i.classList.add('now');
    i.setAttribute('aria-label',fmt(k)+': '+hm(v));cells.push(i);
  }
  const box=$('rpHeat');box.replaceChildren(...cells);
  box.onclick=e=>{const i=e.target.closest('i[data-k]');if(!i)return;$('rpHeatInfo').textContent=fmt(i.dataset.k,{weekday:'long',day:'numeric',month:'long'})+': '+hm(dayTotal(i.dataset.k)||0)};
  const act=series(112).filter(v=>v>0).length;$('rpHeatInfo').textContent=L(act+' study days in the last 16 weeks.','গত ১৬ সপ্তাহে '+act+' দিন পড়েছেন।');
}

/* ---------- streak, xp, badges ---------- */
function drawProgress(c){
  $('rpStreak').textContent=c.cur;
  $('rpStreakS').textContent=L('Best: '+c.bs+(c.bs===1?' day':' days')+' · Studied '+series(30).filter(v=>v>0).length+' of the last 30 days','সেরা: '+c.bs+' দিন · গত ৩০ দিনে '+series(30).filter(v=>v>0).length+' দিন পড়েছেন');
  const rr=r0(),names=BN?['শ','র','সো','ম','বু','বৃ','শু']:['S','S','M','T','W','T','F'];
  $('rpWeekDots').replaceChildren(...names.map((nm,r)=>{
    const ago=rr-r,s=E('span'),i=E('i');if(ago<0)i.className='fut';else{if(dmin(ago)>0)i.classList.add('on');if(ago===0)i.classList.add('now')}
    s.append(i,E('span',null,nm));return s}));
  const xp=sum(Object.keys(c.m).map(k=>c.m[k])),lv=Math.floor(xp/100)+1,into=xp%100;
  const nm=lv<5?L('Starter','স্টার্টার'):lv<10?L('Focused learner','মনোযোগী শিক্ষার্থী'):lv<20?L('Scholar','স্কলার'):lv<35?L('Master','মাস্টার'):L('Legend','লিজেন্ড');
  $('rpLv').textContent=lv;$('rpLvName').textContent=nm;$('rpXp').textContent=xp+' XP';$('rpXpBar').style.width=into+'%';
  $('rpXpTxt').textContent=L((100-into)+' XP to Level '+(lv+1)+'. 1 XP = 1 minute of study.',(100-into)+' XP পেলে লেভেল '+(lv+1)+'। ১ XP = ১ মিনিট পড়া।');
  const best=c.best,g=goal(),H=c.tot/60;
  const B=[
    ['seed',L('First step','প্রথম ধাপ'),L('Study for any amount of time','যেকোনো সময় পড়ুন'),c.tot,1],
    ['target',L('Goal getter','টার্গেট বিজয়ী'),L('Reach your daily target once','একদিন টার্গেট পূরণ করুন'),best,g],
    ['bolt',L('Deep focus','গভীর মনোযোগ'),L('Study 4 hours in one day','একদিনে ৪ ঘণ্টা পড়ুন'),best,240],
    ['flame',L('3-day streak','৩ দিনের স্ট্রিক'),L('Study 3 days in a row','টানা ৩ দিন পড়ুন'),c.bs,3],
    ['star',L('7-day streak','৭ দিনের স্ট্রিক'),L('Study 7 days in a row','টানা ৭ দিন পড়ুন'),c.bs,7],
    ['crown',L('30-day streak','৩০ দিনের স্ট্রিক'),L('Study 30 days in a row','টানা ৩০ দিন পড়ুন'),c.bs,30],
    ['book',L('10 hours','১০ ঘণ্টা'),L('Reach 10 hours in total','মোট ১০ ঘণ্টা পূরণ করুন'),H,10],
    ['trophy',L('50 hours','৫০ ঘণ্টা'),L('Reach 50 hours in total','মোট ৫০ ঘণ্টা পূরণ করুন'),H,50],
    ['crown',L('100 hours','১০০ ঘণ্টা'),L('Reach 100 hours in total','মোট ১০০ ঘণ্টা পূরণ করুন'),H,100]
  ];
  const on=B.filter(b=>b[3]>=b[4]).length;$('rpBdCount').textContent=on+'/'+B.length;
  const grid=$('rpBds');grid.replaceChildren(...B.map((b,i)=>{
    const ok=b[3]>=b[4],e=x('rp-bd'+(ok?' on':''),null,null,b[1]+(ok?'':' ('+L('locked','লক করা')+')'));e.setAttribute('aria-pressed',st.badge===String(i));
    e.innerHTML=SV(IC[b[0]])+'<span>'+b[1]+'</span>';
    e.onclick=()=>{st.badge=String(i);grid.querySelectorAll('.rp-bd').forEach((z,j)=>z.setAttribute('aria-pressed',j===i));
      const pr=ok?L('Earned','অর্জিত'):Math.floor(Math.min(b[3],b[4]))+' / '+b[4]+(i===1||i===2?' '+L('min','মিনিট'):'');$('rpBdInfo').textContent=b[1]+': '+b[2]+'. '+pr};
    return e}));
  if(!st.badge)$('rpBdInfo').textContent=L('Tap a badge to see what it needs.','ব্যাজে ট্যাপ করে শর্ত দেখুন।');
}

/* ---------- upcoming revision + pending tasks ---------- */
function upcoming(){
  const out=[];
  (S.exams||[]).filter(e=>daysTo(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1).slice(0,3).forEach(e=>{
    const d=daysTo(e.date);out.push({ic:'cal',t:e.name||L('Exam','পরীক্ষা'),s:fmt(e.date),tag:d===0?L('Today','আজ'):d+L(d===1?' day':' days',' দিন'),hot:d<=7})});
  /* revision due: subjects you studied before but not in the last few days */
  const due=[];
  S.subs.forEach(n=>{
    let last=-1;for(let i=0;i<60;i++){const v=i===0?minsOf(n):Math.floor(((S.log[iso(-i)]||{})[n]||0)/60);if(v>0){last=i;break}}
    if(last>=3)due.push([n,last])});
  due.sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(([n,d])=>out.push({ic:'book',t:n,s:L('Revise this subject','এই বিষয়টি রিভিশন দিন'),tag:d+L(' days ago',' দিন আগে'),hot:d>=7}));
  return out.slice(0,6);
}
function drawPlan(){
  const u=upcoming();
  $('rpRev').replaceChildren(...(u.length?u.map(o=>{const r=E('div','rp-it'),t=E('div','tx');t.append(E('b',null,o.t),E('small',null,o.s));r.append(ico('ic',IC[o.ic]),t,E('span','rp-tg'+(o.hot?' hot':''),o.tag));return r}):[E('p','rp-empty',L('Nothing due. Add an exam date, or study a few subjects to see revision reminders.','কিছু বাকি নেই। পরীক্ষার তারিখ যোগ করুন বা কয়েকটি বিষয় পড়লে রিভিশন রিমাইন্ডার আসবে।'))]));
  const open=S.todos.filter(t=>!t.done),per={d:L('Today','আজ'),w:L('Week','সপ্তাহ'),m:L('Month','মাস')};
  $('rpTaskN').textContent=open.length?open.length+L(' open',' টি বাকি'):'';
  $('rpTasks').replaceChildren(...(open.length?open.slice(0,6).map(t=>{
    const r=E('div','rp-it'),tx=E('div','tx'),tk=x('rp-tk','',()=>{t.done=true;save();if(typeof dayDraw==='function'&&visible('daily'))dayDraw();drawReport()},L('Finish ','শেষ করুন ')+t.text);
    tk.innerHTML=SV(IC.check).replace('<svg','<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="opacity:.55"');
    tx.append(E('b',null,t.text),E('small',null,t.desc||''));r.append(tk,tx,E('span','rp-tg',per[t.p]||per.d));return r}):[E('p','rp-empty',S.todos.length?L('All tasks are done. Great job!','সব টাস্ক শেষ। দারুণ!'):L('No tasks yet. Plan your day to see them here.','এখনও টাস্ক নেই। প্ল্যান করলে এখানে দেখা যাবে।'))]));
  if(open.length>6)$('rpTasks').append(E('p','rp-sub','+'+(open.length-6)+L(' more in Plan',' টি আরও Plan-এ')));
}

/* ---------- analytics helpers ---------- */
function weekdayAvg(){
  const s=Array(7).fill(0),n=Array(7).fill(0);
  for(let i=0;i<56;i++){const d=new Date();d.setDate(d.getDate()-i);const r=(d.getDay()+1)%7;s[r]+=dmin(i);n[r]++}
  return s.map((v,i)=>v/(n[i]||1));
}
function sessions(){return (S.ses||[]).filter(e=>!e.off&&!e.by&&e.s>0&&e.k>=iso(-29))}
function peakHour(){
  const ss=sessions();if(ss.length<4)return null;const b=Array(24).fill(0);
  ss.forEach(e=>{b[new Date(e.at).getHours()]+=e.s});const h=b.indexOf(Math.max(...b));return b[h]?h:null;
}
const hh=h=>new Date(2000,0,1,h).toLocaleTimeString(LOC,{hour:'numeric'});
const WDN=()=>Array.from({length:7},(_,r)=>new Date(2021,0,2+r).toLocaleDateString(LOC,{weekday:'short'}));  /* Sat first */

/* ---------- suggestions ---------- */
function drawTips(c){
  const T=[],g=goal(),t=total(),w=series(7),rows=subRows('7').filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const exam=(S.exams||[]).filter(e=>daysTo(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1)[0];
  if(!c.keys.length)T.push({ic:'bulb',t:L('Start your first timer. Suggestions appear as soon as you have a few days of data.','প্রথম টাইমার চালান। কয়েকদিনের ডেটা হলেই পরামর্শ আসবে।')});
  else{
    if(c.cur>0&&dmin(0)===0)T.push({ic:'flame',tone:'warn',t:L('Study even 10 minutes today to keep your '+c.cur+'-day streak alive.','আজ অন্তত ১০ মিনিট পড়ুন, তাহলে '+c.cur+' দিনের স্ট্রিক থাকবে।')});
    else if(t<g&&t>0)T.push({ic:'target',t:L(hm(g-t)+' more today reaches your target. One focused block is enough.',hm(g-t)+' পড়লেই আজকের টার্গেট পূরণ। একটি মনোযোগী সেশনই যথেষ্ট।')});
    if(rows.length>1){
      const tot=sum(rows.map(r=>r[1])),top=rows[0];
      if(top[1]/tot>.5)T.push({ic:'pie',tone:'warn',t:L(top[0]+' took '+Math.round(top[1]/tot*100)+'% of this week. Rotate in your other subjects.',top[0]+' এই সপ্তাহের '+Math.round(top[1]/tot*100)+'% সময় নিয়েছে। অন্য বিষয়গুলোও ঘুরিয়ে পড়ুন।')});
      const low=rows[rows.length-1];if(low[1]<tot*.08)T.push({ic:'book',t:L(low[0]+' got only '+hm(low[1])+' this week. Try a 30 minute block.',low[0]+' এই সপ্তাহে মাত্র '+hm(low[1])+' পেয়েছে। ৩০ মিনিটের একটি ব্লক দিন।')});
    }
    const idle=S.subs.filter(n=>!rows.some(r=>r[0]===n));
    if(idle.length&&rows.length)T.push({ic:'book',t:L(idle.length+' subject'+(idle.length>1?'s':'')+' had no study this week, such as '+idle[0]+'.',idle.length+'টি বিষয়ে এই সপ্তাহে পড়া হয়নি, যেমন '+idle[0]+'।')});
    const ph=peakHour();if(ph!=null)T.push({ic:'clock',tone:'good',t:L('You focus most around '+hh(ph)+'. Put your hardest subject there.','আপনি সবচেয়ে বেশি পড়েন '+hh(ph)+' এর দিকে। কঠিন বিষয়টি তখনই রাখুন।')});
    const wa=weekdayAvg(),mn=wa.indexOf(Math.min(...wa)),mxi=wa.indexOf(Math.max(...wa));
    if(c.keys.length>=7&&wa[mxi]>0&&wa[mn]<wa[mxi]*.5)T.push({ic:'cal',t:L(WDN()[mn]+' is your lightest day. A short session there evens out your week.',WDN()[mn]+' আপনার সবচেয়ে কম পড়ার দিন। ছোট একটি সেশন সপ্তাহ সমান করবে।')});
    const p=series(14).slice(0,7);if(sum(p)>0&&sum(w)>=sum(p)*1.1)T.push({ic:'up',tone:'good',t:L('You are up '+Math.round((sum(w)-sum(p))/sum(p)*100)+'% on last week. Keep this pace.','গত সপ্তাহের চেয়ে '+Math.round((sum(w)-sum(p))/sum(p)*100)+'% বেশি পড়ছেন। এই গতি ধরে রাখুন।')});
    else if(sum(p)>0&&sum(w)<sum(p)*.8)T.push({ic:'warn',tone:'warn',t:L('This week is '+Math.round((1-sum(w)/sum(p))*100)+'% below last week. A shorter daily block can close the gap.','এই সপ্তাহ গত সপ্তাহের চেয়ে '+Math.round((1-sum(w)/sum(p))*100)+'% কম। প্রতিদিন ছোট একটি ব্লক ফাঁক পূরণ করবে।')});
  }
  if(exam){const d=daysTo(exam.date);if(d<=21)T.push({ic:'cal',tone:'warn',t:L((exam.name||'Your exam')+' is in '+d+' day'+(d===1?'':'s')+'. Add a daily revision block.',(exam.name||'পরীক্ষা')+' আর '+d+' দিন বাকি। প্রতিদিন রিভিশন ব্লক রাখুন।')})}
  const late=S.todos.filter(x=>!x.done&&x.p==='d').length;if(late>=3)T.push({ic:'check',t:L(late+' tasks are still open for today. Finish the smallest one first.','আজকের '+late+'টি টাস্ক বাকি। সবচেয়ে ছোটটি আগে শেষ করুন।')});
  $('rpTips').replaceChildren(...T.slice(0,5).map(o=>{const r=E('div','rp-tip'+(o.tone?' '+o.tone:'')),p=E('p',null,o.t);r.append(ico('ic',IC[o.ic]),p);return r}));
}

/* ---------- projection ---------- */
function drawProj(c){
  const v14=series(14),avg=sum(v14)/14,extra=+st.sc,daily=avg>0?avg+extra:0,box=$('rpProj'),tiles=$('rpProjT');
  if(avg<=0){box.replaceChildren(E('p','rp-empty',L('Study for a few days and your projection will appear here.','কয়েকদিন পড়লেই প্রজেকশন এখানে দেখা যাবে।')));tiles.replaceChildren();$('rpProjN').textContent='';return}
  const W=300,H=88,P=6,cum=[];let a=0;v14.forEach(v=>{a+=v;cum.push(a)});for(let j=1;j<=14;j++)cum.push(a+daily*j);
  const mx=cum[27]||1,X=i=>P+i*(W-2*P)/27,Y=v=>H-P-(v/mx)*(H-2*P);
  const past=cum.slice(0,14).map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' L'),fut=cum.slice(13).map((v,i)=>X(i+13).toFixed(1)+','+Y(v).toFixed(1)).join(' L');
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+L('Cumulative study time: last 14 days and next 14 days','জমা পড়ার সময়: গত ১৪ ও আগামী ১৪ দিন')+'"><defs><linearGradient id="rpg2" x1="0" x2="1"><stop offset="0" stop-color="#4de1e8"/><stop offset="1" stop-color="#6f8dff"/></linearGradient><linearGradient id="rpa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8dff" stop-opacity=".35"/><stop offset="1" stop-color="#6f8dff" stop-opacity="0"/></linearGradient></defs>'
    +'<path class="a" d="M'+past+' L'+X(13)+','+(H-P)+' L'+X(0)+','+(H-P)+'Z"/><line class="m" x1="'+X(13)+'" y1="'+P+'" x2="'+X(13)+'" y2="'+(H-P)+'"/><path class="s" d="M'+past+'"/><path class="d" d="M'+fut+'"/><circle cx="'+X(13)+'" cy="'+Y(cum[13])+'" r="4"/></svg>';
  const now=new Date(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),left=dim-now.getDate(),mSo=sum(series(now.getDate()));
  const xp=sum(Object.keys(c.m).map(k=>c.m[k])),need=100-xp%100,lvD=Math.ceil(need/daily);
  const ms=[600,1500,3000,6000,15000,30000,60000].find(m=>m>c.tot)||c.tot+6000,msD=Math.ceil((ms-c.tot)/daily);
  const day=n=>n<=1?L('tomorrow','আগামীকাল'):L('in '+n+' days',n+' দিনে');
  const tile=(a,b,s)=>{const k=E('div','rp-k');k.append(E('span',null,a),E('b',null,b),E('small',null,s||''));return k};
  tiles.replaceChildren(tile(L('End of month','মাস শেষে'),hm(Math.round(mSo+daily*left)),L('now '+hm(mSo),'এখন '+hm(mSo))),tile(L('Next 30 days','আগামী ৩০ দিন'),hm(Math.round(daily*30)),L(hm(Math.round(daily))+' per day','দিনে '+hm(Math.round(daily)))),tile(L('Next level','পরবর্তী লেভেল'),day(lvD),L('Level '+(Math.floor(xp/100)+2),'লেভেল '+(Math.floor(xp/100)+2))),tile(L('Next milestone','পরবর্তী মাইলস্টোন'),day(msD),Math.round(ms/60)+L(' hours total',' ঘণ্টা মোট')));
  $('rpProjN').textContent=L('Based on your average of '+hm(Math.round(avg))+' per day over 14 days'+(extra?', plus '+hm(extra)+' extra.':'.'),'১৪ দিনের গড় দিনে '+hm(Math.round(avg))+(extra?' এবং অতিরিক্ত '+hm(extra)+' ধরে।':' ধরে।'));
}

/* ---------- analytics ---------- */
function drawAnalytics(c){
  const v=series(30),ss=sessions(),g=goal(),act=v.filter(q=>q>0).length;
  const avgS=ss.length?Math.round(sum(ss.map(e=>e.s))/ss.length/60):0,longest=ss.length?Math.round(Math.max(...ss.map(e=>e.s))/60):0;
  const now=new Date(),tm=sum(series(now.getDate())),lm=(()=>{let s=0;const dim=new Date(now.getFullYear(),now.getMonth(),0).getDate();for(let d=1;d<=dim;d++){const k=new Date(now.getFullYear(),now.getMonth()-1,d);s+=S.hist[keyOf(k)]||0}return s})();
  const wa=weekdayAvg(),bi=wa.indexOf(Math.max(...wa)),ph=peakHour();
  const tile=(a,b,s)=>{const k=E('div','rp-k');k.append(E('span',null,a),E('b',null,b),E('small',null,s||''));return k};
  $('rpAnT').replaceChildren(
    tile(L('Active days','সক্রিয় দিন'),act+'/30',Math.round(act/30*100)+'%'),
    tile(L('Target hit','টার্গেট পূরণ'),v.filter(q=>q>=g).length+L(' days',' দিন'),Math.round(v.filter(q=>q>=g).length/30*100)+'%'),
    tile(L('Sessions','সেশন'),ss.length?String(ss.length):'–',ss.length?L('avg '+avgS+'m','গড় '+avgS+' মি'):L('none logged','লগ নেই')),
    tile(L('Longest session','সবচেয়ে বড় সেশন'),ss.length?hm(longest):'–',''),
    tile(L('Best weekday','সেরা বার'),wa[bi]>0?WDN()[bi]:'–',wa[bi]>0?L('avg '+hm(Math.round(wa[bi])),'গড় '+hm(Math.round(wa[bi]))):''),
    tile(L('Peak hour','সেরা সময়'),ph!=null?hh(ph):'–',ph!=null?'':L('needs more sessions','আরও সেশন লাগবে')),
    tile(L('This month','এই মাস'),hm(tm),lm?(tm>=lm?'+':'−')+hm(Math.abs(tm-lm))+L(' vs last',' গত মাসের তুলনায়'):L('no last month','গত মাসের ডেটা নেই')),
    tile(L('Subjects used','ব্যবহৃত বিষয়'),String(subRows('30').filter(([,q])=>q>0).length)+'/'+S.subs.length,L('last 30 days','গত ৩০ দিন')));
  const mx=Math.max(...wa,1);
  $('rpWd').replaceChildren(...wa.map((q,i)=>{const s=E('span',q===Math.max(...wa)&&q>0?'top':''),b=E('i');b.style.height=Math.max(3,q/mx*100)+'%';b.title=WDN()[i]+': '+hm(Math.round(q));s.append(b);return s}));
  $('rpWdL').replaceChildren(...WDN().map(d=>E('span',null,d.slice(0,BN?2:3))));
}

/* ---------- community: live now + weekly leaderboard (real board data) ---------- */
const cm={live:[],week:[],err:'',unsub:null,tm:0,wt:0};
const wkKey=()=>{const w=wkDays();return w[w.length-1]};
function cmStart(){
  cmStop();paintCm();cmSub();loadWeek();
  cm.tm=setInterval(()=>{cmSub();paintCm()},15000);cm.wt=setInterval(loadWeek,60000);
}
function cmStop(){clearInterval(cm.tm);clearInterval(cm.wt);cm.tm=cm.wt=0;if(cm.unsub){try{cm.unsub()}catch(e){}cm.unsub=null}}
function cmSub(){
  const a=acct();if(cm.unsub||!a||!a.user||!a.ready)return;const {F,db}=a;
  try{cm.unsub=F.onSnapshot(F.query(F.collection(db,'board'),F.where('live','==',true),F.where('day','==',iso())),s=>{
    cm.err='';cm.live=s.docs.map(d=>{const q=d.data(),at=q.at&&q.at.toMillis?q.at.toMillis():Date.now();return{id:d.id,name:a.clean(q.name)||'Student',photo:typeof q.photo==='string'?q.photo:'',td:Math.min(1440,+q.td||0),at}});paintCm()},
    e=>{cm.err=e&&e.code==='permission-denied'?'rules':'net';cm.unsub=null;paintCm()})}catch(e){cm.err='net'}
}
async function loadWeek(){
  const a=acct();if(!a||!a.user||!a.ready){paintCm();return}const {F,db}=a;
  try{const s=await F.getDocs(F.query(F.collection(db,'board'),F.where('wkKey','==',wkKey()),F.limit(100)));
    cm.week=s.docs.map(d=>{const q=d.data();return{id:d.id,name:a.clean(q.name)||'Student',photo:typeof q.photo==='string'?q.photo:'',wk:Math.min(10080,Math.max(0,+q.wk||0))}});cm.err=''}
  catch(e){cm.err=e&&e.code==='permission-denied'?'rules':'net'}
  paintCm();
}
const avatar=(r,a)=>{const av=E('span','pav'),im=E('span');try{a.avatar(im,r.photo,r.name)}catch(e){im.textContent=(r.name||'?')[0]}av.append(im);return av};
function paintCm(){
  if($('report').hidden||st.tab!=='cm')return;
  const a=acct(),signed=!!(a&&a.user),me=signed?a.user.uid:'',now=Date.now(),mine=a&&a.me&&a.me.name?a.me.name:L('You','আপনি');
  const live=cm.live.filter(r=>r.id!==me&&now-r.at<240000);if(cur())live.push({me:1,id:me,name:mine,photo:a&&a.me&&a.me.photo,td:total()});
  live.sort((p,q)=>q.td-p.td);
  const lv=$('rpLive');lv.className='rp-live'+(live.length?'':' off');
  $('rpLiveTx').textContent=live.length?live.length+L(' studying right now',' জন এখন পড়ছে'):L('No one is studying right now','এখন কেউ পড়ছে না');
  const msg=t=>[E('p','rp-empty',t)];
  if(!signed){
    const c=E('div','rp-rows');c.append(E('p','rp-empty',L('Sign in with Google to see the live community and leaderboard.','লাইভ কমিউনিটি ও লিডারবোর্ড দেখতে Google দিয়ে সাইন ইন করুন।')));
    const b=E('button','main',L('Sign in with Google','Google দিয়ে সাইন ইন'));b.type='button';b.onclick=()=>window.rdSignIn&&window.rdSignIn();c.append(b);
    $('rpLiveList').replaceChildren(c);$('rpCmT').replaceChildren();$('rpLb').replaceChildren(E('p','rp-empty',L('Rankings appear here after you sign in.','সাইন ইন করলে র‍্যাঙ্কিং এখানে দেখা যাবে।')));return;
  }
  const fr=a.friends?a.friends():new Map(),tile=(l,b,s)=>{const k=E('div','rp-k');k.append(E('span',null,l),E('b',null,b),E('small',null,s||''));return k};
  /* weekly leaderboard: everyone from the board, with your own number from this phone */
  const mw=myWeek(),rows=cm.week.filter(r=>r.id!==me).map(r=>Object.assign({},r)).concat({id:me,me:1,name:mine,photo:a.me&&a.me.photo,wk:mw});
  const list=rows.filter(r=>st.cm==='all'||r.me||fr.has(r.id)).sort((p,q)=>q.wk-p.wk||(p.me?-1:0));list.forEach((r,i)=>r.rank=i+1);
  const meRow=list.find(r=>r.me);
  $('rpCmT').replaceChildren(tile(L('Studying now','এখন পড়ছে'),String(live.length),L('live','লাইভ')),tile(L('Your rank','আপনার র‍্যাঙ্ক'),meRow?'#'+meRow.rank:'–',L('of '+list.length+(st.cm==='fr'?' with friends':' this week'),list.length+' জনের মধ্যে')),tile(L('Friends','বন্ধু'),String(fr.size),L('connected','সংযুক্ত')),tile(L('This week','এই সপ্তাহ'),hm(mw),L('your time','আপনার সময়')));
  $('rpLiveList').replaceChildren(...(cm.err&&!live.length?msg(cm.err==='rules'?L('Publish the latest firestore.rules to enable live data.','লাইভ ডেটার জন্য সর্বশেষ firestore.rules Publish করুন।'):L('Could not load. Check your internet.','লোড হয়নি। ইন্টারনেট দেখুন।')):live.slice(0,4).map(r=>{
    const row=E('div','rp-it'),t=E('div','tx');t.append(E('b',null,r.name+(r.me?' ('+L('You','আপনি')+')':'')),E('small',null,L('Today ','আজ ')+hm(r.td||0)));row.append(avatar(r,a),t,E('span','rp-tg hot',L('Live','লাইভ')));return row})));
  const top=Math.max(1,...list.map(r=>r.wk)),shown=list.slice(0,5);if(meRow&&!shown.includes(meRow)){shown.push(meRow)}
  $('rpLb').replaceChildren(...(cm.err&&!cm.week.length?msg(cm.err==='rules'?L('Publish the latest firestore.rules to enable the leaderboard.','লিডারবোর্ডের জন্য সর্বশেষ firestore.rules Publish করুন।'):L('Could not load. Check your internet.','লোড হয়নি। ইন্টারনেট দেখুন।')):shown.map(r=>{
    const row=E('div','rp-lb'+(r.me?' me':'')),mid=E('div','mid'),t=E('div','track'),f=E('i');f.style.width=r.wk/top*100+'%';t.append(f);mid.append(E('span',null,r.name+(r.me?' ('+L('You','আপনি')+')':'')),t);
    row.append(E('span','rk',r.wk>0&&r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:String(r.rank)),avatar(r,a),mid,E('b',null,hm(r.wk)));return row})));
}
const watchTab=new MutationObserver(()=>{
  if($('report').hidden){cmStop();root.classList.remove('rp-anim');return}
  root.classList.remove('rp-anim');void root.offsetWidth;root.classList.add('rp-anim');setTimeout(()=>root.classList.remove('rp-anim'),1400);if(st.tab==='cm')cmStart();
});
watchTab.observe($('report'),{attributes:true,attributeFilter:['hidden']});
document.addEventListener('rd:friends',()=>{if(!$('report').hidden)paintCm()});

/* ---------- controls ---------- */
function bindSeg(id,key,fn){const g=$(id);g.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;st[key]=b.dataset.k;g.querySelectorAll('[data-k]').forEach(z=>z.setAttribute('aria-pressed',z===b));fn()}}
bindSeg('rpRange','range',()=>{st.range=+st.range;drawChart()});
bindSeg('rpSubSeg','sub',drawSubjects);
bindSeg('rpSc','sc',()=>drawProj(core()));
bindSeg('rpCmSeg','cm',paintCm);
function showTab(k,keepScroll){
  st.tab=k;
  root.querySelectorAll(':scope>.rp-blk[data-tab]').forEach(b=>{b.hidden=b.dataset.tab!==k});
  $('rpTabs').querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===k));
  if(k==='cm'&&!$('report').hidden)cmStart();else cmStop();
  if(!keepScroll)scrollTo({top:0,behavior:'auto'});
}
$('rpTabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b&&b.dataset.tab!==st.tab)showTab(b.dataset.tab)};
$('rpTabs').onkeydown=e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const t=[...$('rpTabs').children],i=t.findIndex(b=>b.dataset.tab===st.tab),n=t[(i+(e.key==='ArrowRight'?1:t.length-1))%t.length];n.focus();n.click()};
showTab(st.tab||'ov',true);

/* ---------- main ---------- */
let sig='',pend=0;
function render(force){
  const c=core(),s=JSON.stringify([c.tot,S.goal,S.todos.length,S.todos.filter(t=>t.done).length,(S.exams||[]).length,Object.keys(S.rdone||{}).length,S.subs.join(),Object.keys(S.hist).length,cur()?cur().name:'']);
  if(!force&&s===sig)return;
  const changed=s!==sig;sig=s;memoAt=0;
  drawOverview(c);drawChart();
  cancelAnimationFrame(pend);
  pend=requestAnimationFrame(()=>{                       /* below-the-fold parts: next frame, so the top shows instantly */
    drawSubjects();drawHeat();drawProgress(c);drawPlan();drawTips(c);drawProj(c);drawAnalytics(c);paintCm();
    if(changed||!$('cal').childElementCount)try{calDraw()}catch(e){}
  });
}
drawReport=function(){render(true)};
$('rpSub')&&($('rpSub').textContent=L('Your smart study dashboard','আপনার স্মার্ট স্টাডি ড্যাশবোর্ড'));
setInterval(()=>{if(!$('report').hidden&&!document.hidden&&cur())render(false)},20000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('report').hidden){render(false);if(st.tab==='cm')cmSub()}});
if(!$('report').hidden)render(true);
})();
