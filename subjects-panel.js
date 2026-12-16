/* Subject settings: everything about subjects in one sheet, opened from Home. */
(()=>{
  const $=id=>document.getElementById(id);
  const form=$('addSub'),list=$('subList'),adjBtn=$('openAdj'),home=$('home');
  if(!form||!list||!adjBtn||$('subset'))return;
  const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
  const GEAR='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>';

  /* ---------- styles ---------- */
  const st=el('style');st.id='subpanelCss';st.textContent=`
.subtools{display:grid;grid-template-columns:1.25fr 1fr;gap:10px;margin:2px 0 14px}
.subtools button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px!important;padding:0 12px!important;border-radius:16px!important;font-size:.86rem!important;font-weight:700;white-space:nowrap}
.subtools #openSubSet{background:linear-gradient(135deg,rgba(95,134,255,.42),rgba(157,92,255,.34));border:1px solid rgba(180,160,255,.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 12px 26px -14px rgba(139,100,255,.95)}
.subtools svg{width:18px;height:18px;flex:none;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:340px){.subtools{grid-template-columns:1fr}}
#subset .sheet{max-height:92vh;overflow:auto;overscroll-behavior:contain}
#subset .sbhead{display:flex;gap:14px;align-items:center;margin:2px 0 4px}
#subset .sbhead .ico{width:50px;height:50px;flex:none;border-radius:17px;display:grid;place-items:center;background:var(--grad);box-shadow:0 14px 28px -12px rgba(139,100,255,.95)}
#subset .sbhead .ico svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#subset .sbhead>div:nth-child(2){flex:1;min-width:0}
#subset .sbhead h2{font-size:1.3rem;margin:0}
#subset .sbhead p{margin:2px 0 0;font-size:.8rem}
#subset .sbpad{display:grid;gap:16px;padding-top:6px}
#subset .sbsec{display:grid;gap:10px}
#subset .sbsec>h3{display:flex;align-items:center;justify-content:space-between;margin:0;font:700 .95rem/1.3 var(--display)}
#subset .sbsec>h3 span{font:600 .74rem/1 var(--body);padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid var(--line);color:var(--mut)}
#subset .addrow{display:flex;gap:10px}#subset .addrow input{flex:1;min-width:0;min-height:48px;border-radius:16px}#subset .addrow button{min-height:48px;padding:0 20px;border-radius:16px}
#subset .legend{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0;padding:12px;list-style:none;border-radius:20px;background:rgba(0,0,0,.2);border:1px solid var(--line);font-size:.78rem;color:var(--mut)}
#subset .legend li{display:flex;align-items:center;gap:9px;min-width:0}
#subset .legend i{flex:none;width:26px;height:26px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-size:.7rem;color:#fff;background:rgba(255,255,255,.1)}
#subset .legend i.c{display:none;background:conic-gradient(#ff7ab0,#ffcb6b,#4de1e8,#8b7cff,#ff7ab0);border-radius:50%}
#subset .ok{min-height:0;margin:0}
#subset #subList{padding-bottom:6px}
.srow span.swatch{display:block;width:36px;height:36px;flex:none;border-radius:50%;background:var(--c);border:2px solid rgba(255,255,255,.75);box-shadow:0 0 16px -2px var(--c)}
#subset .srow .sacts{grid-template-columns:1fr 1fr}
.subcard{display:grid;gap:12px}
.subcard button{min-height:48px;border-radius:16px}
@media(max-width:340px){#subset .legend{grid-template-columns:1fr}}
`;
  document.head.append(st);

  /* ---------- the sheet ---------- */
  const wrap=el('div','sheetwrap',null);wrap.id='subset';wrap.hidden=true;
  wrap.innerHTML='<div class="backdrop" id="sbBack"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sbTitle"><div class="grab" aria-hidden="true"></div>'+
   '<div class="sbhead"><div class="ico">'+GEAR+'</div><div><h2 id="sbTitle">Subject settings</h2><p class="mut">Add, rename, reorder and delete your subjects.</p></div><button type="button" id="sbClose" style="min-height:40px">Done</button></div>'+
   '<div class="sbpad"><div class="sbsec"><h3>Add a subject</h3><div id="sbAddSlot"></div></div>'+
   '<div class="sbsec"><h3>Your subjects <span id="sbCount"></span></h3><ul class="legend" aria-label="What the buttons do"><li><i>▲▼</i>Move up or down</li><li><i>Aa</i>Rename</li><li><i>✕</i>Delete, tap twice</li></ul><div id="sbListSlot"></div></div></div></div>';
  document.body.append(wrap);
  $('sbAddSlot').append(form);$('sbListSlot').append(list);
  form.classList.add('addrow');

  /* ---------- Settings keeps a short link to the same sheet ---------- */
  const grp=[...document.querySelectorAll('#sheet .sgroup')].find(s=>{const h=s.querySelector('h3');return h&&h.textContent.trim()==='Subjects'});
  if(grp){
    const c=el('div','subcard','<p class="mut">Subject names and order now have their own screen. You can also open it from Home, under Subjects.</p><button type="button" class="main" id="subGo">Open subject settings</button>');
    grp.append(c);
    $('subGo').onclick=()=>{$('closeSet')&&$('closeSet').click();setTimeout(()=>open(true),280)};
  }

  /* ---------- Home: two clear buttons under the heading ---------- */
  const line=adjBtn.parentElement;
  const tools=el('div','subtools');
  const go=el('button',null,GEAR+'Subject settings');go.type='button';go.id='openSubSet';
  go.setAttribute('aria-haspopup','dialog');
  adjBtn.removeAttribute('style');
  tools.append(go,adjBtn);line.after(tools);

  /* ---------- open / close ---------- */
  function open(on){
    showSheet(wrap,on);
    if(on){armed='';editing='';picking='';drawSettings();count()}
  }
  function count(){const n=S.subs.length;$('sbCount').textContent=n+(n===1?' subject':' subjects')}
  const sub=[...document.querySelectorAll('#sheet .sgroup header p')].find(x=>/recolour/.test(x.textContent));if(sub)sub.textContent='Add, rename and reorder.';
  go.onclick=()=>open(true);
  $('sbClose').onclick=$('sbBack').onclick=()=>open(false);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!wrap.hidden)open(false)});

  /* keep the count fresh whenever the list is redrawn */
  /* colours are fixed: show the dot, remove every way to change it */
  const lock=()=>{
    list.querySelectorAll('.srow').forEach(r=>{
      r.querySelectorAll('button.swatch').forEach(b=>{const d=document.createElement('span');d.className='swatch dot';d.setAttribute('aria-hidden','true');b.replaceWith(d)});
      r.querySelectorAll('.sacts button').forEach(b=>{if(b.textContent.trim()==='Colour')b.remove()});
      r.querySelectorAll('.palette').forEach(x=>x.remove());
    });
    const a=document.querySelector('#sheet .sgroup header p');
  };
  const prev=window.drawSettings;
  if(typeof prev==='function')window.drawSettings=function(){const r=prev.apply(this,arguments);try{count();lock()}catch(e){}return r};
})();
