/* Profile card: tapping your picture on Home shows who you are + quick stats. Full editing stays in Settings. */
(()=>{
  const $=id=>document.getElementById(id);
  const me=$('meBtn');if(!me)return;
  let bn=false;try{bn=localStorage.getItem('rd_lang')==='bn'}catch(e){}
  const T=bn?{Profile:'প্রোফাইল',Done:'সম্পন্ন',Today:'আজ',Streak:'দিনের ধারা',Level:'লেভেল',Total:'মোট সময়',Code:'আপনার ফ্রেন্ড কোড',Copy:'কপি',Copied:'কপি হয়েছে',Edit:'প্রোফাইল এডিট করুন',All:'সব সেটিংস',Guest:'গেস্ট মোড'}:
    {Profile:'Profile',Done:'Done',Today:'Today',Streak:'Day streak',Level:'Level',Total:'Total time',Code:'Your friend code',Copy:'Copy',Copied:'Copied',Edit:'Edit profile',All:'All settings',Guest:'Guest mode'};
  const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
  const todayTime=()=>{const m=(($('studied')||{}).textContent||'').trim().split(':').map(Number);if(m.length!==3||m.some(isNaN))return '0m';
    const [h,mi,se]=m;return h?h+'h'+(mi?' '+mi+'m':''):mi?mi+'m':se+'s'};
  const wrap=el('div','sheetwrap');wrap.id='profSheet';wrap.hidden=true;
  const bd=el('div','backdrop'),sh=el('div','sheet psheet');
  sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-label',T.Profile);
  wrap.append(bd,sh);document.body.append(wrap);
  let tm;
  const close=()=>{if(wrap.hidden)return;wrap.classList.add('closing');clearTimeout(tm);tm=setTimeout(()=>{wrap.hidden=true;wrap.classList.remove('closing')},260)};
  const open=()=>{clearTimeout(tm);wrap.classList.remove('closing');paint();wrap.hidden=false};
  const toSettings=tab=>{close();setTimeout(()=>{window.rdSettingsTab&&window.rdSettingsTab(tab);$('openSet').click()},270)};
  function paint(){
    const A=window.rdAcct,P=(A&&A.me)||{},name=(P.name||'').trim(),desk=(window.rdDesk&&window.rdDesk())||'My Study Times';
    sh.replaceChildren();
    sh.append(el('div','grab'));
    const top=el('div','line');top.append(el('h2',null,T.Profile));
    const dn=el('button','donebtn',T.Done);dn.type='button';dn.onclick=close;top.append(dn);sh.append(top);
    const hero=el('div','pcard');
    const av=el('div','pbig');[...me.childNodes].forEach(n=>av.append(n.cloneNode(true)));
    const who=el('div','pwho');who.append(el('b',null,name||desk),el('span',null,name?desk:T.Guest));
    hero.append(av,who);sh.append(hero);
    const g=el('div','pstats');
    [[T.Today,'today'],[T.Streak,'streak'],[T.Level,'level'],[T.Total,'xp']].forEach(([l,id])=>{
      const s=el('div','pstat');s.append(el('b',null,id==='today'?todayTime():($(id)&&$(id).textContent.trim())||'0'),el('span',null,l));g.append(s)});
    sh.append(g);
    if(P.code){
      const c=el('div','pcode');const t=el('div');t.append(el('span',null,T.Code),el('b',null,P.code));
      const cp=el('button',null,T.Copy);cp.type='button';
      cp.onclick=async()=>{try{await navigator.clipboard.writeText(P.code);cp.textContent=T.Copied;setTimeout(()=>cp.textContent=T.Copy,1600)}catch(e){}};
      c.append(t,cp);sh.append(c);
    }
    const ed=el('button','main',T.Edit);ed.type='button';ed.onclick=()=>toSettings('profGroup');
    const all=el('button',null,T.All);all.type='button';all.onclick=()=>toSettings('');
    sh.append(ed,all);
  }
  /* run before account.js's handler (which jumps straight to Settings) */
  document.addEventListener('click',e=>{
    if(!e.target.closest||!e.target.closest('#meBtn'))return;
    e.preventDefault();e.stopImmediatePropagation();open();
  },true);
  bd.onclick=close;
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();
