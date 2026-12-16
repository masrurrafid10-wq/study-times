/* Friends tab: side rail, one panel at a time. */
(()=>{
  const $=id=>document.getElementById(id);
  const root=$('friends'),body=$('frBody');
  if(!root||!body||body.dataset.snav)return;body.dataset.snav='1';
  const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
  const IC={
    board:'<path d="M4 20h16M7 17v-6M12 17V5M17 17v-9"/>',
    fr:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-4 3.5-6 6.5-6s5.7 2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c2 .8 3.2 2.6 3.6 5.5"/>',
    req:'<path d="M4 13l2-7h12l2 7v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13h4l1 2h6l1-2h4"/>',
    add:'<circle cx="10" cy="8" r="3.5"/><path d="M3 20c.8-4 3.5-6 7-6s6 2 6.5 6M19 8v6M16 11h6"/>',
    blk:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    msg:'<path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.800A8 8 0 1 1 21 12z"/><path d="M8.500 11h7M8.500 14h4"/>',
    all:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'
  };

  const css=`
#friends #frBody:not([hidden]){display:block}
.fnav{display:grid;grid-template-columns:68px minmax(0,1fr);gap:12px;align-items:start}
.frail{position:sticky;top:12px;display:flex;flex-direction:column;gap:3px;padding:8px 5px;border-radius:26px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.025));border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 22px 44px -26px #000}
.find{position:absolute;left:5px;right:5px;top:0;height:0;border-radius:20px;pointer-events:none;opacity:0;background:linear-gradient(155deg,rgba(139,124,255,.34),rgba(77,225,232,.12));border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 14px 30px -14px rgba(139,124,255,.9);transition:transform .25s cubic-bezier(.22,1,.36,1),height .25s cubic-bezier(.22,1,.36,1),opacity .2s}
#friends .frail .ftab{flex:none;position:relative;z-index:1;appearance:none;-webkit-appearance:none;display:grid;justify-items:center;gap:4px;width:100%;min-height:0;padding:7px 0 6px;border:0;border-radius:20px;background:none;box-shadow:none;color:var(--mut);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .3s,transform .25s}
#friends .frail .ftab:active{transform:scale(.94)}
#friends .frail .ftab:focus-visible{outline:2px solid var(--cyan);outline-offset:-2px}
.ftab .fico{display:grid;place-items:center;width:38px;height:38px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);transition:background .4s,box-shadow .4s,border-color .4s,transform .4s cubic-bezier(.3,1.4,.4,1)}
.ftab .fico svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ftab .ftl{display:block;padding-bottom:1px;font:700 .62rem/1.4 var(--body,inherit);letter-spacing:.02em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#friends .frail .ftab[aria-selected=true]{color:#fff}
.ftab[aria-selected=true] .fico{background:var(--grad);border-color:transparent;box-shadow:0 10px 22px -8px rgba(139,124,255,.95),inset 0 1px 0 rgba(255,255,255,.35);transform:scale(1.06)}
.ftab .fbg{position:absolute;top:2px;right:6px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;display:grid;place-items:center;font:700 .62rem/1 var(--display);color:#fff;background:var(--rose);box-shadow:0 0 0 2px #14172e;font-style:normal}
.ftab .fbg[hidden]{display:none}
.fsep{height:1px;margin:4px 10px;background:var(--line)}
.fpanes{min-width:0;container-type:inline-size;display:grid;gap:12px;align-content:start}
.fpane{display:none;gap:14px;align-content:start;min-width:0}
.fpane.on{display:grid;animation:fpIn .18s ease-out both}
.fpane.on.back{animation-name:fpInB}
@keyframes fpIn{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
@keyframes fpInB{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
.fhd{position:relative;display:flex;gap:12px;align-items:center;padding:2px 0 14px;border-bottom:1px solid rgba(255,255,255,.09)}
.fhd::after{content:"";position:absolute;left:0;bottom:-1px;width:52px;height:2px;border-radius:2px;background:var(--grad)}
.fhd .fgi{flex:none;width:44px;height:44px;padding:11px;border-radius:16px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;background:var(--grad);box-shadow:0 10px 22px -8px rgba(139,124,255,.8)}
.fhd h3{margin:0;font:700 1.15rem/1.25 var(--display)}
.fhd p{margin:2px 0 0;font-size:.76rem;line-height:1.4;color:var(--mut)}
#friends #frMsg{padding:10px 14px;border-radius:16px;background:rgba(139,124,255,.14);border:1px solid rgba(139,124,255,.35);font-size:.84rem;margin:0}
#friends #frMsg:empty{display:none}
.fempty{display:grid;gap:4px;justify-items:center;text-align:center;padding:26px 16px;border-radius:22px;background:rgba(255,255,255,.04);border:1px dashed var(--line2)}
.fempty b{font:700 .98rem/1.3 var(--display)}.fempty span{font-size:.8rem;color:var(--mut);line-height:1.5}
#frBoard:not(:empty)~.fempty{display:none}
#friends .fpane .frcard{padding:14px}
#friends .fpane .codebox{margin:0}
#friends .fr .acts{display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:6px}
#friends .fr .acts button{min-width:0;padding:0 4px;font-size:.76rem;white-space:nowrap}
#friends #frAdd{margin:0}
@container (max-width:300px){#friends .fpane .two{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.fpane.on,.find{animation:none;transition:none}}
`;
  const st=el('style');st.id='fnavCss';st.textContent=css;document.head.append(st);

  /* ---- panels ---- */
  const P=[
    {id:'board',lab:'Board',t:'Leaderboard',d:'See who studied the most today and this week.',ic:IC.board,nodes:()=>[$('frBoard'),el('div','fempty','<b>No board yet</b><span>Add a friend and the leaderboard appears here.</span>')]},
    {id:'friends',lab:'Friends',t:'Your friends',d:'Message, cheer or nudge a friend.',ic:IC.fr,nodes:()=>[$('frList')]},
    {id:'req',lab:'Requests',t:'Requests',d:'Accept, decline or cancel friend requests.',ic:IC.req,badge:true,nodes:()=>[$('frReq')]},
    {id:'add',lab:'Add',t:'Add a friend',d:'Share your code or enter a friend’s code.',ic:IC.add,nodes:()=>[document.querySelector('#friends .codebox'),$('frAdd')]},
    {id:'blk',lab:'Blocked',t:'Blocked',d:'People you blocked cannot see your time.',ic:IC.blk,nodes:()=>[$('frBlk')]}
  ];
  const ACT=[
    {id:'all',lab:'Everyone',ic:IC.all,click:'fAll'}
  ];

  const nav=el('div','fnav'),rail=el('div','frail'),panes=el('div','fpanes'),ind=el('i','find');
  rail.setAttribute('role','tablist');rail.setAttribute('aria-orientation','vertical');rail.setAttribute('aria-label','Friends sections');
  rail.append(ind);
  const tiles=document.querySelector('#friends .ftiles');if(tiles)tiles.hidden=true;   /* kept: Chat and Everyone use their buttons */
  const msg=$('frMsg');
  const tabs=new Map();

  P.forEach(p=>{
    const pane=el('div','fpane');pane.id='fp-'+p.id;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby','ft-'+p.id);
    pane.append(el('div','fhd','<svg class="fgi" viewBox="0 0 24 24" aria-hidden="true">'+p.ic+'</svg><div><h3>'+p.t+'</h3><p>'+p.d+'</p></div>'));
    p.nodes().forEach(n=>n&&pane.append(n));
    panes.append(pane);
    const b=el('button','ftab');b.type='button';b.id='ft-'+p.id;b.setAttribute('role','tab');b.setAttribute('aria-controls',pane.id);b.setAttribute('aria-selected','false');b.tabIndex=-1;
    b.append(el('span','fico',svg(p.ic)),el('span','ftl',p.lab));
    if(p.badge){const g=el('i','fbg');g.hidden=true;b.append(g);p.g=g}
    b.onclick=()=>go(p.id);rail.append(b);tabs.set(p.id,b);
  });
  rail.append(el('div','fsep'));
  ACT.forEach(a=>{
    const b=el('button','ftab');b.type='button';b.id='fa-'+a.id;
    b.append(el('span','fico',svg(a.ic)),el('span','ftl',a.lab));
    const g=el('i','fbg');g.hidden=true;b.append(g);
    b.onclick=()=>{const t=$(a.click);t&&t.click()};
    if(a.badge){const src=$(a.badge);if(src){const sync=()=>{g.hidden=src.hidden;g.textContent=src.textContent};new MutationObserver(sync).observe(src,{attributes:true,childList:true,characterData:true,subtree:true,attributeFilter:['hidden']});sync()}}
    rail.append(b);
  });
  if(msg)panes.prepend(msg);
  nav.append(rail,panes);body.append(nav);

  /* ---- navigation ---- */
  let cur='';
  const place=()=>{
    const b=tabs.get(cur);if(!b||root.hidden||!b.offsetHeight)return;
    ind.style.height=b.offsetHeight+'px';ind.style.transform='translateY('+b.offsetTop+'px)';ind.style.opacity='1';
  };
  function go(id,instant){
    const ids=P.map(p=>p.id),prev=ids.indexOf(cur),next=ids.indexOf(id);
    tabs.forEach((b,k)=>{const on=k===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
    P.forEach(p=>{const n=$('fp-'+p.id);n.classList.remove('on','back');if(p.id===id){n.classList.add('on');if(prev>=0&&next<prev&&!instant)n.classList.add('back')}});
    cur=id;requestAnimationFrame(place);
  }
  window.rdFriendsTab=id=>go(id);
  rail.addEventListener('keydown',e=>{
    const ids=P.map(p=>p.id),i=ids.indexOf(cur);let n=-1;
    if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%ids.length;
    else if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+ids.length)%ids.length;
    else if(e.key==='Home')n=0;else if(e.key==='End')n=ids.length-1;
    if(n<0)return;e.preventDefault();go(ids[n]);tabs.get(ids[n]).focus();
  });
  go('board',true);
  /* position the highlight whenever the tab becomes visible */
  new MutationObserver(()=>{if(!root.hidden){ind.style.transition='none';requestAnimationFrame(()=>{place();requestAnimationFrame(()=>{ind.style.transition=''})})}}).observe(root,{attributes:true,attributeFilter:['hidden','class']});
  new MutationObserver(()=>requestAnimationFrame(place)).observe(body,{attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',()=>requestAnimationFrame(place));

  /* request badge follows the list */
  const rq=$('frReq');
  const count=()=>{const n=rq?rq.querySelectorAll('.fr.in').length:0;P.forEach(p=>{if(p.g){p.g.hidden=!n;p.g.textContent=n>99?'99+':String(n)}})};
  if(rq){new MutationObserver(count).observe(rq,{childList:true});count()}
})();
