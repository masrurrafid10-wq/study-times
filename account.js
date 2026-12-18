/* Account: Google sign-in (or explore without an account), profile, friends (requests sent from the Everyone list), weekly board, cheers, blocking, automatic cloud backup.
   Friends can read name, picture and study totals only; the full backup is readable by its owner.
   Everything that comes from other people is rendered as text. */
(()=>{
  const V='13.5.1';                      /* Firebase SDK version */
  const CFG=window.FIREBASE_CONFIG||{};
  const ON=!!(CFG.apiKey&&CFG.projectId&&CFG.authDomain&&CFG.appId);
  const $=id=>document.getElementById(id);
  const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const btn=(text,cls,fn)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};

  /* ---------- safe values ---------- */
  const okPhoto=p=>typeof p==='string'&&p.length<=40000&&(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p)||/^https:\/\/lh3\.googleusercontent\.com\/[A-Za-z0-9_=.\/-]+$/.test(p));
  const clean=(s,max=30)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f‎‏‪-‮⁦-⁩]/g,'').replace(/\s+/g,' ').trim().slice(0,max);
  const num=(v,max=1440)=>Math.min(max,Math.max(0,Math.floor(+v)||0));
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newCode=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(n=>ABC[n%32]).join('');
    const showCode=c=>c?c.slice(0,5)+'-'+c.slice(5):'';
  const pair=(a,b)=>a<b?a+'_'+b:b+'_'+a;

  /* ---------- my profile (kept on the device, mirrored online) ---------- */
  let P={name:'',desk:'',photo:'',code:'',share:true,backup:true};
  try{Object.assign(P,JSON.parse(ls.get('rd_prof'))||{})}catch(e){}
  const savP=()=>ls.set('rd_prof',JSON.stringify(P));
  const first=()=>clean(P.name).split(' ')[0];
  const desk=()=>clean(P.desk)||'My Study Times';
  window.rdDesk=desk;
  window.rdFirst=()=>first()||(ON?'':'Rafid');

  function avatar(node,photo,name){
    node.classList.add('av');node.replaceChildren();
    const letter=()=>{node.replaceChildren(el('span',Array.from(clean(name)||'?')[0].toUpperCase()))};
    if(!okPhoto(photo)){letter();return node}
    const i=new Image();i.alt='';i.referrerPolicy='no-referrer';i.onerror=letter;i.src=photo;node.append(i);return node;
  }
  function paintMe(){
    const d=desk();
    document.querySelector('#home .head.top h1').textContent=d;
    const hb=document.querySelector('#sheet .hero2 b');if(hb)hb.textContent=d;
    document.title=d;
    const m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(m)m.content=d;
    avatar($('meBtn'),P.photo,P.name||d);avatar($('pAv'),P.photo,P.name||d);
    if(document.activeElement!==$('pName'))$('pName').value=P.name;
    if(document.activeElement!==$('pDesk'))$('pDesk').value=P.desk;
    $('pDesk').placeholder=desk();
    $('pPhotoDel').hidden=!P.photo;
    $('pCode').textContent=showCode(P.code)||'…';
    $('pShare').checked=P.share!==false;$('pPub').checked=ls.get('rd_pub')!=='0';
    const g=document.querySelector('#home .head.top p');
    if(g&&window.rdGreet)window.rdGreet();
  }

  /* small square JPEG from a picked file or an image address */
  function square(src){return new Promise((res,rej)=>{
    const i=new Image();if(!src.startsWith('blob:')){i.crossOrigin='anonymous';i.referrerPolicy='no-referrer'}
    i.onload=()=>{try{
      const s=Math.min(i.naturalWidth,i.naturalHeight),c=document.createElement('canvas');c.width=c.height=144;
      const x=c.getContext('2d');x.fillStyle='#10142a';x.fillRect(0,0,144,144);
      x.drawImage(i,(i.naturalWidth-s)/2,(i.naturalHeight-s)/2,s,s,0,0,144,144);
      const d=c.toDataURL('image/jpeg',.82);okPhoto(d)?res(d):rej(new Error('big'));
    }catch(e){rej(e)}};
    i.onerror=rej;i.src=src;
  })}

  /* ---------- Firebase ---------- */
  let F=null,auth=null,db=null,user=null,loading=null;
  let friends=new Map(),incoming=[],outgoing=[],unsubs=[],lastSent='',lastAt=0,ready=false;
  let outTo=new Set(),blocked=[],cheers=[],cloud='off',found=null,bkAt=0,bkBusy=false;
  const cheered={};
  const load=()=>loading||(loading=(async()=>{
    const u=n=>'https://www.gstatic.com/firebasejs/'+V+'/firebase-'+n+'.js';
    const [a,b,c]=await Promise.all([import(u('app')),import(u('auth')),import(u('firestore'))]);
    F=Object.assign({},a,b,c);
    const app=F.initializeApp(CFG);auth=F.getAuth(app);
    try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
    F.onAuthStateChanged(auth,onUser);
  })().catch(e=>{loading=null;throw e}));
  const ref=(...p)=>F.doc(db,...p);

  /* ---------- sign-in gate: Google, or explore the app without an account ---------- */
  function gate(open,msg,atStart){
    const g=$('gate');g.hidden=!open;
    document.querySelectorAll('main,nav').forEach(n=>n.inert=open);
    document.body.classList.toggle('gated',open);
    if(msg!=null)$('gateMsg').textContent=msg;
    $('gateDesk').textContent=desk();
    if(open)$('gExplore').textContent=atStart?'Explore the app':'Not now';
  }
  async function start(){
    $('gGoogle').disabled=true;
    try{await load();$('gGoogle').disabled=false}
    catch(e){addEventListener('online',()=>{start()},{once:true});if(ls.get('rd_signed')==='1')status('Offline. Friends will return when you are connected.')}
  }
  async function openGate(atStart){
    gate(true,'',atStart===true);
    if(!auth){
      $('gGoogle').disabled=true;
      try{await load();$('gGoogle').disabled=false}
      catch(e){$('gateMsg').textContent='Connect to the internet to sign in.'}
    }
  }
  const GERR={'auth/network-request-failed':'No internet connection.','auth/too-many-requests':'Too many tries. Please wait a while and try again.','auth/operation-not-allowed':'Google sign-in is switched off in Firebase (Authentication > Sign-in method > Google).','auth/unauthorized-domain':'This web address is not yet allowed in Firebase (Authentication > Settings > Authorized domains).','auth/account-exists-with-different-credential':'That Google account is linked to another sign-in.','auth/internal-error':'Firebase had an internal error. Try again in a moment.'};
  const gMsg=e=>(e&&e.code in GERR?GERR[e.code]:'Sign-in did not finish. Try again.')+(e&&e.code&&!(e.code in GERR)?' ['+String(e.code).slice(0,40)+']':'');
  const gmail=()=>{const g=user&&user.providerData.find(x=>x.providerId==='google.com');return clean(g&&g.email||user&&user.email||'',60)};
  async function googleSignIn(){
    if(!auth||!F){$('gateMsg').textContent='Connect to the internet to sign in.';return}
    const gb=$('gGoogle');gb.disabled=true;$('gateMsg').textContent='';
    const prov=new F.GoogleAuthProvider();prov.setCustomParameters({prompt:'select_account'});
    /* first account on this phone keeps the history already here */
    if(!ls.get('rd_owner'))ls.set('rd_adopt','1');
    try{
      try{
        if(user&&!user.providerData.some(x=>x.providerId==='google.com')){
          await F.linkWithPopup(user,prov);          /* an older account keeps all its data */
          ls.del('rd_guest');gate(false);paintSigned();paintMe();
        }else await F.signInWithPopup(auth,prov);
      }catch(e){
        if(e&&e.code==='auth/credential-already-in-use'){
          const c=F.GoogleAuthProvider.credentialFromError(e);if(!c)throw e;
          ls.del('rd_adopt');await F.signInWithCredential(auth,c);
        }else throw e;
      }
    }catch(e){
      if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')){
        try{await F.signInWithRedirect(auth,prov);return}catch(x){e=x}
      }
      if(!e||!['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code)){console.warn(e);$('gateMsg').textContent=gMsg(e)}
    }
    gb.disabled=false;
  }

  function stopListening(){unsubs.forEach(f=>f());unsubs=[];friends.forEach(f=>f.un.forEach(x=>x()));friends=new Map();incoming=[];outgoing=[];blocked=[];cheers=[];outTo=new Set();ready=false;lastSent='';cloud='off';found=null;bkAt=0}
  async function onUser(u){
    stopListening();user=u;
    if(!u){ls.set('rd_signed','0');paintFriends();paintSigned();paintBackup();if(ON&&ls.get('rd_guest')!=='1')openGate(true);else gate(false);return}
    /* a different account on this phone gets its own local data */
    let owner=ls.get('rd_owner');
    /* a brand-new account made on this phone keeps the data already here; restoring a key switches to that key's data */
    if(owner&&owner!==u.uid&&ls.get('rd_adopt')==='1'){ls.set('rd_owner',u.uid);owner=u.uid}
    ls.del('rd_adopt');
    if(owner&&owner!==u.uid){
      if(ls.get('rd_swfail')){ls.del('rd_swfail');await F.signOut(auth);status('Not enough storage to switch accounts on this phone.');return}
      ls.set('rd_switch',u.uid);ls.set('rd_signed','1');location.reload();return;
    }
    ls.set('rd_owner',u.uid);ls.set('rd_signed','1');ls.del('rd_guest');
    gate(false);paintSigned();
    try{await syncProfile();ready=true;listen();publish(true);status('');checkBackup().catch(bkFail)}
    catch(e){console.warn(e);status(e&&e.code==='permission-denied'?'Online rules are not published yet. See the setup guide.':'Could not reach the server. It will retry when you reopen the app.')}
    paintMe();paintFriends();
  }
  const profileDoc=()=>({name:clean(P.name)||'Student',desk:clean(P.desk),photo:okPhoto(P.photo)?P.photo:'',code:P.code,share:P.share!==false,backup:true,at:F.serverTimestamp()});
  async function syncProfile(){
    const snap=await F.getDoc(ref('profiles',user.uid));
    if(snap.exists()){
      const d=snap.data();
      P={name:clean(d.name),desk:clean(d.desk),photo:okPhoto(d.photo)?d.photo:'',code:String(d.code||''),share:d.share!==false,backup:true};savP();
      if(!/^[A-HJ-NP-Z2-9]{10}$/.test(P.code)){          /* profile without a code (made by v68): give it one */
        P.code=newCode();
        const b=F.writeBatch(db);b.set(ref('codes',P.code),{uid:user.uid});b.set(ref('profiles',user.uid),profileDoc());await b.commit();savP();
      }
      return;
    }
    P.name=clean(user.displayName)||clean(P.name)||'Student';
    if(!P.photo&&okPhoto(user.photoURL))P.photo=user.photoURL;
    P.code=newCode();
    const b=F.writeBatch(db);b.set(ref('codes',P.code),{uid:user.uid});b.set(ref('profiles',user.uid),profileDoc());await b.commit();savP();
  }
  async function pushProfile(){
    savP();paintMe();paintFriends();
    if(!user||!ready)return;
    try{await F.setDoc(ref('profiles',user.uid),profileDoc());note('pMsg','Saved.')}catch(e){note('pMsg','Saved on this phone, but not online yet.')}
  }

  /* ---------- my daily total ---------- */
  function totals(){
    const today=iso(),live=S.day===new Date().toDateString();
    const min=live?num(total()):0,week={};
    for(let i=0;i<7;i++){const k=iso(-i),v=i?num(S.hist[k]):min;if(v)week[k]=v}
    return{day:today,min,week,live:!!cur()};
  }
  async function publish(force){
    if(!user||!ready||ls.get('rd_owner')!==user.uid)return;
    const t=totals();pubBoard(t,force);
    if(P.share===false)return;
    const sig=JSON.stringify(t),now=Date.now();
    if(!force){
      if(sig===lastSent&&!(t.live&&now-lastAt>110000))return;
      const changed=lastSent&&JSON.parse(lastSent).live!==t.live;
      if(!changed&&now-lastAt<20000)return;
    }
    lastSent=sig;lastAt=now;
    try{await F.setDoc(ref('stats',user.uid),Object.assign({},t,{at:F.serverTimestamp()}))}catch(e){lastSent=''}
  }

  /* ---------- Everyone list: name and totals only, nothing else ---------- */
  let lastB='',lastBAt=0,boardOff=false,boardNoPhoto=false;
  const weekKey=()=>{const w=weekDays();return w[w.length-1]};
  async function pubBoard(t,force){
    if(!user||!ready)return;
    const now=Date.now();
    if(ls.get('rd_pub')==='0'){if(!boardOff){try{await F.deleteDoc(ref('board',user.uid));boardOff=true}catch(e){}}return}
    boardOff=false;
    const wk=Math.floor(weekDays().reduce((s,k,i)=>s+num(i?S.hist[k]:t.min),0));
    const d={name:clean(P.name)||'Student',day:t.day,td:t.min,wkKey:weekKey(),wk:Math.min(wk,10080),live:!!t.live};
    if(!boardNoPhoto)d.photo=okPhoto(P.photo)&&P.photo.length<=15000?P.photo:'';
    const sig=JSON.stringify(d);
    if(!force){if(sig===lastB&&!(d.live&&now-lastBAt>110000))return;if(now-lastBAt<20000)return}
    lastB=sig;lastBAt=now;
    try{await F.setDoc(ref('board',user.uid),Object.assign({},d,{at:F.serverTimestamp()}))}catch(e){lastB='';if(e&&e.code==='permission-denied'&&'photo' in d){boardNoPhoto=true;delete d.photo;try{await F.setDoc(ref('board',user.uid),Object.assign({},d,{at:F.serverTimestamp()}))}catch(x){}}}
  }
  let evMode='day',evWrap=null,evTimer=0,evRows=[],evQ='',evSel=null;
  const T=(window.RD_LOC||'').startsWith('bn')?{every:'সবাই',today:'আজ',week:'এই সপ্তাহ',all:'সবাই',search:'নাম খুঁজুন',add:'যোগ করুন',sent:'পাঠানো হয়েছে',accept:'গ্রহণ',friends:'বন্ধু',blocked:'ব্লক',addf:'বন্ধু হিসেবে যোগ করুন',cancel:'অনুরোধ বাতিল',msg:'মেসেজ',decline:'প্রত্যাখ্যান',back:'পিছনে',tdy:'আজ',wk:'এই সপ্তাহ',youare:'আপনি',stu:'জন',wants:'আপনাকে অনুরোধ পাঠিয়েছে',none:'কাউকে পাওয়া যায়নি।',reqsent:'অনুরোধ পাঠানো হয়েছে'}:{every:'Everyone',today:'Today',week:'This week',all:'All',search:'Search by name',add:'Add',sent:'Sent',accept:'Accept',friends:'Friends',blocked:'Blocked',addf:'Add Friend',cancel:'Cancel request',msg:'Message',decline:'Decline',back:'Back',tdy:'Today',wk:'This week',youare:'You',stu:'students',wants:'sent you a request',none:'Nobody found.',reqsent:'Request sent'};
  /* how this person relates to me, live from the friend/request/block listeners */
  const sending=new Set();
  const rel=id=>{
    if(user&&id===user.uid)return'me';
    if(friends.has(id))return'friend';
    if(blocked.some(b=>b.who===id))return'blocked';
    if(incoming.some(r=>r.from===id))return'in';
    if(outgoing.some(r=>r.to===id)||sending.has(id))return'out';
    return'none';
  };
  function evBuild(){
    const st=document.createElement('style');
    st.textContent='.evwrap{position:fixed;inset:0;z-index:980;display:grid;align-items:end;justify-items:center}.evback{position:absolute;inset:0;background:rgba(3,5,14,.7);animation:evf .2s both}.evcard{position:relative;width:min(100%,520px);height:min(88vh,760px);display:flex;flex-direction:column;padding:20px 16px 0;border-radius:30px 30px 0 0;background:linear-gradient(170deg,#1b1e3d,#0c0f1f);border:1px solid var(--line2);box-shadow:0 -30px 80px -30px #000,inset 0 1px 0 rgba(255,255,255,.14);animation:evu .28s cubic-bezier(.2,.9,.25,1) both}@keyframes evf{from{opacity:0}}@keyframes evu{from{transform:translateY(24px);opacity:0}}.evhead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}.evhead h2{margin:0;font:800 1.5rem/1.1 var(--display);background:linear-gradient(90deg,#fff,#b9b2ff);-webkit-background-clip:text;background-clip:text;color:transparent}.evhead small{color:var(--mut)}.evx{position:static!important;flex:none}.evseg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;padding:4px;margin-bottom:10px;border-radius:999px;background:rgba(255,255,255,.07)}.evseg button{border:0;background:transparent;color:var(--mut);padding:9px 6px;min-height:0;border-radius:999px;font-weight:600;font-size:.85rem}.evseg button[aria-pressed=true]{background:#fff;color:#10142a}.evq{width:100%;min-height:44px;margin-bottom:10px;padding:0 16px;border-radius:999px;border:1px solid var(--line2);background:rgba(255,255,255,.07);color:var(--fg);font:500 16px var(--body)}.evlist{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:grid;gap:8px;align-content:start;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px));contain:content}.evrow{display:grid;grid-template-columns:28px 42px 1fr auto;align-items:center;gap:10px;padding:10px 12px;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid transparent;cursor:pointer;content-visibility:auto;contain-intrinsic-size:0 64px}.evrow:active{background:rgba(255,255,255,.09)}.evrow.me{background:linear-gradient(120deg,rgba(139,124,255,.3),rgba(23,183,201,.18));border-color:var(--line2)}.evrow .rk{text-align:center;font:700 .95rem var(--display);color:var(--mut)}.evrow .av{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:rgba(255,255,255,.1);font-weight:700}.evrow .av.on{box-shadow:0 0 0 2px #35e0a1}.evrow .nm{display:grid;gap:6px;min-width:0}.evrow .nm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.evrow .nm small{color:var(--mut);font-size:.74rem}.evrow .bar{height:5px;border-radius:9px;background:rgba(255,255,255,.08);overflow:hidden}.evrow .bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#7c8cff,#17b7c9)}.evact{min-height:36px;padding:0 14px;border-radius:999px;font:700 .78rem var(--body);border:1px solid var(--line2);background:rgba(255,255,255,.08);color:#fff;white-space:nowrap}.evact.go{background:var(--grad);border-color:transparent;box-shadow:0 8px 18px -8px rgba(139,124,255,.9)}.evact:disabled{opacity:.6}.evprof{display:grid;gap:14px;justify-items:center;text-align:center;padding:10px 4px calc(24px + env(safe-area-inset-bottom,0px));overflow-y:auto}.evprof .av{width:92px;height:92px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:rgba(255,255,255,.1);font:700 2rem var(--display)}.evprof h3{margin:0;font:700 1.35rem var(--display)}.evprof .stats2{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}.evprof .stats2 div{padding:12px;border-radius:18px;background:rgba(255,255,255,.06);display:grid;gap:2px}.evprof .stats2 b{font:700 1.15rem var(--display)}.evprof .stats2 span{font-size:.74rem;color:var(--mut)}.evprof .btns{display:grid;gap:8px;width:100%}.evprof .btns button{min-height:50px;border-radius:18px;font-weight:700}.evprof .btns .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.evlink{background:none;border:0;color:var(--cyan);font-weight:700;min-height:0;padding:4px 8px}';
    document.head.append(st);
    evWrap=el('div',null,'evwrap');evWrap.hidden=true;
    evWrap.innerHTML='<div class="evback"></div><section class="evcard" role="dialog" aria-modal="true" aria-label="'+T.every+'"><div class="evhead"><div><h2 id="evTitle">'+T.every+'</h2><small id="evSub"></small></div><button type="button" class="gclose evx" aria-label="Close">✕</button></div><div id="evMain" style="display:flex;flex-direction:column;flex:1;min-height:0"><div class="evseg"><button type="button" data-m="day">'+T.today+'</button><button type="button" data-m="week">'+T.week+'</button><button type="button" data-m="all">'+T.all+'</button></div><input class="evq" id="evQ" type="search" placeholder="'+T.search+'" aria-label="'+T.search+'" autocomplete="off" maxlength="30"><div class="evlist" id="evList"></div><p class="mut" id="evMsg" role="status"></p></div><div id="evProf" hidden style="flex:1;min-height:0;display:flex;flex-direction:column"></div></section>';
    document.body.append(evWrap);
    evWrap.querySelector('.evback').onclick=evWrap.querySelector('.evx').onclick=()=>{if(evSel){evSel=null;evShowProf()}else evClose()};
    evWrap.querySelectorAll('.evseg button').forEach(b=>b.onclick=()=>{evMode=b.dataset.m;evPaintSeg();evLoad()});
    $('evQ').oninput=e=>{evQ=clean(e.target.value).toLowerCase();evPaint()};
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!evWrap.hidden){if(evSel){evSel=null;evShowProf()}else evClose()}});
    document.addEventListener('rd:friends',()=>{if(evWrap&&!evWrap.hidden){clearTimeout(evBusy);evBusy=setTimeout(()=>{evPaint();if(evSel)evShowProf()},60)}});
  }
  let evBusy=0;
  const evPaintSeg=()=>evWrap.querySelectorAll('.evseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===evMode));
  const valOf=r=>evMode==='day'?r.td:r.wk;
  async function evLoad(){
    const msg=$('evMsg');
    if(!user||!ready){msg.textContent='Connect to the internet to see the list.';return}
    try{
      let q;
      if(evMode==='all')q=F.query(F.collection(db,'board'),F.orderBy('at','desc'),F.limit(100));
      else{const wk=evMode==='week';q=F.query(F.collection(db,'board'),F.where(wk?'wkKey':'day','==',wk?weekKey():iso()),F.limit(100))}
      const s=await F.getDocs(q),now=Date.now(),day=iso(),wkk=weekKey();
      evRows=s.docs.map(d=>{const x=d.data(),at=x.at&&x.at.toMillis?x.at.toMillis():0;return{id:d.id,name:clean(x.name)||'Student',td:x.day===day?num(x.td):0,wk:x.wkKey===wkk?num(x.wk,10080):0,live:!!x.live&&x.day===day&&now-at<240000,at}});
      evRows.forEach(r=>{if(r.id===(user&&user.uid)){r.td=evTodayMe();}});
      evPaint();
    }catch(e){console.warn(e);msg.textContent=e&&e.code==='permission-denied'?'Online rules are not published yet. See the setup guide.':'Could not load the list. Check your internet.'}
  }
  const evTodayMe=()=>num(total());
  function evActBtn(r,big){
    const k=rel(r.id);let b=null;
    const mk=(txt,cls,fn,dis)=>{const x=el('button',txt,(big?'':'evact ')+(cls||''));x.type='button';if(dis)x.disabled=true;x.onclick=e=>{e.stopPropagation();fn(x)};return x};
    if(k==='none')b=mk(big?T.addf:T.add,big?'main':'evact go',x=>{x.disabled=true;sendRequest(r.id,r.name).finally(()=>evPaint())});
    else if(k==='out')b=mk(big?T.cancel:T.sent,'',x=>{if(!big)return;const q=outgoing.find(o=>o.to===r.id);if(q)dropReq(q)},!big);
    else if(k==='in')b=mk(T.accept,big?'main':'evact go',()=>{const q=incoming.find(o=>o.from===r.id);if(q)accept(q)});
    else if(k==='friend')b=mk(big?T.msg:T.friends,'',()=>{evClose();window.rdChat&&window.rdChat.open(r.id)});
    else if(k==='blocked')b=mk(T.blocked,'',()=>{},true);
    return b;
  }
  function evPaint(){
    if(!evWrap)return;
    const list=$('evList'),msg=$('evMsg');
    let rows=evRows.filter(r=>!evQ||r.name.toLowerCase().includes(evQ));
    rows.forEach(r=>r.v=evMode==='day'?r.td:evMode==='week'?r.wk:r.wk);
    if(evMode==='all')rows.sort((a,b)=>b.at-a.at);
    else{rows=rows.filter(r=>r.v>0||r.id===(user&&user.uid));rows.sort((a,b)=>b.v-a.v||a.name.localeCompare(b.name))}
    rows.forEach((r,i)=>r.rank=i+1);
    const top=Math.max(1,...rows.map(r=>r.v));
    const frag=document.createDocumentFragment();
    rows.slice(0,100).forEach(r=>{
      const me=user&&r.id===user.uid,row=el('div',null,'evrow'+(me?' me':''));row.tabIndex=0;
      const medal=evMode!=='all'&&r.v>0&&r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:String(evMode==='all'?'':r.rank);
      const av=avatar(el('span'),'',r.name);if(r.live)av.classList.add('on');
      const nm=el('div',null,'nm'),bar=el('span',null,'bar'),fill=el('i');fill.style.width=(r.v/top*100)+'%';bar.append(fill);
      nm.append(el('b',me?r.name+' ('+T.youare+')':r.name),evMode==='all'?el('small',hm(r.wk)+' · '+T.wk):bar);
      row.append(el('span',medal,'rk'),av,nm);
      const side=el('div');side.style.cssText='display:grid;justify-items:end;gap:6px';
      if(evMode!=='all')side.append(el('b',hm(r.v)));
      if(!me){const b=evActBtn(r,false);if(b)side.append(b)}
      row.append(side);
      row.onclick=()=>{evSel=r;evShowProf()};row.onkeydown=e=>{if(e.key==='Enter')row.click()};
      frag.append(row);
    });
    list.replaceChildren(frag);
    $('evSub').textContent=rows.length+' '+T.stu;
    msg.textContent=ls.get('rd_pub')==='0'?'You are hidden. Turn on “Show me in Everyone” in Settings to join.':(rows.length?'':T.none);
  }
  function evShowProf(){
    const main=$('evMain'),pf=$('evProf');
    if(!evSel){pf.hidden=true;main.style.display='flex';$('evTitle').textContent=T.every;return}
    const r=evRows.find(x=>x.id===evSel.id)||evSel;
    main.style.display='none';pf.hidden=false;pf.replaceChildren();$('evTitle').textContent='';
    const w=el('div',null,'evprof');
    const bk=el('button','‹ '+T.back,'evlink');bk.type='button';bk.onclick=()=>{evSel=null;evShowProf()};bk.style.alignSelf='flex-start';
    const av=avatar(el('span'),'',r.name);if(r.live)av.style.boxShadow='0 0 0 3px #35e0a1';
    const s=el('div',null,'stats2'),a=el('div'),b=el('div');a.append(el('b',hm(r.td)),el('span',T.tdy));b.append(el('b',hm(r.wk)),el('span',T.wk));s.append(a,b);
    const btns=el('div',null,'btns'),k=rel(r.id);
    const main1=evActBtn(r,true);if(main1)btns.append(main1);
    if(k==='in'){const d=el('button',T.decline);d.type='button';d.onclick=()=>{const q=incoming.find(o=>o.from===r.id);if(q)decline(q)};btns.append(d)}
    w.append(av,el('h3',r.name));
    if(k==='in')w.append(el('small',r.name+' '+T.wants,'mut'));
    if(k==='out')w.append(el('small',T.reqsent,'mut'));
    w.append(s,btns);pf.append(bk,w);
  }
  function evOpen(){
    if(!evWrap)evBuild();
    if(!user){window.rdConnect&&window.rdConnect();return}
    evSel=null;evShowProf();evPaintSeg();evWrap.hidden=false;
    document.querySelectorAll('main,nav').forEach(n=>n.inert=true);
    evLoad();clearInterval(evTimer);evTimer=setInterval(()=>{if(!document.hidden&&!evSel)evLoad()},30000);
  }
  function evClose(){
    clearInterval(evTimer);evWrap.hidden=true;evSel=null;
    document.querySelectorAll('main,nav').forEach(n=>{if(!document.body.classList.contains('gated'))n.inert=false});
  }

  /* ---------- automatic cloud backup ----------
     Runs by itself: no button, no switch. A new or empty phone never overwrites the cloud copy,
     and signing in on a new phone brings everything back. */
  const snapshot=()=>{const c=Object.assign({},S,{run:null,secs:Object.assign({},S.secs)});if(cur())c.secs[cur().name]=Math.floor(secsOf(cur().name));return JSON.stringify(c)};
  const emptyPhone=()=>!Object.keys(S.hist||{}).length&&!Object.keys(S.log||{}).length&&!total()&&!(S.todos||[]).length&&!(S.exams||[]).length;
  async function pack(str){
    if(!window.CompressionStream)return{z:false,data:str};
    const bytes=new Uint8Array(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
    return{z:true,data:btoa(bin)};
  }
  async function unpack(d){
    if(!d.z)return String(d.data);
    const bytes=Uint8Array.from(atob(d.data),c=>c.charCodeAt(0));
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  const ours=rev=>rev===ls.get('rd_rev')||rev===ls.get('rd_pending');
  let dirty=false,lastRaw=ls.get('sathi'),lastChange=0,bkFails=0;
  const bkFail=e=>{console.warn(e);bkFails++;dirty=true;syncNote(e&&e.code==='permission-denied'?'Online rules are not up to date. Publish firestore.rules again.':'Offline. Your history will sync when you are back online.')};
  function syncNote(t){note('accSync',t)}
  async function checkBackup(){
    const d=await F.getDoc(ref('backups',user.uid));
    if(!d.exists()){cloud='ok';paintBackup();return upload(true)}
    const b=d.data();
    if(ours(b.rev)){ls.set('rd_rev',b.rev);found=b;cloud='ok';paintBackup();return upload(true)}
    found=b;
    if(emptyPhone())return useBackup();       /* new phone: bring everything back */
    cloud='ask';paintBackup();                /* two different histories: you choose once */
  }
  async function upload(force){
    if(!user||!ready||cloud!=='ok'||bkBusy||ls.get('rd_owner')!==user.uid)return;
    if(!force&&!dirty)return;
    const raw=ls.get('sathi'),str=snapshot(),now=Date.now();
    bkBusy=true;
    try{
      const d=await F.getDoc(ref('backups',user.uid));
      if(d.exists()&&!ours(d.data().rev)){found=d.data();cloud='ask';paintBackup();return}
      if(emptyPhone()&&d.exists()&&d.data().days>0){found=d.data();cloud='ask';paintBackup();return}
      const p=await pack(str);
      if(p.data.length>900000){syncNote('Your history is too large for one cloud backup.');dirty=false;return}
      const rev=newCode()+newCode();ls.set('rd_pending',rev);
      const doc={z:p.z,data:p.data,rev,days:Math.min(5000,Object.keys(S.hist||{}).length),mins:num(Object.values(S.hist||{}).reduce((a,b)=>a+(+b||0),0),1e8)};
      await F.setDoc(ref('backups',user.uid),Object.assign({},doc,{at:F.serverTimestamp()}));
      ls.set('rd_rev',rev);bkAt=now;bkFails=0;dirty=(ls.get('sathi')!==raw);found=Object.assign(doc,{at:{toMillis:()=>now}});paintBackup();
    }catch(e){bkFail(e)}
    finally{bkBusy=false}
  }
  /* notice changes cheaply (string compare, no re-encoding) and save shortly after the last one */
  function watchBackup(){
    const raw=ls.get('sathi');
    if(raw!==lastRaw){lastRaw=raw;dirty=true;lastChange=Date.now()}
    const now=Date.now();
    if(cur()&&now-bkAt>300000)dirty=true;     /* a running timer is saved every 5 minutes */
    if(dirty&&now-lastChange>=6000&&now-bkAt>=15000&&now-bkTry>=(bkFails?30000:0)){bkTry=now;upload(false)}
  }
  let bkTry=0;
  async function useBackup(){
    try{
      const b=found,str=await unpack(b),d=JSON.parse(str);
      if(!d||!Array.isArray(d.subs)||!d.subs.length)throw new Error('bad backup');
      const before=ls.get('sathi');if(before!==null)ls.set('rd_before',before);
      ls.set('rd_restore',str);
      if(ls.get('rd_restore')!==str){syncNote('Not enough space on this phone to restore.');return}
      ls.set('rd_rev',b.rev);location.reload();
    }catch(e){console.warn(e);cloud='ask';paintBackup();syncNote('That backup could not be opened. Nothing on this phone was changed.')}
  }
  function keepPhone(){ls.set('rd_rev',found.rev);cloud='ok';dirty=true;paintBackup();upload(true)}
  const when=b=>{const t=b&&b.at&&b.at.toMillis?b.at.toMillis():0;return t?new Date(t).toLocaleString(window.RD_LOC||'en',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'earlier'};
  function paintBackup(){
    const ask=$('bkHome');ask.replaceChildren();
    ask.hidden=!(user&&cloud==='ask'&&found);
    if(!ask.hidden){
      const t=el('div',null,'bkask'),a=el('div',null,'two');
      a.append(btn('Use the backup','main',useBackup),twice(btn('Keep this phone',''),'Tap again: backup is replaced',keepPhone));
      t.append(el('b','A saved copy of your history was found'),el('small','Saved '+when(found)+': '+num(found.days,5000)+' study days, '+hm(num(found.mins,1e8))+' in total.'),a);
      ask.append(t);
    }
    if(!user){syncNote('');return}
    syncNote(cloud==='ask'?'Waiting for your choice on the home screen.':found?'☁ Saved automatically · '+when(found):'☁ Your history is saved automatically.');
  }

  /* ---------- cheers ---------- */
  const SAY={clap:'sent you 👏',study:'says it is time to study 📚'};
  function popup(text){
    const t=el('div',text,'toast');document.body.append(t);
    requestAnimationFrame(()=>t.classList.add('show'));setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),700)},3600);
  }
  async function cheer(id,name,kind){
    if(!user||!ready){popup('You need to be online.');return}
    if(Date.now()-(cheered[id]||0)<60000){popup('Wait a minute before sending again.');return}
    cheered[id]=Date.now();
    try{await F.setDoc(ref('cheers',user.uid+'_'+id),{from:user.uid,to:id,kind,at:F.serverTimestamp()});popup('Sent to '+name)}
    catch(e){cheered[id]=0;popup('Could not send. Try again in a minute.')}
  }
  const ago=t=>{const m=Math.max(1,Math.floor((Date.now()-t)/6e4));return m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d'};
  const sentAt=c=>c.at&&c.at.toMillis?c.at.toMillis():0;
  const nameOf=id=>{const f=friends.get(id);return f&&f.p?clean(f.p.name):''};
  function announce(){
    let seen={};try{seen=JSON.parse(ls.get('rd_seen'))||{}}catch(e){}
    cheers.forEach(c=>{
      const t=sentAt(c),who=nameOf(c.from);
      if(!who||!SAY[c.kind]||t<=(seen[c.from]||0))return;
      seen[c.from]=t;
      if(Date.now()-t>864e5)return;
      const text=who+' '+SAY[c.kind];
      popup(text);
      if(document.hidden&&window.Notification&&Notification.permission==='granted')
        navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification(desk(),{body:text,icon:'icon-192.png',tag:'cheer-'+c.from}));
    });
    ls.set('rd_seen',JSON.stringify(seen));
  }

  /* a new friend request pops up once, even after a reload */
  function announceReq(){
    let seen=[];try{seen=JSON.parse(ls.get('rd_reqseen'))||[]}catch(e){}
    const fresh=incoming.filter(r=>!seen.includes(r.id));
    fresh.slice(0,3).forEach(r=>{
      const text=(clean(r.name)||'Someone')+' sent you a friend request';
      popup(text);
      if(document.hidden&&window.Notification&&Notification.permission==='granted')
        navigator.serviceWorker&&navigator.serviceWorker.getRegistration().then(g=>g&&g.showNotification(desk(),{body:text,icon:'icon-192.png',tag:'req-'+r.id}));
    });
    ls.set('rd_reqseen',JSON.stringify(incoming.map(r=>r.id).slice(-60)));
  }

  /* ---------- blocking ---------- */
  async function block(id,name){
    if(!user||!ready){note('frMsg','You need to be online.');return}
    try{
      const b=F.writeBatch(db);
      b.set(ref('blocks',user.uid+'_'+id),{by:user.uid,who:id,name:clean(name)||'Someone',at:F.serverTimestamp()});
      if(friends.has(id))b.delete(ref('friends',pair(user.uid,id)));
      incoming.filter(r=>r.from===id).concat(outgoing.filter(r=>r.to===id)).forEach(r=>b.delete(ref('requests',r.id)));
      await b.commit();dropCheers(id);note('frMsg','Blocked. They cannot see your time or send you requests.');
    }catch(e){note('frMsg','Could not block. Try again.')}
  }
  const unblock=id=>F.deleteDoc(ref('blocks',user.uid+'_'+id)).then(()=>note('frMsg','Unblocked. Add each other again to be friends.')).catch(()=>note('frMsg','Could not unblock.'));
  /* a cheer may not exist, so each delete is allowed to fail on its own */
  const dropCheers=id=>{[user.uid+'_'+id,id+'_'+user.uid].forEach(k=>F.deleteDoc(ref('cheers',k)).catch(()=>{}))};

  /* ---------- friends ---------- */
  function listen(){
    const fail=e=>{console.warn(e);status('Could not load friends. Check your connection.')};
    const Q=(c,f,op)=>F.query(F.collection(db,c),F.where(f,op,user.uid));
    let firstF=true;
    unsubs.push(F.onSnapshot(Q('friends','users','array-contains'),s=>{
      const ids=new Set(s.docs.map(d=>d.data().users.find(x=>x!==user.uid)).filter(Boolean));
      const wasOut=new Set(outTo);
      friends.forEach((f,id)=>{if(!ids.has(id)){f.un.forEach(x=>x());friends.delete(id)}});
      ids.forEach(id=>{
        if(friends.has(id))return;
        const f={id,p:null,s:null,un:[],fresh:!firstF&&wasOut.has(id)};friends.set(id,f);
        f.un.push(F.onSnapshot(ref('profiles',id),d=>{f.p=d.exists()?d.data():null;if(f.fresh&&f.p){f.fresh=false;popup(clean(f.p.name)+((window.RD_LOC||'').startsWith('bn')?' আপনার অনুরোধ গ্রহণ করেছে':' accepted your friend request'))}announce();paintFriends()},()=>{}));
        f.un.push(F.onSnapshot(ref('stats',id),d=>{f.s=d.exists()?d.data():null;paintFriends()},()=>{}));
      });
      firstF=false;paintFriends();
    },fail));
    unsubs.push(F.onSnapshot(Q('requests','to','=='),s=>{incoming=s.docs.map(d=>Object.assign({id:d.id},d.data()));announceReq();paintFriends()},fail));
    unsubs.push(F.onSnapshot(Q('requests','from','=='),s=>{outgoing=s.docs.map(d=>Object.assign({id:d.id},d.data()));outTo=new Set(outgoing.map(r=>r.to));paintFriends()},fail));
    unsubs.push(F.onSnapshot(Q('blocks','by','=='),s=>{blocked=s.docs.map(d=>d.data());paintFriends()},fail));
    unsubs.push(F.onSnapshot(Q('cheers','to','=='),s=>{cheers=s.docs.map(d=>d.data());announce();paintFriends()},fail));
  }
  /* friend request sent from the Everyone list: no codes involved */
  async function sendRequest(to,toName,code){
    if(!user||!ready){popup('You need to be online and signed in.');return}
    const bn=(window.RD_LOC||'').startsWith('bn');
    const say=(en,b)=>popup(bn?b:en);
    if(to===user.uid)return;
    if(blocked.some(b=>b.who===to)){say('You blocked this person. Unblock them first.','আপনি এঁকে ব্লক করেছেন। আগে আনব্লক করুন।');return}
    if(friends.has(to)){say('You are already friends.','আপনারা আগে থেকেই বন্ধু।');return}
    const back=incoming.find(r=>r.from===to);
    if(back){await accept(back);return}
    if(outgoing.some(r=>r.to===to)||sending.has(to)){say('You already sent a request.','অনুরোধ আগেই পাঠানো হয়েছে।');return}
    if(outgoing.length>=20){say('You have 20 requests waiting. Cancel some first.','২০টি অনুরোধ অপেক্ষায় আছে। কিছু বাতিল করুন।');return}
    if(friends.size>=50){say('You can have up to 50 friends.','সর্বোচ্চ ৫০ জন বন্ধু রাখা যায়।');return}
    sending.add(to);paintFriends(true);
    try{
      await F.setDoc(ref('requests',user.uid+'_'+to),Object.assign(Object.assign({from:user.uid,to,name:clean(P.name)||'Student',photo:okPhoto(P.photo)?P.photo:'',at:F.serverTimestamp()},code?{code}:{}),toName?{toName:clean(toName)}:{}));
      say('Friend request sent'+(toName?' to '+clean(toName):''),'বন্ধুত্বের অনুরোধ পাঠানো হয়েছে');return true;
    }catch(e){
      say(e&&e.code==='permission-denied'?'Could not send. This person may have declined recently, or is not available.':'Could not send the request. Try again.',e&&e.code==='permission-denied'?'পাঠানো যায়নি। তিনি সম্প্রতি প্রত্যাখ্যান করে থাকতে পারেন।':'অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।');
    }finally{sending.delete(to);paintFriends(true)}
    return false;
  }
  /* add by friend code (the code is still a way in, next to Everyone) */
  let adding=false;
  async function addFriend(){
    const code=$('frCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(!user||!ready){note('frMsg','You need to be online and signed in.');return}
    if(!/^[A-HJ-NP-Z2-9]{10}$/.test(code)){note('frMsg','A friend code has 10 letters and numbers.');return}
    if(code===P.code){note('frMsg','That is your own code.');return}
    if(adding)return;adding=true;
    try{
      const c=await F.getDoc(ref('codes',code));
      if(!c.exists()){note('frMsg','No one has that code. Check it and try again.');return}
      const to=c.data().uid;
      if(to===user.uid){note('frMsg','That is your own code.');return}
      if(blocked.some(b=>b.who===to)){note('frMsg','You blocked this person. Unblock them first.');return}
      if(friends.has(to)){note('frMsg','You are already friends.');return}
      if(outgoing.some(r=>r.to===to)){note('frMsg','You already sent a request.');return}
      if(await sendRequest(to,'',code)){$('frCode').value='';note('frMsg','Request sent. You will see each other once it is accepted.')}
    }catch(e){note('frMsg','Could not send the request. Try again.')}
    finally{adding=false}
  }
  async function accept(r){
    try{
      const b=F.writeBatch(db);
      b.set(ref('friends',pair(user.uid,r.from)),{users:[user.uid,r.from].sort(),at:F.serverTimestamp()});
      b.delete(ref('requests',r.id));
      const mine=outgoing.find(o=>o.to===r.from);if(mine)b.delete(ref('requests',mine.id));
      await b.commit();note('frMsg','You are now friends.');
    }catch(e){note('frMsg','Could not accept. The request may have been withdrawn.')}
  }
  const dropReq=r=>F.deleteDoc(ref('requests',r.id)).catch(()=>note('frMsg','Could not remove that request.'));
  /* decline: remove the request and remember it for 7 days so it cannot be repeated */
  async function decline(r){
    try{
      const b=F.writeBatch(db);
      b.delete(ref('requests',r.id));
      b.set(ref('declines',r.from+'_'+user.uid),{by:user.uid,who:r.from,at:F.serverTimestamp()});
      await b.commit();
    }catch(e){note('frMsg','Could not decline. Try again.')}
  }
  async function unfriend(id){
    try{
      const b=F.writeBatch(db);b.delete(ref('friends',pair(user.uid,id)));
      incoming.filter(r=>r.from===id).concat(outgoing.filter(r=>r.to===id)).forEach(r=>b.delete(ref('requests',r.id)));
      await b.commit();dropCheers(id);note('frMsg','Removed. You can no longer see each other’s time.');
    }catch(e){note('frMsg','Could not remove. Try again.')}
  }
  /* two taps for anything that cannot be undone */
  function twice(b,sure,fn){let t=0;const label=b.textContent;b.onclick=()=>{if(!t){b.textContent=sure;b.classList.add('armed');t=setTimeout(()=>{t=0;b.textContent=label;b.classList.remove('armed')},3200);return}clearTimeout(t);t=0;b.textContent=label;b.classList.remove('armed');fn()};return b}

  /* the week starts on Saturday */
  const weekDays=()=>{const n=(new Date().getDay()+1)%7,a=[];for(let i=0;i<=n;i++)a.push(iso(-i));return a};
  const view=f=>{
    const s=f.s,today=iso(),week=[];let sum=0;
    for(let i=6;i>=0;i--){const k=iso(-i);const v=s?num(k===s.day?s.min:s.week&&s.week[k]):0;week.push(v);sum+=v}
    const at=s&&s.at&&s.at.toMillis?s.at.toMillis():0;
    const wk=weekDays().reduce((a,k)=>a+(s?num(k===s.day?s.min:s.week&&s.week[k]):0),0);
    let streak=0;for(let i=6;i>=0;i--){if(week[i]>0)streak++;else if(i===6)continue;else break}
    return{streak,seen:at,wk,name:clean(f.p&&f.p.name)||'Friend',photo:f.p&&f.p.photo,hidden:!!(f.p&&f.p.share===false)||!s,
      today:s&&s.day===today?num(s.min):0,live:!!(s&&s.live&&Date.now()-at<200000),week,sum};
  };
  const frSheet=on=>{if(on){const b=document.querySelector('nav [data-go=friends]');b&&b.click();paintFriends(true)}};
  const openFriends=()=>frSheet(true);
  let lastPaint='';
  function paintFriends(again){
    document.dispatchEvent(new Event('rd:friends'));
    const list=[...friends.values()].map(f=>Object.assign({id:f.id},view(f))).sort((a,b)=>(b.live?1:0)-(a.live?1:0)||b.today-a.today||a.name.localeCompare(b.name));
    const mode=ls.get('rd_board')==='week'?'week':'day';
    const myWeek=weekDays().reduce((a,k,i)=>a+num(i?S.hist[k]:(S.day===new Date().toDateString()?total():0)),0);
    const todays=cheers.filter(c=>SAY[c.kind]&&nameOf(c.from)&&new Date(sentAt(c)).toDateString()===new Date().toDateString());
    const sig=JSON.stringify([!!user,list,incoming.map(r=>r.id),outgoing.map(r=>r.id),[...sending],P.name,P.photo,user?num(total()):0,mode,myWeek,blocked.map(b=>b.who),todays.map(c=>[c.from,c.kind,sentAt(c)])]);
    if(sig===lastPaint&&!again)return;lastPaint=sig;
    $('openFr').hidden=!user;$('frDot').hidden=!incoming.length;

    /* home card */
    const home=$('frBoard');home.replaceChildren();
    if(user){
      if(list.length){
        const c=el('div',null,'frcard'),head=el('div',null,'frtop'),seg=el('div',null,'seg');
        const title=el('b',mode==='week'?'Leaderboard':'Friends today','frh');
        [['day','Today'],['week','This week']].forEach(([k,label])=>{const b=btn(label,'',()=>{ls.set('rd_board',k);paintFriends()});b.setAttribute('aria-pressed',mode===k);seg.append(b)});
        head.append(title,seg);c.append(head);
        const val=r=>mode==='week'?r.wk:r.today;
        const rows=list.map(x=>Object.assign({},x)).concat({name:'You',photo:P.photo,today:num(total()),wk:myWeek,live:!!cur(),me:true})
          .sort((a,b)=>(a.hidden?1:0)-(b.hidden?1:0)||val(b)-val(a)||a.name.localeCompare(b.name));
        rows.forEach((r,i)=>r.rank=i+1);
        const top=Math.max(1,...rows.filter(r=>!r.hidden).map(val));
        let shown=rows.slice(0,5);if(!shown.some(r=>r.me))shown[4]=rows.find(r=>r.me);
        shown.forEach(r=>{
          const row=el('div',null,'frline'+(r.me?' me':''));
          const medal=mode==='week'&&!r.hidden&&val(r)>0&&r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:String(r.rank);
          const av=avatar(el('span'),r.photo,r.me?P.name:r.name);if(r.live)av.classList.add('on');
          const mid=el('span',null,'mid'),bar=el('span',null,'bar'),fill=el('i');fill.style.width=(r.hidden?0:val(r)/top*100)+'%';bar.append(fill);
          mid.append(el('span',r.name),bar);
          row.append(el('span',r.hidden?'':medal,'rank'),av,mid,el('b',r.hidden?'Hidden':hm(val(r))));
          
          c.append(row);
        });
        if(mode==='week')c.append(el('small','Counted from Saturday. Resets every week.','frnote'));
        todays.sort((a,b)=>sentAt(b)-sentAt(a)).slice(0,3).forEach(x=>c.append(el('small',nameOf(x.from)+' '+SAY[x.kind]+' · '+new Date(sentAt(x)).toLocaleTimeString(window.RD_LOC||'en',{hour:'numeric',minute:'2-digit'}),'cheerline')));
        home.append(c);
      }
    }

    /* friend lists: friends, requests and blocked each have their own panel */
    const box=$('frList'),rq=$('frReq')||box,bl=$('frBlk')||box;
    box.replaceChildren();if(rq!==box)rq.replaceChildren();if(bl!==box)bl.replaceChildren();
    const empty=(t,d)=>{const e=el('div',null,'fempty');e.append(el('b',t),el('span',d));return e};
    incoming.forEach(r=>{
      const row=el('div',null,'fr in');
      const t=el('div',null,'who');t.append(el('b',clean(r.name)||'Someone'),el('small','Wants to be your friend'));
      const a=el('div',null,'acts');a.append(btn('Accept','main',()=>accept(r)),btn('Decline','',()=>decline(r)),twice(btn('Block','rm'),'Tap again to block',()=>block(r.from,r.name)));
      row.append(avatar(el('span'),r.photo,r.name),t,a);rq.append(row);
    });
    list.forEach(x=>{
      const row=el('div',null,'fr');
      const t=el('div',null,'who');t.append(el('b',x.name),el('small',x.hidden?'Study time is hidden':x.live?'Studying now':'Last 7 days: '+hm(x.sum)));
      if(!x.hidden&&!x.live&&x.seen)t.append(el('small','Active '+ago(x.seen)+' ago','fseen'));
      if(!x.hidden&&x.streak>=2)t.append(el('small','🔥 '+x.streak+'-day streak','fseen'));
      if(x.live)t.classList.add('live');
      const day=el('div',null,'day');if(!x.hidden)day.append(el('b',hm(x.today)),el('small','today'));
      const bars=el('div',null,'spark');bars.setAttribute('aria-label','Last 7 days');
      const top=Math.max(1,...x.week);x.week.forEach(v=>{const i=el('i');i.style.height=Math.max(3,v/top*28)+'px';i.title=hm(v);bars.append(i)});
      const rm=twice(btn('Remove friend','rm'),'Tap again to remove',()=>unfriend(x.id));
      row.append(avatar(el('span'),x.photo,x.name),t,day);
      if(!x.hidden)row.append(bars);
      const acts=el('div',null,'acts');
      acts.append(btn('📚 Nudge','',()=>cheer(x.id,x.name,'study')));
      const low=el('div',null,'low');low.append(rm,twice(btn('Block','rm'),'Tap again to block',()=>block(x.id,x.name)));
      row.append(acts,low);box.append(row);
    });
    outgoing.forEach(r=>{
      const row=el('div',null,'fr out');
      const t=el('div',null,'who');t.append(el('b',clean(r.toName)||'Request sent'),el('small',r.code?'Waiting for code '+showCode(String(r.code)):'Request sent · waiting for a reply'));
      const a=el('div',null,'acts');a.append(btn('Cancel','',()=>dropReq(r)));
      row.append(el('span','…','av'),t,a);rq.append(row);
    });
    if(user&&!list.length)box.append(empty('No friends yet','Open Add to share your code, or open Everyone and tap Add Friend.'));
    if(user&&rq!==box&&!rq.children.length)rq.append(empty('No requests','Requests you send or receive show up here.'));
    if(user&&bl!==box&&!blocked.length)bl.append(empty('Nobody is blocked','People you block are listed here.'));
    if(user&&blocked.length){
      if(bl===box)box.append(el('p','Blocked','mut'));
      blocked.forEach(b=>{const row=el('div',null,'fr blk');row.append(avatar(el('span'),'',b.name),el('b',clean(b.name)||'Someone'),btn('Unblock','',()=>unblock(b.who)));bl.append(row)});
    }
  }

  /* ---------- settings ---------- */
  const note=(id,t)=>{const n=$(id);if(n)n.textContent=t;if(id==='pMsg'){const m=$('pMsg2');if(m)m.textContent=t}};
  const status=t=>note('accStatus',t);
  function paintSigned(){
    const on=!!user;
    $('accOnline').hidden=!on;$('frBody').hidden=!on;$('frOff').hidden=on;
    $('accOff').hidden=on;
    const msg=ON?'Sign in with Google to back up your history and study with friends.':'Online features are not set up yet. Add your Firebase details to firebase-config.js (see setup-guide.txt).';
    $('accOff').textContent=msg;$('frOff').textContent=ON?'Sign in with Google to add friends and see the leaderboard.':msg;
    $('accMail').textContent=on?gmail():'';
    $('accIn').hidden=!ON||on;$('frIn').hidden=on||!ON;
  }
  let codeToDel='';
  async function wipeOnline(){
    if(!user||!ready){note('pMsg','You need to be online.');return}
    try{
      const uid=user.uid,refs=[];
      friends.forEach((f,id)=>refs.push(ref('friends',pair(uid,id))));
      incoming.concat(outgoing).forEach(r=>refs.push(ref('requests',r.id)));
      const mine=(c,f)=>F.getDocs(F.query(F.collection(db,c),F.where(f,'==',uid))).then(q=>q.docs.map(d=>ref(c,d.id)));
      if(P.code)codeToDel=P.code;
      const more=(await Promise.all([mine('blocks','by'),mine('cheers','from'),mine('cheers','to'),mine('declines','by')])).flat();
      const msgs=[];
      for(const id of friends.keys()){const pid=pair(uid,id);const q=await F.getDocs(F.query(F.collection(db,'chats',pid,'msgs'),F.where('from','==',uid)));q.docs.forEach(d=>msgs.push(ref('chats',pid,'msgs',d.id)))}
      ready=false;stopListening();
      for(const r of msgs.concat(refs,more))await F.deleteDoc(r);
      await F.deleteDoc(ref('backups',uid));try{await F.deleteDoc(ref('board',uid))}catch(x){}
      ['rd_rev','rd_pending','rd_before','rd_seen'].forEach(ls.del);
      await F.deleteDoc(ref('stats',uid));
      if(codeToDel)await F.deleteDoc(ref('codes',codeToDel));
      await F.deleteDoc(ref('profiles',uid));
      ls.del('rd_prof');P={name:'',desk:'',photo:'',code:'',share:true,backup:true};
      ls.del('rd_key');await F.signOut(auth);paintMe();note('pMsg','Your online data was deleted. Study history is still on this phone.');
    }catch(e){ready=true;listen();note('pMsg','Could not delete everything. Try again.')}
  }

  $('openFr').onclick=openFriends;
  const on_=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};
  on_('fMsg',()=>window.rdChat&&window.rdChat.list());on_('fAll',()=>evOpen());
  on_('meBtn',()=>{window.rdSettingsTab&&window.rdSettingsTab('profGroup');const o=$('openSet');o&&o.click()});
  on_('gExplore',()=>{ls.set('rd_guest','1');const m=$('gateMsg');if(m)m.textContent='';gate(false)});
  const askIn=()=>{const c=$('closeSet'),f=$('closeFr');c&&c.click();f&&f.click();setTimeout(()=>openGate(false),260)};
  $('accIn').onclick=askIn;
  $('frIn').onclick=()=>{status('');openGate(false)};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('gate').hidden)gate(false)});
  $('gGoogle').onclick=googleSignIn;
  $('pPub').onchange=e=>{ls.set('rd_pub',e.target.checked?'1':'0');lastB='';if(user&&ready)publish(true)};
  $('pName').onchange=e=>{const v=clean(e.target.value);if(!v){e.target.value=P.name;return}P.name=v;pushProfile()};
  $('pDesk').onchange=e=>{P.desk=clean(e.target.value,24);e.target.value=P.desk;pushProfile()};
  $('pPhotoBtn').onclick=()=>$('pFile').click();
  $('pFile').onchange=async e=>{
    const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    if(!/^image\//.test(f.type)){note('pMsg','Choose a picture.');return}
    const u=URL.createObjectURL(f);
    try{P.photo=await square(u);note('pMsg','Picture updated.');await pushProfile()}catch(x){note('pMsg','That picture could not be read.')}
    finally{URL.revokeObjectURL(u)}
  };
  $('pPhotoDel').onclick=()=>{P.photo='';pushProfile()};
  $('pCopy').onclick=async()=>{if(!P.code)return;try{await navigator.clipboard.writeText(showCode(P.code));note('frMsg','Code copied.')}catch(e){note('frMsg','Press and hold the code to copy it.')}};
  twice($('pNew'),'Tap again: old code stops working',async()=>{
    if(!user||!ready)return;const old=P.code,code=newCode();
    try{const b=F.writeBatch(db);b.set(ref('codes',code),{uid:user.uid});if(old)b.delete(ref('codes',old));P.code=code;b.set(ref('profiles',user.uid),profileDoc());await b.commit();savP();note('frMsg','New code ready.')}
    catch(e){P.code=old;note('frMsg','Could not make a new code.')}
    paintMe();
  });
  $('frAdd').onsubmit=e=>{e.preventDefault();addFriend()};
  $('pShare').onchange=async e=>{
    P.share=e.target.checked;await pushProfile();
    if(!user||!ready)return;
    if(P.share)publish(true);else{lastSent='';try{await F.deleteDoc(ref('stats',user.uid))}catch(x){note('pMsg','Could not hide yet. Try again online.')}}
  };
  twice($('pOut'),'Tap again to sign out',async()=>{
    if(!auth)return;
    try{if(user&&ready&&P.share!==false){const t=totals();t.live=false;await F.setDoc(ref('stats',user.uid),Object.assign(t,{at:F.serverTimestamp()}))}}catch(e){}
    ls.del('rd_guest');closeSheet();await F.signOut(auth);
  });
  twice($('pWipe'),'Tap again to delete for good',wipeOnline);
  const closeSheet=()=>$('closeSet').click();
  $('openSet').addEventListener('click',()=>{note('pMsg','');note('frMsg','');paintMe();paintBackup()});

  setInterval(()=>{if(document.hidden)return;publish(false);watchBackup();paintFriends()},8000);
  const flush=()=>{publish(false);watchBackup();if(ls.get('sathi')!==lastRaw||dirty){lastRaw=ls.get('sathi');dirty=true;upload(false)}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else{publish(false);paintFriends()}});
  addEventListener('pagehide',flush);addEventListener('online',()=>{dirty=true;bkTry=0;upload(false)});
  /* a running timer starting or stopping is shared straight away */
  let ckT=0;document.addEventListener('click',()=>{clearTimeout(ckT);ckT=setTimeout(()=>{publish(false);paintFriends()},900)},{passive:true});

  window.rdSignIn=()=>openGate(false);window.rdConnect=()=>openGate(false);window.rdEveryone=evOpen;
  window.rdAcct={get F(){return F},get db(){return db},get user(){return user},get ready(){return ready},get me(){return P},friends:()=>friends,pair,clean,avatar,okPhoto,popup,desk};
  paintMe();paintSigned();paintFriends();paintBackup();
  gate(false);
  if(ON)start();
  if(ON&&ls.get('rd_signed')!=='1'&&ls.get('rd_guest')!=='1')openGate(true)
})();
