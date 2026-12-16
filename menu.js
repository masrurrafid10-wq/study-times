/* Side menu: Settings, How to use, Share */
(()=>{
  const $=id=>document.getElementById(id);
  const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
  const ICON={
    set:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    fr:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-4 3.5-6 6.5-6s5.7 2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c2 .8 3.2 2.6 3.6 5.5"/>',
    rep:'<path d="M4 20h16M7 17v-6M12 17V5M17 17v-9"/>',
    msg:'<path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.800A8 8 0 1 1 21 12z"/><path d="M8.500 11h7M8.500 14h4"/>',
    add:'<circle cx="10" cy="8" r="3.5"/><path d="M3 20c.8-4 3.5-6 7-6s6 2 6.5 6M19 8v6M16 11h6"/>',
    how:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.800l7.600-3.600M8.2 13.200l7.600 3.600"/>',
    key:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18h2"/>',
    all:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.500 20h7"/>',
    inst:'<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M12 8v6m0 0l-2-2m2 2l2-2"/>'
  };
  const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>';
  const toast=t=>{const n=el('div',t,'toast');document.body.append(n);requestAnimationFrame(()=>n.classList.add('show'));setTimeout(()=>{n.classList.remove('show');setTimeout(()=>n.remove(),700)},3000)};

  const wrap=el('div',null,'dwrap');wrap.id='drawer';wrap.hidden=true;
  wrap.innerHTML='<div class="dback"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="Menu"><button type="button" class="dclose" aria-label="Close menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="dme"><span id="dAv"></span><div><b id="dName"></b><small id="dMail"></small></div></div><div class="dlist" id="dList" role="navigation" aria-label="Menu"></div><div class="dhow" id="dHow" hidden></div><p class="dfoot" id="dFoot"></p></aside>';
  document.body.append(wrap);
  const list=$('dList'),how=$('dHow');

  const HOW=[
    ['Track your study','Tap a subject to start its timer. Tap again to stop. Every stop is saved in Study time.'],
    ['Forgot to start?','Use + / − Time on Home to add or remove minutes for any day.'],
    ['Plan and target','Set a daily target, and add tasks for the day, week or month.'],
    ['Study with friends','Add a friend with their code, or find a student in Everyone and tap Add Friend. Once they accept, you see each other’s daily study time and can chat.'],
    ['Your privacy','Friends see only your name, picture and study totals. Subjects and tasks stay on your phone. Block or remove anyone at any time.'],
    ['Keep your history safe','Sign in with Google and your history is saved automatically. Sign in on a new phone to get it all back.']
  ];
  function paintHow(){
    how.replaceChildren();
    const back=el('button','Back','dback2');back.type='button';back.onclick=()=>view(false);
    const ol=el('ol');HOW.forEach(([t,d])=>{const li=el('li');li.append(el('b',t),el('span',d));ol.append(li)});
    how.append(back,el('h3','How to use'),ol);
  }
  paintHow();
  function view(h){wrap.querySelector(".drawer").scrollTop=0;how.hidden=!h;list.hidden=h;$('dFoot').hidden=h}

  let items=[];
  const item=(k,label,hint,fn)=>{const b=el('button',null,'ditem');b.type='button';b.innerHTML=svg(k);const t=el('span');t.append(el('b',label));if(hint)t.append(el('small',hint));b.append(t);const dot=el('i',null,'ddot');dot.hidden=true;b.append(dot);b.onclick=fn;list.append(b);return b};
  const signed=()=>!$('openFr').hidden;
  const needSign=fn=>()=>{if(!signed()){close();toast('Connecting your account… check your internet and try again.');window.rdConnect&&window.rdConnect();return}close();setTimeout(fn,260)};
  const inI=item('add','Sign in with Google','Saved automatically, study with friends',()=>{close();setTimeout(()=>window.rdSignIn&&window.rdSignIn(),260)});inI.dataset.k='in';
  item('set','Settings','Profile, privacy, theme',()=>{close();setTimeout(()=>{window.rdSettingsTab&&window.rdSettingsTab('profGroup');$('openSet').click()},260)});
  item('how','How to use the app','Six short tips',()=>view(true));
  item('share','Share app','Send the link to a friend',async()=>{
    const url=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');
    const name=(window.rdDesk&&window.rdDesk())||'My Study Times';
    try{if(navigator.share){await navigator.share({title:name,text:'Study with me on '+name+'.',url});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(url);toast('Link copied.')}catch(e){toast(url)}
  });

  function paint(){
    let p={};try{p=JSON.parse(localStorage.getItem('rd_prof'))||{}}catch(e){}
    $('dName').textContent=(window.rdDesk&&window.rdDesk())||'My Study Times';
    $('dMail').textContent=document.getElementById('accMail')?document.getElementById('accMail').textContent:'';
    const a=$('dAv');a.className='av';a.replaceChildren();
    const me=$('meBtn');if(me)a.append(...[...me.childNodes].map(n=>n.cloneNode(true)));
    $('dFoot').textContent=(document.querySelector('#sheet .hero2 span')||{textContent:''}).textContent.split(' · ')[0];
    inI.hidden=!(window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey)||signed();
    const fd=list.querySelector('[data-k=fr] .ddot');if(fd)fd.hidden=$('frDot').hidden;
  }
  let t=0;
  function open(){clearTimeout(t);view(false);paint();wrap.classList.remove('closing');wrap.hidden=false;document.querySelectorAll('main,nav').forEach(n=>n.inert=true);void wrap.offsetWidth;wrap.classList.add('on');setTimeout(()=>wrap.querySelector('.dclose').focus(),50)}
  function close(){if(wrap.hidden)return;wrap.classList.remove('on');document.querySelectorAll('main,nav').forEach(n=>{if(!document.body.classList.contains('gated'))n.inert=false});t=setTimeout(()=>{wrap.hidden=true},420)}
  $('openMenu').onclick=open;
  wrap.querySelector('.dback').onclick=wrap.querySelector('.dclose').onclick=close;
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!wrap.hidden)close()});
  /* swipe left to close */
  let x0=null;wrap.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});
  wrap.addEventListener('touchend',e=>{if(x0!==null&&e.changedTouches[0].clientX-x0<-60)close();x0=null},{passive:true});
  /* red dot on the menu button when a request is waiting */
  /* friends live in the Friends tab: its nav button carries the unread badge and the request dot */
  const sw=document.createElement('style');sw.textContent='nav .nbadge{position:absolute;top:2px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;border-radius:999px;display:grid;place-items:center;font:700 .62rem/1 var(--display);color:#fff;background:var(--rose);box-shadow:0 0 0 2px #0e1020;font-style:normal}nav .pill{transition:transform .5s cubic-bezier(.3,1.25,.4,1),opacity .3s}nav .pill.off{opacity:0}';document.head.append(sw);
  window.rdMenuDot=()=>{$('navFrDot').hidden=$('frDot').hidden};
  new MutationObserver(window.rdMenuDot).observe($('frDot'),{attributes:true,attributeFilter:['hidden']});window.rdMenuDot();
  inI.hidden=!(window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey);
})();
