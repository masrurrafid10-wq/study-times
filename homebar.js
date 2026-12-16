/* Home: Timer button sits next to a smaller exam-date card. */
(()=>{
  const card=document.getElementById('examCard');if(!card||document.getElementById('erow'))return;
  const row=document.createElement('div');row.id='erow';row.className='erow';
  card.parentNode.insertBefore(row,card);row.append(card);
  const b=document.createElement('button');b.type='button';b.id='goTimer';b.className='gotimer';
  b.setAttribute('aria-label','Timer');
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2 2M9 2h6"/></svg><span>Timer</span>';
  b.onclick=()=>{if(typeof go==='function')go('timer')};
  row.append(b);
  const st=document.createElement('style');
  st.textContent=`
.erow{display:flex;gap:10px;align-items:stretch;width:100%}
.erow .exam{flex:1 1 auto;min-width:0;width:auto;padding:9px 13px;gap:10px;border-radius:22px}
.erow .exam .n{font-size:1.55rem;min-width:1.6ch}
.erow .exam .t b{font-size:.86rem;line-height:1.25}
.erow .exam .t span{font-size:.72rem}
.erow .exam .more{display:none}
.erow .exam.empty{padding:9px 10px;font-size:.84rem}
.gotimer{flex:none;display:grid;place-items:center;align-content:center;gap:4px;width:78px;min-height:0;padding:8px 6px;border-radius:22px;border:1px solid rgba(255,255,255,.22);color:#fff;font:700 .74rem/1.1 var(--body,inherit);background:linear-gradient(135deg,#5f86ff,#9d5cff 55%,#ff6fae);box-shadow:0 12px 26px -10px rgba(150,110,255,.95),inset 0 1px 0 rgba(255,255,255,.4)}
.gotimer svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.gotimer:active{transform:scale(.95)}
`;
  document.head.append(st);
})();
