/* Routine (inside Plan): your own PDF files and page photos.
   Files live in this phone's IndexedDB, so they work offline and survive reloads. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const host=$('rtHost');if(!host)return;
const BN=(window.RD_LOC||'').startsWith('bn'),LOC=window.RD_LOC||'en',L=(e,b)=>BN?b:e;
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const SV=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const IC={
  pdf:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M9.500 15h5M9.500 18h3"/>',
  img:'<rect x="3.500" y="4.500" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.600"/><path d="M4 17l5-4.500 3.500 3 3-2.500L20 17"/>',
  open:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>',
  swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',
  zoom:'<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200M11 8.500v5M8.500 11h5"/>'
};
const MAX={pdf:40*1048576,img:30*1048576};

/* ---------- storage ---------- */
let dbp;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{
  if(!window.indexedDB){no(new Error('nodb'));return}
  const q=indexedDB.open('rd_routine_files',1);
  q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id'});
  q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);
}));
const tx=(mode,fn)=>db().then(d=>new Promise((ok,no)=>{
  const t=d.transaction('f',mode),r=fn(t.objectStore('f'));
  t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error);
}));
const all=()=>tx('readonly',s=>s.getAll()).then(a=>(a||[]).sort((p,q)=>q.at-p.at));
const get=id=>tx('readonly',s=>s.get(id));
const put=r=>tx('readwrite',s=>s.put(r));
const del=id=>tx('readwrite',s=>s.delete(id));
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* ---------- helpers ---------- */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const size=b=>b<1048576?Math.max(1,Math.round(b/1024))+' KB':(b/1048576).toFixed(1)+' MB';
const when=t=>new Date(t).toLocaleDateString(LOC,{day:'numeric',month:'short',year:'numeric'});
const clean=n=>String(n||'').replace(/\.(pdf|jpe?g|png|webp|heic)$/i,'').replace(/\s+/g,' ').trim().slice(0,60)||L('Untitled','নামহীন');
const toast=m=>{const t=E('div','toast',m);t.setAttribute('role','status');document.body.append(t);requestAnimationFrame(()=>t.classList.add('show'));setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),700)},3000)};
function shrink(file,max,q){            /* page photo: keep it sharp (2000px) but small enough to store many */
  return new Promise(res=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{
      try{
        const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k);
        const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);
        c.toBlob(b=>{URL.revokeObjectURL(url);res(b||file)},'image/jpeg',q);
      }catch(e){URL.revokeObjectURL(url);res(file)}
    };
    im.onerror=()=>{URL.revokeObjectURL(url);res(null)};im.src=url;
  });
}
const thumbOf=blob=>new Promise(res=>{
  const url=URL.createObjectURL(blob),im=new Image();
  im.onload=()=>{try{const k=Math.min(1,360/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.72))}catch(e){URL.revokeObjectURL(url);res('')}};
  im.onerror=()=>{URL.revokeObjectURL(url);res('')};im.src=url;
});

/* ---------- add / replace ---------- */
async function build(file,kind){
  if(kind==='pdf'){
    if(!(file.type==='application/pdf'||/\.pdf$/i.test(file.name))){toast(L('Please choose a PDF file.','অনুগ্রহ করে একটি PDF ফাইল বেছে নিন।'));return null}
    if(file.size>MAX.pdf){toast(L('That PDF is over 40 MB.','PDF-টি ৪০ MB-এর বেশি।'));return null}
    return{blob:file,size:file.size,thumb:'',type:'application/pdf'};
  }
  if(!/^image\//.test(file.type)&&!/\.(jpe?g|png|webp|heic)$/i.test(file.name)){toast(L('Please choose a photo.','অনুগ্রহ করে একটি ছবি বেছে নিন।'));return null}
  if(file.size>MAX.img){toast(L('That photo is over 30 MB.','ছবিটি ৩০ MB-এর বেশি।'));return null}
  const b=await shrink(file,2000,.86);if(!b){toast(L('This photo could not be read.','ছবিটি পড়া যায়নি।'));return null}
  return{blob:b,size:b.size,thumb:await thumbOf(b),type:b.type||'image/jpeg'};
}
async function addFiles(list,kind){
  let n=0;
  for(const f of [...list]){
    const x=await build(f,kind);if(!x)continue;
    try{await put({id:uid(),kind,name:clean(f.name),at:Date.now(),...x});n++}
    catch(e){toast(e&&e.name==='QuotaExceededError'?L('Not enough storage on this phone.','ফোনে পর্যাপ্ত জায়গা নেই।'):L('Could not save the file.','ফাইল সেভ করা যায়নি।'));break}
  }
  if(n)toast(n+L(n>1?' files saved':' file saved',' টি ফাইল সেভ হয়েছে'));
  draw();
}
async function replaceFile(rec,file){
  const x=await build(file,rec.kind);if(!x)return;
  try{await put({...rec,...x,at:Date.now()});toast(L('File replaced.','ফাইল বদলানো হয়েছে।'))}catch(e){toast(L('Could not save the file.','ফাইল সেভ করা যায়নি।'))}
  draw();
}

/* ---------- viewer (PDF pages and photos open inside the app) ---------- */
const view=E('div','rtview');view.id='rtView';view.hidden=true;
view.innerHTML='<div class="rtvbar"><button type="button" class="rtx rtvclose" aria-label="Close">'+SV(IC.close)+'</button><b class="rtvtitle"></b><span class="rtvctr"></span></div><div class="rtvbody"></div><div class="rtvfoot"></div>';
document.body.append(view);
const vBody=view.querySelector('.rtvbody'),vFoot=view.querySelector('.rtvfoot'),vTitle=view.querySelector('.rtvtitle'),vCtr=view.querySelector('.rtvctr');
let urls=[],pdfTask=0;
const freeUrls=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]};
function closeView(){
  pdfTask++;view.classList.remove('on');setTimeout(()=>{if(!view.classList.contains('on')){view.hidden=true;vBody.replaceChildren();vFoot.replaceChildren();freeUrls();document.documentElement.classList.remove('rtlock')}},230);
}
view.querySelector('.rtvclose').onclick=closeView;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!view.hidden)closeView()});
function showView(title){vTitle.textContent=title;vCtr.textContent='';vBody.replaceChildren();vFoot.replaceChildren();view.hidden=false;document.documentElement.classList.add('rtlock');void view.offsetWidth;view.classList.add('on')}

async function openPhoto(list,i){
  const rec=list[i];showView(rec.name);vCtr.textContent=(i+1)+' / '+list.length;
  const u=URL.createObjectURL(rec.blob);urls.push(u);
  const im=E('img');im.src=u;im.alt=rec.name;im.draggable=false;vBody.append(im);
  let z=false;const zoom=()=>{z=!z;im.classList.toggle('z',z);zb.setAttribute('aria-pressed',z)};
  const zb=E('button','rtx',null);zb.type='button';zb.innerHTML=SV(IC.zoom)+'<span>'+L('Zoom','জুম')+'</span>';zb.onclick=zoom;im.ondblclick=zoom;
  const go=d=>{const j=i+d;if(j<0||j>=list.length)return;closeNow();openPhoto(list,j)};
  const pv=E('button','rtx',null);pv.type='button';pv.innerHTML=SV(IC.prev);pv.setAttribute('aria-label','Previous');pv.disabled=i===0;pv.onclick=()=>go(-1);
  const nx=E('button','rtx',null);nx.type='button';nx.innerHTML=SV(IC.next);nx.setAttribute('aria-label','Next');nx.disabled=i===list.length-1;nx.onclick=()=>go(1);
  vFoot.append(pv,zb,nx);
  let sx=0;vBody.ontouchstart=e=>{sx=e.touches.length===1?e.touches[0].clientX:null};
  vBody.ontouchend=e=>{if(sx==null||z)return;const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>70)go(d<0?1:-1)};
}
function closeNow(){freeUrls();vBody.replaceChildren();vFoot.replaceChildren()}

let pdfjs=null;
async function loadPdfJs(){
  if(pdfjs)return pdfjs;
  const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'pdf.min.js';s.onload=ok;s.onerror=()=>no(new Error('cdn'));document.head.append(s)});
  const code=await (await fetch(base+'pdf.worker.min.js')).text();       /* same-origin blob: a cross-origin worker is blocked */
  window.pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  return pdfjs=window.pdfjsLib;
}
function saveCopy(rec){
  const u=URL.createObjectURL(rec.blob),a=E('a');a.href=u;a.download=rec.name+'.pdf';a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
async function openPdf(rec){
  showView(rec.name);const mine=++pdfTask;
  const note=E('p','rtvnote',L('Opening…','খোলা হচ্ছে…'));vBody.append(note);
  const sv=E('button','rtx',null);sv.type='button';sv.innerHTML=SV(IC.open)+'<span>'+L('Open outside','বাইরে খুলুন')+'</span>';
  sv.onclick=()=>{const u=URL.createObjectURL(rec.blob);if(!window.open(u,'_blank'))saveCopy(rec);setTimeout(()=>URL.revokeObjectURL(u),60000)};
  vFoot.append(sv);
  try{
    const lib=await loadPdfJs(),doc=await lib.getDocument({data:new Uint8Array(await rec.blob.arrayBuffer())}).promise;
    if(mine!==pdfTask)return;
    vBody.replaceChildren();vCtr.textContent=doc.numPages+' '+L(doc.numPages>1?'pages':'page','পৃষ্ঠা');
    const dpr=Math.min(2.5,window.devicePixelRatio||1),W=Math.max(300,vBody.clientWidth-16);
    const holders=[];
    for(let p=1;p<=doc.numPages;p++){const h=E('div','rtpg');h.dataset.p=p;h.style.minHeight=Math.round(W*1.35)+'px';vBody.append(h);holders.push(h)}
    const draw1=async h=>{
      if(h.dataset.d)return;h.dataset.d='1';
      const pg=await doc.getPage(+h.dataset.p),v0=pg.getViewport({scale:1}),k=W/v0.width,v=pg.getViewport({scale:k*dpr});
      const c=E('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);c.style.width=W+'px';c.style.height=Math.round(v.height/dpr)+'px';
      await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
      if(mine!==pdfTask)return;h.style.minHeight='';h.replaceChildren(c);
    };
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);draw1(e.target)}}),{root:vBody,rootMargin:'900px 0px'});
      holders.forEach(h=>io.observe(h));
    }else for(const h of holders)await draw1(h);
  }catch(e){
    if(mine!==pdfTask)return;
    /* offline or blocked: fall back to the phone's own PDF viewer */
    note.textContent=L('The built-in viewer needs internet the first time. Use “Open outside” to read it now.','ইনবিল্ট ভিউয়ার প্রথমবার ইন্টারনেট চায়। এখন পড়তে “বাইরে খুলুন” চাপুন।');
    const u=URL.createObjectURL(rec.blob);if(!window.open(u,'_blank'))saveCopy(rec);setTimeout(()=>URL.revokeObjectURL(u),60000);
  }
}

/* ---------- screen ---------- */
let editing='',armed='',armT=0,busy=0;
const btn=(cls,icon,label,fn)=>{const b=E('button','rtb '+cls,null);b.type='button';b.innerHTML=SV(icon)+(label?'<span>'+label+'</span>':'');b.setAttribute('aria-label',label||'');b.onclick=fn;return b};
function picker(accept,multi,fn){const i=E('input');i.type='file';i.accept=accept;i.multiple=!!multi;i.hidden=true;i.onchange=()=>{if(i.files&&i.files.length)fn(i.files);i.remove()};document.body.append(i);i.click()}
function card(rec,list){
  const c=E('div','rtc '+rec.kind),top=E('div','rtt');
  const th=E('button','rtth',null);th.type='button';th.setAttribute('aria-label',L('Open ','খুলুন ')+rec.name);
  if(rec.kind==='img'&&rec.thumb){const im=E('img');im.src=rec.thumb;im.alt='';im.loading='lazy';th.append(im)}else th.innerHTML=SV(IC[rec.kind]);
  th.onclick=()=>open(rec,list);
  const tx=E('div','rttx');
  if(editing===rec.id){
    const f=E('form','rted'),i=E('input');i.value=rec.name;i.maxLength=60;i.setAttribute('aria-label',L('File name','ফাইলের নাম'));
    const ok=E('button','rtb on',L('Save','সেভ'));ok.type='submit';const no=E('button','rtb',L('Cancel','বাতিল'));no.type='button';no.onclick=()=>{editing='';draw()};
    f.onsubmit=async e=>{e.preventDefault();editing='';try{await put({...rec,name:clean(i.value)})}catch(x){}draw()};
    f.append(i,ok,no);tx.append(f);setTimeout(()=>{i.focus();i.select()},40);
  }else tx.append(E('b',null,rec.name),E('small',null,size(rec.size)+' · '+when(rec.at)));
  top.append(th,tx);
  const row=E('div','rta');
  row.append(
    btn('pri',IC.open,L('Open','খুলুন'),()=>open(rec,list)),
    btn('',IC.edit,'',()=>{editing=rec.id;draw()}),
    btn('',IC.swap,'',()=>picker(rec.kind==='pdf'?'application/pdf':'image/*',false,fs=>replaceFile(rec,fs[0]))),
    btn('dng'+(armed===rec.id?' arm':''),IC.trash,armed===rec.id?L('Tap again','আবার চাপুন'):'',()=>{
      if(armed!==rec.id){armed=rec.id;clearTimeout(armT);armT=setTimeout(()=>{armed='';draw()},3200);draw();return}
      armed='';del(rec.id).then(()=>{toast(L('Deleted.','মুছে ফেলা হয়েছে।'));draw()});
    })
  );
  row.children[1].setAttribute('aria-label',L('Rename','নাম বদলান'));row.children[2].setAttribute('aria-label',L('Replace file','ফাইল বদলান'));row.children[3].setAttribute('aria-label',L('Delete','মুছুন'));
  c.append(top,row);return c;
}
const open=(rec,list)=>rec.kind==='pdf'?openPdf(rec):openPhoto(list,list.indexOf(rec));
const group=(title,items,empty,list)=>{
  const g=E('div','rtg'),h=E('div','rtgh');h.append(E('h3',null,title),E('span',null,String(items.length)));g.append(h);
  if(!items.length)g.append(E('p','rtempty',empty));
  else{const w=E('div',list==='img'?'rtgrid':'rtlist');items.forEach(r=>w.append(card(r,items)));g.append(w)}
  return g;
};
async function draw(){
  const my=++busy;let files=[];
  try{files=await all()}catch(e){host.replaceChildren(E('p','rtempty',L('Saving files is not available in this browser.','এই ব্রাউজারে ফাইল সংরক্ষণ চালু নেই।')));return}
  if(my!==busy)return;
  const pdfs=files.filter(f=>f.kind==='pdf'),imgs=files.filter(f=>f.kind==='img');
  const hero=E('div','rthero'),ht=E('div','rtht');
  ht.append(E('h2',null,L('My routine','আমার রুটিন')),E('p',null,L('Keep your own routine PDFs and page photos here. They stay on this phone.','আপনার নিজের রুটিনের PDF ও পৃষ্ঠার ছবি এখানে রাখুন। ফাইল এই ফোনেই থাকে।')));
  const up=E('div','rtup');
  const b1=E('button','rtbig pdf',null);b1.type='button';b1.innerHTML=SV(IC.pdf)+'<b>'+L('Upload PDF','PDF আপলোড')+'</b><small>'+L('Your own file','আপনার নিজের ফাইল')+'</small>';
  b1.onclick=()=>picker('application/pdf',true,f=>addFiles(f,'pdf'));
  const b2=E('button','rtbig img',null);b2.type='button';b2.innerHTML=SV(IC.img)+'<b>'+L('Upload photo','ছবি আপলোড')+'</b><small>'+L('Page or routine photo','পৃষ্ঠা বা রুটিনের ছবি')+'</small>';
  b2.onclick=()=>picker('image/*',true,f=>addFiles(f,'img'));
  up.append(b1,b2);hero.append(ht,up);
  const stat=E('p','rtstat','');
  host.replaceChildren(hero,group(L('PDF files','PDF ফাইল'),pdfs,L('No PDF yet. Tap “Upload PDF”.','এখনও PDF নেই। “PDF আপলোড” চাপুন।'),'pdf'),group(L('Page photos','পৃষ্ঠার ছবি'),imgs,L('No photo yet. Tap “Upload photo”.','এখনও ছবি নেই। “ছবি আপলোড” চাপুন।'),'img'),stat);
  try{const e=await navigator.storage.estimate();if(e&&e.usage!=null)stat.textContent=L('Saved on this phone: ','এই ফোনে সংরক্ষিত: ')+size(files.reduce((a,f)=>a+f.size,0))+(e.quota?' · '+L('free ','খালি ')+size(Math.max(0,e.quota-e.usage)):'')}catch(x){}
}
window.rtFilesDraw=draw;
window.rtFiles={all,get};
})();
