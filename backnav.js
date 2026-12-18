/* Phone Back button: closes one layer at a time. It only leaves the app from Home, after a second press. */
(()=>{
  const $=id=>document.getElementById(id);
  const open=n=>n&&!n.hidden&&!n.classList.contains('closing');
  const TABS=['home','goal','live','timer','daily','report','friends','studying'];
  const tab=()=>TABS.find(t=>{const n=$(t);return n&&!n.hidden})||'home';
  let last=0,tipEl=null;

  function tip(text){
    if(tipEl)tipEl.remove();
    tipEl=document.createElement('div');tipEl.className='toast';tipEl.textContent=text;tipEl.setAttribute('role','status');
    document.body.append(tipEl);const t=tipEl;
    requestAnimationFrame(()=>t.classList.add('show'));
    setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),700)},2300);
  }

  /* returns true if it closed something */
  function closeTop(){
    if(document.body.classList.contains('focus')&&$('focus')){$('focus').click();return true}
    const chat=$('chat');if(open(chat)){const b=$('cBack');if(b){b.click();return true}}
    const dr=$('drawer');if(open(dr)){const how=$('dHow');const b=how&&!how.hidden?dr.querySelector('.dback2'):dr.querySelector('.dclose');if(b){b.click();return true}}
    const sheets=[...document.querySelectorAll('.sheetwrap')].filter(open);
    if(sheets.length){
      const w=sheets[sheets.length-1],b=w.querySelector('.backdrop');
      if(b){b.click();return true}
    }
    const gate=$('gate');if(open(gate))return false;
    const rv=$('rtView');if(rv&&!rv.hidden){const x=rv.querySelector('.rtvclose');if(x){x.click();return true}}
    const t=tab();
    if(t==='live'&&typeof go==='function'){go('home');return true}
    if(t!=='home'&&window.rdBack&&window.rdBack())return true;
    if(t!=='home'){const b=document.querySelector('nav [data-go="home"]');if(b){b.click();return true}if(typeof go==='function'){go('home');return true}}
    return false;
  }

  const arm=()=>{try{history.pushState({rd:'guard'},'')}catch(e){}};
  try{
    const s=history.state&&history.state.rd;
    if(s==='guard'){/* already armed after a reload */}
    else if(s==='base')arm();
    else{history.replaceState({rd:'base'},'');arm()}
  }catch(e){return}

  addEventListener('popstate',e=>{
    const s=e.state&&e.state.rd;
    if(s!=='base')return;                 /* leaving, or moving forward: nothing to do */
    if(closeTop()){arm();return}
    const now=Date.now();
    if(now-last<2500){last=0;try{history.back()}catch(x){}return}   /* second press at Home: leave */
    last=now;arm();tip('Press back again to exit');
  });
})();
