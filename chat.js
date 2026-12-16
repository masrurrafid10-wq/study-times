/* Messages: one-to-one chats between friends. Text only, rendered as text. */
(()=>{
  const $=id=>document.getElementById(id);
  const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
  const A=()=>window.rdAcct;
  const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  const T0=Date.now();
  const MAX=1000,KEEP=60,EDIT_MS=15*60000,EDIT_MAX=5;
  const BN=String(window.RD_LOC||'').startsWith('bn');
  const TX=BN?{edit:'এডিট',editing:'মেসেজ এডিট করছেন',left:'বাকি',edited:'এডিটেড',del:'সবার জন্য ডিলিট',sure:'আবার চাপুন',save:'সেভ',late:'এডিটের সময় শেষ (১৫ মিনিট)।',max:'৫ বার এডিট হয়ে গেছে।',fail:'এডিট করা যায়নি।',same:'কিছু বদলায়নি।'}
    :{edit:'Edit',editing:'Editing message',left:'left',edited:'Edited',del:'Delete for everyone',sure:'Tap again',save:'Save',late:'Edit time is over (15 minutes).',max:'This message was edited 5 times.',fail:'Could not edit.',same:'Nothing changed.'};

  /* ---------- markup ---------- */
  const st=el('style');st.textContent=`
#chat{position:fixed;inset:0;z-index:975;display:grid;grid-template-rows:auto 1fr;overflow:hidden;
  background:radial-gradient(80% 40% at 10% 0%,rgba(76,112,255,.42),transparent 70%),radial-gradient(75% 40% at 105% 30%,rgba(176,75,255,.32),transparent 70%),radial-gradient(90% 40% at 30% 108%,rgba(23,183,201,.26),transparent 70%),#070818;
  transform:translateY(24px);opacity:0;transition:transform .28s var(--ease),opacity .2s}
#chat.on{transform:none;opacity:1}
#chat .ctop{display:flex;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 12px;background:linear-gradient(180deg,rgba(24,28,58,.9),rgba(14,16,34,.78));-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);border-bottom:1px solid var(--line);z-index:3}
#chat .ctop h2{font:700 1.2rem/1.2 var(--display);margin:0;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#chat .ctop small{display:block;font:500 .72rem/1.3 var(--body);color:var(--mut);letter-spacing:0}
#chat .cbtn{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;display:grid;place-items:center;flex:none}
#chat .cbtn svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#chat .ctop .av{width:42px;height:42px;font-size:1rem}
#chat .pane{position:relative;display:grid;min-height:0;grid-template-rows:1fr auto}
#chat .pane[hidden]{display:none}
#chat .scroll{overflow-y:auto;overscroll-behavior:contain;padding:14px 14px 10px;display:flex;flex-direction:column;gap:3px;}
#chat .conv{display:grid;gap:8px;align-content:start}
#chat .crow{all:unset;box-sizing:border-box;display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:12px;border-radius:22px;cursor:pointer;background:linear-gradient(165deg,rgba(255,255,255,.07),rgba(255,255,255,.025));border:1px solid var(--line);transition:transform .25s var(--ease),background .3s}
#chat .crow:active{transform:scale(.985)}#chat .crow:focus-visible{outline:2px solid var(--cyan)}
#chat .crow .av{width:48px;height:48px}
#chat .crow .tx{display:grid;gap:2px;min-width:0}#chat .crow b{font:700 1rem/1.3 var(--display);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#chat .crow small{color:var(--mut);font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#chat .crow.un small{color:var(--fg);font-weight:600}
#chat .crow .meta{display:grid;justify-items:end;gap:6px;font-size:.7rem;color:var(--mut)}
#chat .badge{min-width:22px;height:22px;padding:0 7px;border-radius:999px;display:grid;place-items:center;font:700 .72rem/1 var(--display);color:#fff;background:var(--grad);box-shadow:0 6px 16px -6px rgba(139,124,255,.9)}
#chat .none{text-align:center;color:var(--mut);padding:40px 20px;display:grid;gap:8px;justify-items:center}
#chat .none svg{width:56px;height:56px;fill:none;stroke:var(--mut);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;opacity:.7}
#chat .day{align-self:center;margin:14px 0 8px;padding:5px 14px;border-radius:999px;font-size:.72rem;font-weight:600;color:var(--mut);background:rgba(255,255,255,.07);border:1px solid var(--line)}
#chat .m{display:flex;flex-direction:column;max-width:82%;margin-top:6px}
#chat .m.cont{margin-top:0}
#chat .m.me{align-self:flex-end;align-items:flex-end}#chat .m.them{align-self:flex-start;align-items:flex-start}
#chat .bub{position:relative;padding:9px 13px 7px;border-radius:20px;font:500 1rem/1.5 var(--body);overflow-wrap:anywhere;white-space:pre-wrap;text-align:left;cursor:pointer;-webkit-user-select:text;user-select:text;transition:transform .2s var(--ease),filter .2s}
#chat .bub:active{transform:scale(.985)}
#chat .me .bub{color:#fff;background:linear-gradient(135deg,#5f86ff,#9d5cff 60%,#d45fd0);border-bottom-right-radius:7px;box-shadow:0 12px 26px -14px rgba(139,100,255,.95),inset 0 1px 0 rgba(255,255,255,.3)}
#chat .them .bub{background:linear-gradient(165deg,rgba(255,255,255,.12),rgba(255,255,255,.05));border:1px solid var(--line2);border-bottom-left-radius:7px;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 10px 24px -16px #000;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
#chat .me.cont .bub{border-top-right-radius:7px}#chat .them.cont .bub{border-top-left-radius:7px}
#chat .bub time{display:block;margin-top:2px;text-align:right;font:600 .66rem/1.3 var(--body);opacity:.65;white-space:nowrap}
#chat .bub.pend{opacity:.7}
#chat .quote{display:grid;gap:1px;margin:0 0 6px;padding:6px 10px;border-radius:12px;border-left:3px solid var(--cyan);background:rgba(0,0,0,.24);font-size:.8rem;line-height:1.4;cursor:pointer}
#chat .quote b{font:700 .72rem/1.3 var(--display);color:var(--cyan)}#chat .quote span{opacity:.85;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#chat .acts{display:flex;gap:6px;margin:5px 0 2px;animation:cin .25s var(--ease)}
#chat .acts button{min-height:34px;padding:0 13px;border-radius:999px;font-size:.78rem;font-weight:700}
#chat .acts button.danger{color:#ff9db4}
#chat .acts button.armed{background:rgba(255,80,120,.28);border-color:rgba(255,100,140,.6);color:#fff}
#chat .m.in{animation:cin .22s var(--ease)}
#chat .m.flash .bub{filter:brightness(1.5)}
@keyframes cin{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
#chat .bar{padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));display:grid;gap:8px;background:linear-gradient(0deg,rgba(10,12,26,.92),rgba(10,12,26,.5));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}
#chat .rep{display:flex;gap:10px;align-items:center;padding:8px 8px 8px 14px;border-radius:18px;background:rgba(255,255,255,.07);border:1px solid var(--line);border-left:3px solid var(--cyan);animation:cin .25s var(--ease)}
#chat .rep[hidden]{display:none}
#chat .rep div{display:grid;flex:1;min-width:0}#chat .rep b{font:700 .74rem/1.3 var(--display);color:var(--cyan)}
#chat .rep span{font-size:.82rem;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#chat .rep button{width:34px;height:34px;min-height:0;padding:0;border-radius:50%}
#chat .row{display:flex;gap:10px;align-items:flex-end}
#chat textarea{flex:1;min-height:48px;max-height:132px;resize:none;padding:12px 16px;border-radius:24px;font:500 16px/1.45 var(--body);color:var(--fg);background:rgba(255,255,255,.08);border:1px solid var(--line2);-webkit-user-select:text;user-select:text}
#chat textarea:focus{outline:2px solid rgba(77,225,232,.6);outline-offset:0}
#chat .send{width:48px;height:48px;min-height:0;padding:0;border-radius:50%;border:0;flex:none;display:grid;place-items:center;background:linear-gradient(135deg,#5f86ff,#9d5cff 60%,#ff6fae);box-shadow:0 12px 26px -10px rgba(150,110,255,.95),inset 0 1px 0 rgba(255,255,255,.45);transition:transform .25s var(--ease),opacity .3s}
#chat .send:active{transform:scale(.9)}#chat .send:disabled{opacity:.4;transform:none}
#chat .send svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;margin-left:-2px}
#chat .jump{position:absolute;right:16px;bottom:calc(var(--bar,90px) + 12px);width:42px;height:42px;min-height:0;padding:0;border-radius:50%;z-index:2}
#chat .jump[hidden]{display:none}
@media (prefers-reduced-motion:reduce){#chat,#chat .m.in,#chat .acts,#chat .rep{animation:none;transition:none}#chat .scroll{scroll-behavior:auto}}
`;
  document.head.append(st);
  const ic=(d)=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
  const root=el('div');root.id='chat';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Messages');
  root.innerHTML='<div class="ctop"><button type="button" class="cbtn" id="cBack" aria-label="Back">'+ic('<path d="M15 5l-7 7 7 7"/>')+'</button><span id="cAv"></span><h2 id="cTitle">Messages</h2></div>'+
  '<div class="pane" id="pList"><div class="scroll conv" id="cList"></div></div>'+
  '<div class="pane" id="pChat" hidden><div class="scroll" id="cMsgs" aria-live="polite"></div><button type="button" class="cbtn jump" id="cJump" aria-label="Latest messages" hidden>'+ic('<path d="M6 9l6 6 6-6"/>')+'</button>'+
  '<div class="bar" id="cBar"><div class="rep" id="cRep" hidden><div><b id="cRepN"></b><span id="cRepT"></span></div><button type="button" id="cRepX" aria-label="Cancel reply">'+ic('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></div>'+
  '<div class="row"><textarea id="cText" rows="1" maxlength="'+MAX+'" placeholder="Message" aria-label="Message"></textarea><button type="button" class="send" id="cSend" aria-label="Send" disabled>'+ic('<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>')+'</button></div></div></div>';
  document.body.append(root);

  /* ---------- state ---------- */
  const chats=new Map();            /* friendId -> {pid,un,msgs,primed,seen:Set} */
  let openId=null,replyTo=null,editing=null,tapped='',unread=0,lastSend=0,drawn=new Set(),lastSig='',expT=0;
  let readMap={};try{readMap=JSON.parse(ls.get('rd_read'))||{}}catch(e){}
  const setRead=(pid,t)=>{if(t>(readMap[pid]||0)){readMap[pid]=t;ls.set('rd_read',JSON.stringify(readMap))}};
  const ms=d=>{const a=d&&d.at;return a&&a.toMillis?a.toMillis():Date.now()};
  const who=id=>{const f=A().friends().get(id);return{name:(f&&f.p&&A().clean(f.p.name))||'Friend',photo:f&&f.p&&f.p.photo}};
  const clip=(s,n)=>Array.from(String(s)).slice(0,n).join('');
  const fmtT=t=>new Date(t).toLocaleTimeString(window.RD_LOC||'en',{hour:'numeric',minute:'2-digit'});
  const dayKey=t=>new Date(t).toDateString();
  const dayName=t=>{const d=new Date(t),n=new Date();if(d.toDateString()===n.toDateString())return'Today';n.setDate(n.getDate()-1);if(d.toDateString()===n.toDateString())return'Yesterday';return d.toLocaleDateString(window.RD_LOC||'en',{weekday:'long',day:'numeric',month:'short'})};
  const unreadOf=c=>c.msgs.filter(m=>m.from!==A().user.uid&&m.at>(readMap[c.pid]||0)).length;

  function totalUnread(){
    let n=0;chats.forEach(c=>{n+=unreadOf(c)});unread=n;window.rdUnread=n>0;
    const nb=document.getElementById('navBadge');if(nb){nb.hidden=!n;nb.textContent=n>99?'99+':String(n)}
    const fb=document.getElementById('fMsgBadge');if(fb){fb.hidden=!n;fb.textContent=n>99?'99+':String(n)}
    if(window.rdMenuDot)window.rdMenuDot();
  }

  /* ---------- listeners ---------- */
  function sync(){
    const a=A();if(!a)return;
    if(!a.user||!a.ready){if(!a.user){chats.forEach(c=>c.un());chats.clear();if(!root.hidden)closeAll();totalUnread()}return}
    const fr=a.friends();
    chats.forEach((c,id)=>{if(!fr.has(id)){c.un();chats.delete(id);if(openId===id)closeAll()}});
    fr.forEach((f,id)=>{
      if(chats.has(id))return;
      const F=a.F,pid=a.pair(a.user.uid,id),c={pid,msgs:[],primed:false,seen:new Set(),un:()=>{}};chats.set(id,c);
      const q=F.query(F.collection(a.db,'chats',pid,'msgs'),F.orderBy('at','desc'),F.limit(KEEP));
      c.un=F.onSnapshot(q,s=>{
        const next=s.docs.map(d=>{const v=d.data({serverTimestamps:'estimate'});return{id:d.id,from:String(v.from),text:String(v.text||''),reply:v.reply&&typeof v.reply==='object'?v.reply:null,ec:Math.min(EDIT_MAX,Math.max(0,+v.ec||0)),at:ms(v)}}).sort((x,y)=>x.at-y.at||x.id.localeCompare(y.id));
        const fresh=c.primed?next.filter(m=>!c.seen.has(m.id)&&m.from!==a.user.uid&&m.at>=T0-5000):[];
        c.msgs=next;next.forEach(m=>c.seen.add(m.id));c.primed=true;
        if(openId===id){setRead(pid,Math.max(0,...next.map(m=>m.at)));if(editing&&!next.some(m=>m.id===editing.id))cancelEdit();drawChat()}
        else fresh.slice(-1).forEach(m=>{
          const w=who(id);a.popup(w.name+': '+clip(m.text,60));
          if(document.hidden&&window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)
            navigator.serviceWorker.getRegistration().then(r=>r&&r.showNotification(w.name,{body:clip(m.text,100),icon:'icon-192.png',tag:'msg-'+id}));
        });
        totalUnread();if(!root.hidden&&!openId)drawList();
      },()=>{});
    });
    totalUnread();if(!root.hidden&&!openId)drawList();
  }

  /* ---------- screens ---------- */
  function show(chat){$('pList').hidden=chat;$('pChat').hidden=!chat}
  function drawList(){
    const box=$('cList');box.replaceChildren();
    $('cTitle').replaceChildren(document.createTextNode('Messages'));$('cAv').replaceChildren();
    const rows=[...chats.entries()].map(([id,c])=>({id,c,w:who(id),last:c.msgs[c.msgs.length-1]}))
      .sort((a,b)=>(b.last?b.last.at:0)-(a.last?a.last.at:0)||a.w.name.localeCompare(b.w.name));
    if(!rows.length){
      const n=el('div',null,'none');n.innerHTML=ic('<path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.800A8 8 0 1 1 21 12z"/>');
      n.append(el('b','No chats yet'),el('span','Add a friend, then say hello.'));box.append(n);return;
    }
    rows.forEach(({id,c,w,last})=>{
      const r=el('button',null,'crow');r.type='button';const u=unreadOf(c);if(u)r.classList.add('un');
      const tx=el('span',null,'tx');
      tx.append(el('b',w.name),el('small',last?(last.from===A().user.uid?'You: ':'')+clip(last.text.replace(/\s+/g,' '),60):'Say hello'));
      const meta=el('span',null,'meta');meta.append(el('span',last?(dayKey(last.at)===dayKey(Date.now())?fmtT(last.at):dayName(last.at).split(',')[0]):''));
      if(u)meta.append(el('span',u>99?'99+':String(u),'badge'));
      r.append(A().avatar(el('span'),w.photo,w.name),tx,meta);r.onclick=()=>openChat(id);box.append(r);
    });
  }
  function drawChat(){
    const c=chats.get(openId);if(!c)return;
    const box=$('cMsgs'),near=box.scrollHeight-box.scrollTop-box.clientHeight<140,me=A().user.uid;
    const sig=openId+'|'+tapped+'|'+(editing?editing.id:'')+'|'+c.msgs.map(m=>m.id+':'+m.ec+':'+m.text.length+':'+m.at).join(',');
    if(sig===lastSig&&box.childElementCount)return;lastSig=sig;
    const keep=box.scrollTop;box.replaceChildren();
    if(!c.msgs.length){const n=el('div',null,'none');n.innerHTML=ic('<path d="M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.800A8 8 0 1 1 21 12z"/>');n.append(el('b','Say hello'),el('span','Messages here are only between you and '+who(openId).name+'.'));box.append(n);drawn=new Set();return}
    let prev=null,fresh=false;const now=new Set();
    c.msgs.forEach(m=>{
      if(!prev||dayKey(prev.at)!==dayKey(m.at))box.append(el('div',dayName(m.at),'day'));
      const cont=prev&&prev.from===m.from&&dayKey(prev.at)===dayKey(m.at)&&m.at-prev.at<300000;
      const w=el('div',null,'m '+(m.from===me?'me':'them')+(cont?' cont':''));w.dataset.id=m.id;
      if(!drawn.has(m.id)&&drawn.size)w.classList.add('in');if(!drawn.has(m.id)&&m.from===me)fresh=true;
      const b=el('div',null,'bub');
      if(m.reply&&m.reply.text){
        const q=el('div',null,'quote');q.append(el('b',A().clean(m.reply.name)||'Message'),el('span',A().clean(m.reply.text,80)));
        q.onclick=e=>{e.stopPropagation();const t=box.querySelector('.m[data-id="'+CSS.escape(String(m.reply.id))+'"]');if(t){t.scrollIntoView({block:'center',behavior:'smooth'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),700)}};
        b.append(q);
      }
      b.append(document.createTextNode(m.text));
      {const tm=el('time',(m.ec?TX.edited+' · ':'')+fmtT(m.at));b.append(tm)}
      b.tabIndex=0;b.onclick=()=>{tapped=tapped===m.id?'':m.id;drawChat()};
      b.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();b.click()}};
      w.append(b);
      if(tapped===m.id){
        const a=el('div',null,'acts');
        const k=(t,fn,cls)=>{const x=el('button',t,cls);x.type='button';x.onclick=e=>{e.stopPropagation();fn(x)};a.append(x);return x};
        k('Reply',()=>{setReply(m);tapped='';drawChat();$('cText').focus()});
        k('Copy',async()=>{try{await navigator.clipboard.writeText(m.text);A().popup('Copied')}catch(e){A().popup('Could not copy')}tapped='';drawChat()});
        if(m.from===me){
          if(canEdit(m)){k(TX.edit+' · '+(EDIT_MAX-m.ec)+' '+TX.left,()=>startEdit(m));clearTimeout(expT);expT=setTimeout(()=>{lastSig='';if(openId)drawChat()},Math.max(500,EDIT_MS-(Date.now()-m.at)+400))}
          let t=0;const lab=TX.del;k(lab,x=>{if(!t){x.textContent=TX.sure;x.classList.add('armed');t=setTimeout(()=>{t=0;x.textContent=lab;x.classList.remove('armed')},3000);return}clearTimeout(t);remove(m)},'danger')}
        w.append(a);
      }
      box.append(w);
      now.add(m.id);prev=m;
    });
    drawn=now;
    if(near||fresh)requestAnimationFrame(()=>{box.scrollTop=box.scrollHeight});else box.scrollTop=keep;
    totalUnread();
  }
  const canEdit=m=>Date.now()-m.at<EDIT_MS&&(m.ec||0)<EDIT_MAX;
  function startEdit(m){
    editing={id:m.id,text:m.text};tapped='';clearReply();lastSig='';
    $('cRep').hidden=false;$('cRepN').textContent=TX.editing+' · '+(EDIT_MAX-m.ec)+' '+TX.left;$('cRepT').textContent=clip(m.text.replace(/\s+/g,' '),80);
    const t=$('cText');t.value=m.text;grow();drawChat();t.focus();
  }
  function cancelEdit(){if(!editing)return;editing=null;$('cText').value='';grow();$('cRep').hidden=true;lastSig='';bar()}
  async function saveEdit(){
    const a=A(),c=chats.get(openId),t=$('cText').value.replace(/\s+$/,'').slice(0,MAX);
    if(!editing||!c)return;
    const m=c.msgs.find(x=>x.id===editing.id);
    if(!m){cancelEdit();return}
    if(!t.trim())return;
    if(t===m.text){a.popup(TX.same);cancelEdit();return}
    if(!canEdit(m)){a.popup((m.ec||0)>=EDIT_MAX?TX.max:TX.late);cancelEdit();return}
    if(!a.user||!a.ready){a.popup('You need to be online.');return}
    const id=m.id;
    try{
      await a.F.updateDoc(a.F.doc(a.db,'chats',c.pid,'msgs',id),{text:t,ec:(m.ec||0)+1,eat:a.F.serverTimestamp()});
      editing=null;$('cText').value='';grow();$('cRep').hidden=true;lastSig='';bar();
    }catch(e){a.popup(e&&e.code==='permission-denied'?TX.late:TX.fail)}
  }
  function setReply(m){cancelEdit();replyTo={id:m.id,text:clip(m.text.replace(/\s+/g,' '),80),name:m.from===A().user.uid?'You':who(openId).name};$('cRep').hidden=false;$('cRepN').textContent=replyTo.name;$('cRepT').textContent=replyTo.text;bar()}
  function clearReply(){replyTo=null;$('cRep').hidden=true;bar()}
  const bar=()=>requestAnimationFrame(()=>$('pChat').style.setProperty('--bar',$('cBar').offsetHeight+'px'));

  async function send(){
    const a=A(),t=$('cText').value.replace(/\s+$/,'').slice(0,MAX);
    if(!t.trim()||!openId)return;
    if(editing){saveEdit();return}
    if(!a.user||!a.ready){a.popup('You need to be online.');return}
    if(Date.now()-lastSend<400)return;lastSend=Date.now();
    const c=chats.get(openId),data={from:a.user.uid,text:t,at:a.F.serverTimestamp()};
    if(replyTo)data.reply={id:replyTo.id,text:replyTo.text,name:A().clean(replyTo.name)};
    $('cText').value='';grow();clearReply();
    try{await a.F.addDoc(a.F.collection(a.db,'chats',c.pid,'msgs'),data)}
    catch(e){$('cText').value=t;grow();a.popup('Could not send. Check your connection.')}
  }
  async function remove(m){
    const a=A(),c=chats.get(openId);tapped='';
    try{await a.F.deleteDoc(a.F.doc(a.db,'chats',c.pid,'msgs',m.id))}catch(e){a.popup('Could not delete.')}
  }
  function grow(){const t=$('cText');t.style.height='auto';t.style.height=Math.min(132,t.scrollHeight)+'px';$('cSend').disabled=!t.value.trim();bar()}

  /* ---------- open / close ---------- */
  function shell(on){
    document.querySelectorAll('main,nav').forEach(n=>{if(on)n.inert=true;else if(!document.body.classList.contains('gated'))n.inert=false});
  }
  function openRoot(){if(!root.hidden)return;root.hidden=false;shell(true);void root.offsetWidth;root.classList.add('on')}
  function openList(){
    const a=A();if(!a||!a.user){return}
    openId=null;replyTo=null;show(false);drawList();openRoot();
    $('cTitle').textContent='Messages';
  }
  function openChat(id){
    const a=A();if(!a||!a.user||!chats.has(id))return;
    openId=id;tapped='';drawn=new Set();editing=null;lastSig='';clearReply();
    const w=who(id);$('cAv').replaceChildren(a.avatar(el('span'),w.photo,w.name));
    const t=$('cTitle');t.textContent=w.name;
    show(true);openRoot();drawChat();
    const c=chats.get(id);setRead(c.pid,Math.max(0,...c.msgs.map(m=>m.at)));totalUnread();
    $('cText').value='';grow();
    requestAnimationFrame(()=>{const b=$('cMsgs');b.scrollTop=b.scrollHeight});
  }
  function closeAll(){
    openId=null;root.classList.remove('on');shell(false);
    setTimeout(()=>{if(!root.classList.contains('on'))root.hidden=true},420);
  }
  function back(){if(openId){cancelEdit();openId=null;lastSig='';show(false);drawList();totalUnread()}else closeAll()}

  $('cBack').onclick=back;
  $('cSend').onclick=send;
  $('cRepX').onclick=()=>{if(editing)cancelEdit();else clearReply()};
  $('cText').addEventListener('input',grow);
  $('cText').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send()}});
  $('cMsgs').addEventListener('scroll',()=>{const b=$('cMsgs');$('cJump').hidden=b.scrollHeight-b.scrollTop-b.clientHeight<300},{passive:true});
  $('cJump').onclick=()=>{const b=$('cMsgs');b.scrollTo({top:b.scrollHeight,behavior:'smooth'})};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!root.hidden)back()});
  if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(openId){root.style.height=visualViewport.height+'px';const b=$('cMsgs');b.scrollTop=b.scrollHeight}});
  document.addEventListener('rd:friends',sync);
  window.rdChat={open:id=>{const sh=$('fsheetwrap');if(sh&&!sh.hidden)$('closeFr').click();setTimeout(()=>id?openChat(id):openList(),id?200:0)},list:openList};
  totalUnread();
})();
