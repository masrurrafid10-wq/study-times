/* Settings: side rail, one panel at a time. No long scrolling. */
(()=>{
  const $=id=>document.getElementById(id);
  const sheet=$('sheet');if(!sheet)return;
  const box=sheet.querySelector('.sheet');if(!box||box.classList.contains('snav'))return;
  const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};

  /* ---- styles ---- */
  const css=`
#sheet .sheet.snav{display:flex;flex-direction:column;gap:0;height:min(92vh,780px);max-height:92vh;padding:0;overflow:hidden;align-content:normal}
@media(min-width:620px){#sheet .sheet.snav{max-width:580px;border-radius:34px;margin-bottom:4vh}}
#sheet .snav>.grab{flex:none;margin:10px auto 6px}
#sheet .snav>.shead{flex:none;position:relative;margin:0;padding:6px 20px 14px;background:transparent;border-bottom:0;box-shadow:none}
#sheet .snav>.shead h2{font-size:1.6rem;background:linear-gradient(120deg,#fff,#cfc8ff 60%,#9fe9ee);-webkit-background-clip:text;background-clip:text;color:transparent}
.sbody{flex:1;min-height:0;display:grid;grid-template-columns:82px minmax(0,1fr);border-top:1px solid rgba(255,255,255,.08);background:linear-gradient(180deg,rgba(255,255,255,.025),transparent 40%)}
.srail{position:relative;display:flex;flex-direction:column;gap:4px;padding:12px 8px calc(16px + env(safe-area-inset-bottom,0px));overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;border-right:1px solid rgba(255,255,255,.08);background:linear-gradient(180deg,rgba(8,10,24,.55),rgba(8,10,24,.25))}
.srail::-webkit-scrollbar{display:none}
.sind{position:absolute;left:6px;right:6px;top:0;height:0;border-radius:20px;pointer-events:none;background:linear-gradient(155deg,rgba(139,124,255,.34),rgba(77,225,232,.12));border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 14px 30px -14px rgba(139,124,255,.9);transition:transform .25s cubic-bezier(.22,1,.36,1),height .25s cubic-bezier(.22,1,.36,1),opacity .2s;opacity:0}
.sind::before{content:"";position:absolute;left:-7px;top:22%;bottom:22%;width:4px;border-radius:4px;background:var(--grad);box-shadow:0 0 14px rgba(164,107,255,.9)}
#sheet .srail .stab{flex:none;position:relative;z-index:1;appearance:none;-webkit-appearance:none;display:grid;justify-items:center;gap:5px;width:100%;min-height:0;padding:7px 2px 6px;border:0;border-radius:20px;background:none;box-shadow:none;color:var(--mut);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .3s,transform .25s}
#sheet .srail .stab:active{transform:scale(.94)}
#sheet .srail .stab:focus-visible{outline:2px solid var(--cyan);outline-offset:-2px}
#sheet .srail .stab[hidden]{display:none}
.stab .rico{display:grid;place-items:center;width:38px;height:38px;border-radius:15px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);transition:background .4s,box-shadow .4s,border-color .4s,transform .4s cubic-bezier(.3,1.4,.4,1)}
.stab .rico svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.stab span.stl{display:block;padding-bottom:1px;font:700 .64rem/1.4 var(--body,inherit);letter-spacing:.02em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sheet .srail .stab[aria-selected=true]{color:#fff}
.stab[aria-selected=true] .rico{background:var(--grad);border-color:transparent;box-shadow:0 10px 22px -8px rgba(139,124,255,.95),inset 0 1px 0 rgba(255,255,255,.35);transform:scale(1.06)}
.stab .pip{position:absolute;top:9px;right:14px;width:9px;height:9px;border-radius:50%;background:var(--rose);box-shadow:0 0 0 2px #121530}
.spane{position:relative;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:18px 16px calc(34px + env(safe-area-inset-bottom,0px));container-type:inline-size;}
#sheet .spane>.sgroup{display:none;align-content:start;gap:16px;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
#sheet .spane>.sgroup.on{display:grid;animation:spIn .18s ease-out both}
#sheet .spane>.sgroup.on.back{animation-name:spInB}
@keyframes spIn{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
@keyframes spInB{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
#sheet .spane>.sgroup>header{position:relative;padding:2px 0 16px;gap:13px;border-bottom:1px solid rgba(255,255,255,.09)}
#sheet .spane>.sgroup>header::after{content:"";position:absolute;left:0;bottom:-1px;width:56px;height:2px;border-radius:2px;background:var(--grad)}
#sheet .spane .gi{width:48px;height:48px;padding:12px;border-radius:17px}
#sheet .spane>.sgroup h3{font-size:1.22rem;letter-spacing:-.01em}
#sheet .spane>.sgroup header p{font-size:.78rem;line-height:1.45;margin-top:3px}
#sheet .spane .hero2{margin:0}
#sheet .spane .swrow{padding:14px;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
#sheet .spane .swrow b{font:700 .95rem/1.3 var(--display)}
#sheet .spane .fld input{background:rgba(0,0,0,.25)}
#sheet .spane .note{background:rgba(255,255,255,.045)}
#sheet .spane #accOnline{gap:12px}
#sheet .spane .srow,#sheet .spane .thbar{background:rgba(255,255,255,.045)}
.privsee{display:grid;gap:10px}
.privcard{display:grid;gap:10px;padding:14px;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
.privcard>b{font:700 .72rem/1 var(--body,inherit);letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
.privcard ul{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.privcard li{display:flex;align-items:center;gap:10px;font-size:.88rem}
.privcard li i{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;font-style:normal;font-size:.78rem;font-weight:800}
.privcard.yes li i{background:rgba(93,240,180,.16);color:var(--mint);border:1px solid rgba(93,240,180,.4)}
.privcard.no li i{background:rgba(255,122,176,.14);color:var(--rose);border:1px solid rgba(255,122,176,.38)}
.privoff{display:grid;gap:12px;padding:16px;border-radius:20px;text-align:center;background:linear-gradient(140deg,rgba(139,124,255,.2),rgba(77,225,232,.08));border:1px solid var(--line2)}
.privoff p{margin:0;color:var(--mut);font-size:.86rem;line-height:1.5}
.privoff button{min-height:46px;border-radius:16px}
#pMsg2:empty,.privoff[hidden]{display:none}
@container (max-width:330px){
  #sheet .spane .two{grid-template-columns:1fr}
  #sheet .spane .remrow{grid-template-columns:1fr}
}
@container (max-width:270px){#sheet .spane .pic{flex-direction:column;align-items:flex-start}}
@media(max-height:560px){#sheet .sheet.snav{height:96vh;max-height:96vh}.stab .rico{width:36px;height:36px}}
@media(prefers-reduced-motion:reduce){#sheet .spane>.sgroup.on,.sind{animation:none;transition:none}.spane{scroll-behavior:auto}}
`;
  const st=el('style');st.id='snavCss';st.textContent=css;document.head.append(st);

  /* ---- privacy panel (moves the existing online switches here) ---- */
  const priv=el('section','sgroup','<header><svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8.500-7 10-4-1.500-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg><div><h3>Privacy</h3><p>You decide what your friends can see.</p></div></header>'
    +'<div class="privsee"><div class="privcard yes"><b>Friends can see</b><ul><li><i>✓</i>Your name and picture</li><li><i>✓</i>Your daily and weekly study time</li><li><i>✓</i>Whether you are studying now</li></ul></div>'
    +'<div class="privcard no"><b>Always private</b><ul><li><i>✕</i>Subjects and notes</li><li><i>✕</i>Tasks and exam plans</li><li><i>✕</i>Your saved history</li></ul></div></div>'
    +'<div class="privoff" id="privOff" hidden><p>Sign in with Google to choose what friends can see.</p><button type="button" class="main" id="privIn">Sign in with Google</button></div>'
    +'<p class="mut" id="pMsg2" role="status"></p>');
  priv.id='privGroup';
  const acc=$('accOnline'),pm2=priv.querySelector('#pMsg2');
  if(acc)priv.insertBefore(acc,pm2);

  /* ---- gather sections ---- */
  const META={'Profile':['profGroup','Profile'],'Privacy':['privGroup','Privacy'],'Appearance':['appGroup','Theme'],'Subjects':['subGroup','Subjects'],'Daily reminder':['remGroup','Reminder'],'Sounds & haptics':['fxGroup','Sounds']};
  const ORDER=Object.keys(META);
  const body=el('div','sbody'),rail=el('div','srail'),pane=el('div','spane'),ind=el('i','sind');
  rail.setAttribute('role','tablist');rail.setAttribute('aria-orientation','vertical');rail.setAttribute('aria-label','Settings sections');
  rail.append(ind);body.append(rail,pane);
  const hero=box.querySelector('.hero2');
  const first=box.querySelector('.sgroup');
  const profile=$('profGroup');
  if(profile)profile.after(priv);else box.append(priv);
  const secs=[...box.querySelectorAll('.sgroup')];
  box.classList.add('snav');
  (box.querySelector('.shead')||box.firstChild).after(body);
  const titleOf=s=>{const h=s.querySelector('h3');return h?h.textContent.trim():''};
  secs.sort((a,b)=>{const x=ORDER.indexOf(titleOf(a)),y=ORDER.indexOf(titleOf(b));return (x<0?99:x)-(y<0?99:y)});
  secs.forEach(s=>{const m=META[titleOf(s)];if(m&&!s.id)s.id=m[0];pane.append(s)});
  if(hero&&profile){const h=profile.querySelector('header');h.after(hero);const v=hero.querySelector('span');if(v)v.textContent=v.textContent.replace(/Version \d+/,'Version 68')}

  const tabs=new Map();
  function addTab(s){
    if(tabs.has(s.id))return;
    const m=META[titleOf(s)]||[s.id,titleOf(s)||'More'];
    s.setAttribute('role','tabpanel');s.setAttribute('aria-labelledby','tab-'+s.id);
    const b=el('button','stab');b.type='button';b.id='tab-'+s.id;b.setAttribute('role','tab');b.setAttribute('aria-controls',s.id);b.setAttribute('aria-selected','false');b.tabIndex=-1;
    const ic=s.querySelector('.gi');
    const r=el('span','rico');if(ic){const c=ic.cloneNode(true);c.removeAttribute('class');r.append(c)}
    b.append(r,el('span','stl',m[1]));
    b.onclick=()=>go(s.id);
    rail.append(b);tabs.set(s.id,b);
  }
  secs.forEach(addTab);

  /* ---- navigation ---- */
  let cur='',pending=null;
  const ids=()=>[...tabs.keys()].filter(i=>{const s=$(i);return s&&!s.hidden});
  function place(){
    const b=tabs.get(cur);if(!b||sheet.hidden){return}
    ind.style.height=b.offsetHeight+'px';ind.style.transform='translateY('+b.offsetTop+'px)';ind.style.opacity='1';
    b.scrollIntoView&&b.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function go(id,instant){
    const list=ids();if(!list.length)return;
    if(!list.includes(id))id=list[0];
    const prev=list.indexOf(cur),next=list.indexOf(id);
    tabs.forEach((b,k)=>{const on=k===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;b.hidden=!!($(k)||{}).hidden});
    secs.concat([...pane.children]).forEach(s=>{if(!s.classList)return;s.classList.remove('on','back')});
    const s=$(id);s.classList.add('on');if(prev>=0&&next<prev&&!instant)s.classList.add('back');
    pane.scrollTo?pane.scrollTo({top:0,behavior:'instant'}):pane.scrollTop=0;
    cur=id;requestAnimationFrame(place);
  }
  window.rdSettingsTab=id=>{if(sheet.hidden)pending=id;else go(id)};
  rail.addEventListener('keydown',e=>{
    const list=ids(),i=list.indexOf(cur);let n=-1;
    if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%list.length;
    else if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+list.length)%list.length;
    else if(e.key==='Home')n=0;else if(e.key==='End')n=list.length-1;
    if(n<0)return;e.preventDefault();go(list[n]);tabs.get(list[n]).focus();
  });

  /* open: show the requested tab (or the last one) */
  new MutationObserver(()=>{
    if(sheet.hidden)return;
    const want=pending||'profGroup';pending=null;
    ind.style.transition='none';go(want,true);requestAnimationFrame(()=>{ind.style.transition='';place()});
  }).observe(sheet,{attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',()=>requestAnimationFrame(place));

  /* tabs follow sections that the app shows or hides (reminder, sounds…) */
  new MutationObserver(()=>{if(sheet.hidden)return;const list=ids();tabs.forEach((b,k)=>{b.hidden=!list.includes(k)});if(!list.includes(cur))go(list[0]);else requestAnimationFrame(place)})
    .observe(pane,{attributes:true,attributeFilter:['hidden'],subtree:true});
  /* sections added later by other scripts */
  new MutationObserver(()=>{[...box.children].forEach(n=>{if(n.classList&&n.classList.contains('sgroup')){if(!n.id){const m=META[titleOf(n)];n.id=m?m[0]:'sg'+Math.random().toString(36).slice(2,6)}pane.append(n);addTab(n)}})})
    .observe(box,{childList:true});

  /* privacy: show the connect card while signed out */
  const off=$('privOff');
  const syncPriv=()=>{if(off&&acc)off.hidden=!acc.hidden};
  if(acc)new MutationObserver(syncPriv).observe(acc,{attributes:true,attributeFilter:['hidden']});syncPriv();
  const pin=$('privIn');if(pin)pin.onclick=()=>{const b=$('accIn');if(b&&!b.hidden)b.click();else{go('profGroup')}};
})();
