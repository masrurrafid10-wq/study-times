/* Messages tab in the bottom bar, right of Home. */
(()=>{
  const b=document.getElementById('navMsg');if(!b)return;
  b.onclick=()=>{
    const A=window.rdAcct,signed=!!(A&&A.user);
    if(signed&&window.rdChat)window.rdChat.list();
    else{const f=document.querySelector('nav [data-go=friends]');if(f)f.click()}
  };
  const st=document.createElement('style');
  st.textContent='#fMsg{display:none!important}';
  document.head.append(st);
})();
