/* Study time sheet: just type hours / minutes, then Add or Remove. */
(()=>{
  const $=id=>document.getElementById(id);
  const H=$('adjH'),M=$('adjM'),add=$('adjAdd'),cut=$('adjCut');if(!H||!M||!add||!cut)return;
  let bn=false;try{bn=localStorage.getItem('rd_lang')==='bn'}catch(e){}
  const W=bn?{h:'ঘণ্টা',m:'মিনিট',add:'+ যোগ',cut:'− কমান',hs:'ঘণ্টা',ms:'মিনিট'}:{h:'hr',m:'min',add:'+ Add',cut:'− Remove',hs:'h',ms:'m'};
  const toEn=s=>String(s).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
  const num=i=>Math.max(0,Math.floor(+toEn(i.value)||0));
  const label=()=>{
    const h=num(H),m=num(M),t=(h?h+W.hs+' ':'')+(m?m+W.ms:'');
    const s=t.trim()?' '+t.trim():'';
    add.textContent='+';cut.textContent='−';
    add.setAttribute('aria-label',W.add.replace(/^[+−]\s*/,'')+s);cut.setAttribute('aria-label',W.cut.replace(/^[+−]\s*/,'')+s);
    add.title=add.getAttribute('aria-label');cut.title=cut.getAttribute('aria-label');
  };
  $('tiH').textContent=W.h;$('tiM').textContent=W.m;
  for(const i of [H,M]){
    i.addEventListener('input',()=>{if(i.value.length>4)i.value=i.value.slice(0,4);label()});
    i.addEventListener('focus',()=>setTimeout(()=>i.select&&i.select(),0));
    i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add.click()}});
  }
  /* labels follow what is typed; reset when the sheet opens or after a change */
  const refresh=()=>setTimeout(label,0);
  $('openAdj')&&$('openAdj').addEventListener('click',()=>{H.value=M.value='';refresh()});
  add.addEventListener('click',refresh);cut.addEventListener('click',refresh);
  label();setTimeout(label,300);
})();
