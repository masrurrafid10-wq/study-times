/* Language: English / বাংলা. Translates the screen text; saved choice lives in localStorage rd_lang. */
(()=>{
  const KEY='rd_lang';
  let L='en';try{L=localStorage.getItem(KEY)==='bn'?'bn':'en'}catch(e){}
  const BD='০১২৩৪৫৬৭৮৯';
  const toBn=s=>String(s).replace(/\d/g,d=>BD[d]);
  const toEn=s=>String(s).replace(/[০-৯]/g,d=>BD.indexOf(d));
  window.rdEn=toEn;

  /* ---------- Language switch (always shown, even in English) ---------- */
  function addSwitch(){
    const g=document.getElementById('appGroup')||document.getElementById('setTitle');
    if(!g||document.getElementById('langBox'))return;
    const box=document.createElement('div');box.id='langBox';box.className='langbox';box.setAttribute('data-nt','1');
    const h=document.createElement('b');h.textContent=L==='bn'?'ভাষা':'Language';
    const row=document.createElement('div');row.className='langrow';row.setAttribute('role','group');
    [['en','English'],['bn','বাংলা']].forEach(([k,t])=>{
      const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.l=k;
      b.setAttribute('aria-pressed',L===k?'true':'false');
      b.onclick=()=>{if(L===k)return;try{localStorage.setItem(KEY,k)}catch(e){}location.reload()};
      row.append(b);
    });
    box.append(h,row);
    if(g.id==='appGroup')g.append(box);else g.after(box);
  }
  const st=document.createElement('style');
  st.textContent=`.langbox{display:grid;gap:10px;padding:14px;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid var(--line,rgba(255,255,255,.12))}
.langbox b{font:700 .95rem/1.3 var(--display,inherit)}
.langrow{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.langrow button{min-height:46px;border-radius:16px;border:1px solid var(--line,rgba(255,255,255,.14));background:rgba(255,255,255,.06);color:inherit;font:700 .95rem var(--body,inherit)}
.langrow button[aria-pressed=true]{background:var(--grad,linear-gradient(135deg,#8b7cff,#4de1e8));color:#fff;border-color:transparent}
html[lang=bn] *{letter-spacing:0!important;text-transform:none!important}
html[lang=bn] body{line-height:1.55}
html[lang=bn] #home .sub small:empty::before{content:"০মি"}`;
  document.head.append(st);

  const run=()=>{addSwitch();if(L!=='bn')return;translateAll()};
  if(L!=='bn'){
    document.documentElement.lang='en';
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addSwitch);else addSwitch();
    /* re-add the switch if settings redraw */
    new MutationObserver(addSwitch).observe(document.body,{childList:true,subtree:true});
    return;
  }
  document.documentElement.lang='bn';

  /* ---------- Dictionary ---------- */
  const D={
'Home':'হোম','Plan':'পরিকল্পনা','Report':'রিপোর্ট','Messages':'মেসেজ','Friends':'বন্ধু','Settings':'সেটিংস','Menu':'মেনু','Chat':'চ্যাট','Board':'বোর্ড',
'Today':'আজ','Yesterday':'গতকাল','Day':'দিন','Daily':'দৈনিক','Weekly':'সাপ্তাহিক','Monthly':'মাসিক','Total':'মোট','Level':'লেভেল',
'Good night':'শুভ রাত্রি','Good morning':'শুভ সকাল','Good afternoon':'শুভ অপরাহ্ন','Good evening':'শুভ সন্ধ্যা',
'Start':'শুরু','Stop':'থামান','Pause':'বিরতি','Resume':'আবার চালু','Play':'চালান','End':'শেষ','Finish':'শেষ করুন','Back':'পিছনে','Close':'বন্ধ করুন','Done':'সম্পন্ন','Cancel':'বাতিল','Save':'সংরক্ষণ','Delete':'মুছুন','Remove':'সরান','Rename':'নাম বদলান','Add':'যোগ করুন','Undo':'ফিরিয়ে আনুন','Copy':'কপি','Copied':'কপি হয়েছে','Accept':'গ্রহণ','Decline':'প্রত্যাখ্যান','Block':'ব্লক','Blocked':'ব্লক করা','Reply':'উত্তর','Install':'ইনস্টল','Leave':'বের হন','Open file':'ফাইল খুলুন','Save file':'ফাইল সংরক্ষণ','Send test':'টেস্ট পাঠান','Enter':'প্রবেশ','Redo':'আবার করুন','Move':'সরান','Colour':'রং','Colours':'রং','Not now':'এখন নয়','Tap again':'আবার চাপুন','Tap to confirm':'নিশ্চিত করতে চাপুন','Clear finished':'শেষ হওয়াগুলো মুছুন','Cancel reply':'উত্তর বাতিল',
'My Study Times':'আমার পড়ার সময়','Studying now':'এখন পড়ছি','Study time':'পড়ার সময়','Study together. Everything about friends is here.':'একসাথে পড়ুন। বন্ধুদের সব কিছু এখানে।',
'Today\'s target':'আজকের লক্ষ্য','Today’s target':'আজকের লক্ষ্য','To target':'লক্ষ্য পর্যন্ত','Target':'লক্ষ্য','Subjects':'বিষয়','Subject':'বিষয়','Subject settings':'বিষয়ের সেটিংস','Your subjects':'আপনার বিষয়','Add a subject':'বিষয় যোগ করুন','Add a new subject':'নতুন বিষয় যোগ করুন','New subject name':'নতুন বিষয়ের নাম','Task name':'কাজের নাম','Add task':'কাজ যোগ করুন','Today by subject':'আজ বিষয় অনুযায়ী','By subject':'বিষয় অনুযায়ী','Last 7 days':'গত ৭ দিন','7 days by subject':'৭ দিন বিষয় অনুযায়ী','Open subject settings':'বিষয়ের সেটিংস খুলুন','⚙ Subject settings':'⚙ বিষয়ের সেটিংস','+ / − Time':'+ / − সময়','+ Add exam dates':'+ পরীক্ষার তারিখ যোগ করুন','+ Add ':'+ যোগ ','Forgot to start?':'চালু করতে ভুলে গেছেন?',
'Add, rename and reorder.':'যোগ করুন, নাম বদলান, সাজান।','Tap a subject to start its timer. Tap again to stop. Every stop is saved in Study time.':'বিষয়ে চাপলে টাইমার চালু হয়। আবার চাপলে থামে। প্রতিবার থামালে সময় "পড়ার সময়"-এ জমা হয়।','Stop this subject first':'আগে এই বিষয়টি থামান','Use + / − Time on Home to add or remove minutes for any day.':'যেকোনো দিনের মিনিট যোগ বা বাদ দিতে হোমের "+ / − সময়" ব্যবহার করুন।',
'Make your desk feel like yours.':'আপনার ডেস্ক নিজের মতো সাজান।','Settings sections':'সেটিংসের বিভাগ','Appearance':'চেহারা','Theme':'থিম','Profile':'প্রোফাইল','Privacy':'গোপনীয়তা','Reminder':'রিমাইন্ডার','Sounds':'শব্দ','Sounds & haptics':'শব্দ ও কম্পন','Sounds &amp; haptics':'শব্দ ও কম্পন','Soft taps, chimes and vibration feedback.':'নরম ট্যাপ, ঘণ্টা ও কম্পন।','Daily reminder':'দৈনিক রিমাইন্ডার','Remind me at':'রিমাইন্ড করুন','Backup':'ব্যাকআপ','Backup & restore':'ব্যাকআপ ও রিস্টোর','Backup &amp; restore':'ব্যাকআপ ও রিস্টোর','Profile, privacy, theme, backup':'প্রোফাইল, গোপনীয়তা, থিম, ব্যাকআপ','Notification':'নোটিফিকেশন','Pick a background. It fades in smoothly.':'ব্যাকগ্রাউন্ড বেছে নিন। এটি মসৃণভাবে বদলায়।','Background':'ব্যাকগ্রাউন্ড','Background style':'ব্যাকগ্রাউন্ডের ধরন','Add a photo background':'ছবির ব্যাকগ্রাউন্ড যোগ করুন','Dim the photo':'ছবি হালকা করুন','Your photo background':'আপনার ছবির ব্যাকগ্রাউন্ড','Add photo':'ছবি যোগ করুন','Change photo':'ছবি বদলান','Choose picture':'ছবি বাছুন','Your photo':'আপনার ছবি','Photo removed.':'ছবি সরানো হয়েছে।','Photo set. Use the slider to dim it.':'ছবি বসানো হয়েছে। স্লাইডার দিয়ে হালকা করুন।','Picture updated.':'ছবি বদলানো হয়েছে।','Preparing your photo…':'ছবি তৈরি হচ্ছে…','Choose a picture.':'একটি ছবি বাছুন।','Composition':'কম্পোজিশন','Aurora':'অরোরা','Nature':'প্রকৃতি','Forest':'বন','Misty forest':'কুয়াশাঢাকা বন','Mountain dawn':'পাহাড়ের ভোর','Ocean':'সমুদ্র','Ocean sunset':'সমুদ্রের সূর্যাস্ত','Desert dunes':'মরুর বালিয়াড়ি','Starry night':'তারাভরা রাত','Sunset':'সূর্যাস্ত','Café':'ক্যাফে','Rain':'বৃষ্টি','White noise':'সাদা শব্দ','Ambient sounds':'পরিবেশের শব্দ','Ambient mixer':'শব্দ মিক্সার','Ambient sounds: on':'পরিবেশের শব্দ: চালু','Rain sound: off':'বৃষ্টির শব্দ: বন্ধ','Rain sound: ':'বৃষ্টির শব্দ: ',
'Crimson':'ক্রিমসন','Emerald':'পান্না','Gold':'সোনালি','Graphite':'গ্রাফাইট','Rose':'গোলাপি','Royal blue':'রাজকীয় নীল','Teal':'টিল','Violet':'বেগুনি','Misty':'কুয়াশা',
'Exam date':'পরীক্ষার তারিখ','Exam dates':'পরীক্ষার তারিখ','Exam name':'পরীক্ষার নাম','Add an exam':'পরীক্ষা যোগ করুন','Add date':'তারিখ যোগ করুন','Exam name, for example DU admission':'পরীক্ষার নাম, যেমন ডিইউ ভর্তি','No exam dates yet':'এখনো কোনো পরীক্ষার তারিখ নেই','Add one below and the countdown will show up on Home.':'নিচে একটি যোগ করুন, হোমে কাউন্টডাউন দেখা যাবে।','Exam date deleted':'পরীক্ষার তারিখ মুছেছে','Choose a date first.':'আগে একটি তারিখ বাছুন।','Choose a date.':'একটি তারিখ বাছুন।','Choose today or an earlier date.':'আজ বা আগের একটি তারিখ বাছুন।','That date has already passed.':'ওই তারিখ পেরিয়ে গেছে।','That exam is already in the list.':'ওই পরীক্ষা তালিকায় আছে।','Other date':'অন্য তারিখ','All dates':'সব তারিখ','Open today\'s target':'আজকের লক্ষ্য খুলুন','Open today&#39;s target':'আজকের লক্ষ্য খুলুন','A stand-alone countdown. Use it whenever you like.':'আলাদা কাউন্টডাউন। যখন খুশি ব্যবহার করুন।','Counting down.':'গণনা চলছে।','days left':'দিন বাকি','day streak':'দিনের স্ট্রিক',
'Plan and target':'পরিকল্পনা ও লক্ষ্য','Plan period':'পরিকল্পনার সময়','Plan your day':'দিনের পরিকল্পনা করুন','Plan your week':'সপ্তাহের পরিকল্পনা করুন','Plan your month':'মাসের পরিকল্পনা করুন','My plan':'আমার পরিকল্পনা','Today\'s tasks':'আজকের কাজ','Today’s tasks':'আজকের কাজ','This week\'s tasks':'এই সপ্তাহের কাজ','This week’s tasks':'এই সপ্তাহের কাজ','This month\'s tasks':'এই মাসের কাজ','This month’s tasks':'এই মাসের কাজ','What will you finish today?':'আজ কী শেষ করবেন?','What will you finish this week?':'এই সপ্তাহে কী শেষ করবেন?','What will you finish this month?':'এই মাসে কী শেষ করবেন?','Nothing planned yet':'এখনো কিছু পরিকল্পনা নেই','Add your first task below, then tick it off as you go.':'নিচে প্রথম কাজটি যোগ করুন, শেষ হলে টিক দিন।','Add your first task below.':'নিচে প্রথম কাজটি যোগ করুন।','Task deleted':'কাজ মুছেছে','Finished tasks cleared':'শেষ হওয়া কাজ মুছেছে','All done. Great job!':'সব শেষ। দারুণ কাজ!','Set a daily target, and add tasks for the day, week or month.':'দৈনিক লক্ষ্য ঠিক করুন, আর দিন, সপ্তাহ বা মাসের কাজ যোগ করুন।','Set your goal for today and see how close you are.':'আজকের লক্ষ্য ঠিক করুন ও দেখুন কতটা কাছে আছেন।','Target reached. Great work!':'লক্ষ্য পূরণ হয়েছে। দারুণ কাজ!','Today’s target reached. Well done!':'আজকের লক্ষ্য পূরণ হয়েছে। সাবাস!','Today\'s target reached. Well done!':'আজকের লক্ষ্য পূরণ হয়েছে। সাবাস!',
'Monthly report':'মাসিক রিপোর্ট','Previous month':'আগের মাস','Next month':'পরের মাস','Total time':'মোট সময়','Daily average':'দৈনিক গড়','Days studied':'পড়ার দিন','Best day':'সেরা দিন','Best streak':'সেরা ধারা','Day streak':'দিনের ধারা','Goal days':'লক্ষ্য পূরণের দিন','Sessions':'সেশন','This session':'এই সেশন','This week':'এই সপ্তাহ','Total on this day':'এই দিনের মোট','Studied today':'আজ পড়েছেন','Your daily study builds up here.':'আপনার দৈনিক পড়া এখানে জমবে।','Brighter days mean more study. Tap a day to see the time.':'গাঢ় দিন মানে বেশি পড়া। সময় দেখতে দিনে চাপুন।','No sessions on this day yet. Each time you stop or pause, it appears here.':'এই দিনে এখনো কোনো সেশন নেই। প্রতিবার থামালে বা বিরতি দিলে এখানে আসবে।','Finish a timer to see it here.':'টাইমার শেষ করলে এখানে দেখা যাবে।','Your subject time for the week will show here.':'সপ্তাহের বিষয়ভিত্তিক সময় এখানে দেখা যাবে।','Your subject time for this month will show here.':'এই মাসের বিষয়ভিত্তিক সময় এখানে দেখা যাবে।','Added by hand':'হাতে যোগ করা','Removed by hand':'হাতে বাদ দেওয়া','Counted from Saturday. Resets every week.':'শনিবার থেকে গণনা। প্রতি সপ্তাহে নতুন।','Track your study':'পড়া ট্র্যাক করুন','Small steps, every day.':'প্রতিদিন ছোট ছোট পদক্ষেপ।',
'Timer':'টাইমার','Timer length':'টাইমারের সময়','Focus':'ফোকাস','Full screen focus':'পূর্ণ পর্দার ফোকাস','Leave focus mode':'ফোকাস মোড থেকে বের হন','Stop and go back':'থামান ও ফিরে যান','Set 5 minute break':'৫ মিনিটের বিরতি দিন','5 minutes less':'৫ মিনিট কম','5 minutes more':'৫ মিনিট বেশি','Time is up!':'সময় শেষ!','Time to study':'পড়ার সময়','Paused.':'বিরতি দেওয়া হয়েছে।','Stopped':'থামানো হয়েছে','Waiting for your choice on the home screen.':'হোম স্ক্রিনে আপনার পছন্দের অপেক্ষায়।','Pause or cancel the timer first.':'আগে টাইমার বিরতি দিন বা বাতিল করুন।','Pause or cancel the timer to change its length.':'সময় বদলাতে আগে টাইমার বিরতি দিন বা বাতিল করুন।','Your last timer finished while the app was closed.':'অ্যাপ বন্ধ থাকা অবস্থায় আপনার টাইমার শেষ হয়েছে।','5 minute break is ready. Press Start.':'৫ মিনিটের বিরতি তৈরি। শুরু চাপুন।','A gentle nudge to start studying.':'পড়া শুরু করার একটি মৃদু মনে করিয়ে দেওয়া।','Enter hours or minutes first.':'আগে ঘণ্টা বা মিনিট লিখুন।','One day cannot have more than 24 hours.':'একদিনে ২৪ ঘণ্টার বেশি হয় না।','There is no time to remove.':'বাদ দেওয়ার মতো সময় নেই।','hours':'ঘণ্টা','minutes':'মিনিট','min':'মিনিট','this subject today':'আজ এই বিষয়ে','total time':'মোট সময়',
'Reminder time':'রিমাইন্ডারের সময়','Test reminder sent.':'টেস্ট রিমাইন্ডার পাঠানো হয়েছে।','This is how your daily reminder will look.':'আপনার দৈনিক রিমাইন্ডার এভাবে দেখাবে।','Could not show a notification here.':'এখানে নোটিফিকেশন দেখানো যায়নি।','Notifications are blocked. Allow them in your browser or phone settings.':'নোটিফিকেশন বন্ধ আছে। ব্রাউজার বা ফোনের সেটিংসে অনুমতি দিন।','This browser does not support reminders. On iPhone, install the app to Home Screen first.':'এই ব্রাউজারে রিমাইন্ডার চলে না। আইফোনে আগে অ্যাপটি হোম স্ক্রিনে ইনস্টল করুন।','says it is time to study 📚':'বলছে এখন পড়ার সময় 📚',' each day. Reminders work best when the app is installed.':' প্রতিদিন। অ্যাপ ইনস্টল থাকলে রিমাইন্ডার ভালো কাজ করে।','You will be reminded around ':'রিমাইন্ড করা হবে প্রায় ',
'Profile pictures':'প্রোফাইল ছবি','Your profile':'আপনার প্রোফাইল','Your name':'আপনার নাম','App name':'অ্যাপের নাম','Friend code':'বন্ধুর কোড','Your friend code':'আপনার বন্ধুর কোড','Copy code':'কোড কপি','New code':'নতুন কোড','New code ready.':'নতুন কোড তৈরি।','Code copied.':'কোড কপি হয়েছে।','Code copied. Paste it into Notes or send it to yourself.':'কোড কপি হয়েছে। নোটে পেস্ট করুন বা নিজেকে পাঠান।','Could not copy':'কপি করা যায়নি','Link copied.':'লিংক কপি হয়েছে।','Press and hold the code to copy it.':'কপি করতে কোডে চেপে ধরে রাখুন।','Select the code above and copy it by hand.':'ওপরের কোড বেছে নিজে কপি করুন।','Could not make a new code.':'নতুন কোড বানানো যায়নি।','Tap again: old code stops working':'আবার চাপুন: পুরনো কোড কাজ করবে না','Tap again to sign out':'সাইন আউট করতে আবার চাপুন','Sign out':'সাইন আউট','Sign in with Google':'গুগল দিয়ে সাইন ইন','Continue with Google':'গুগল দিয়ে চালিয়ে যান','Explore the app':'অ্যাপটি ঘুরে দেখুন','Study with friends':'বন্ধুদের সাথে পড়ুন','Study with friends and keep your history safe.':'বন্ধুদের সাথে পড়ুন ও ইতিহাস নিরাপদ রাখুন।','Keep your study history safe.':'আপনার পড়ার ইতিহাস নিরাপদ রাখুন।','Keep your history safe':'ইতিহাস নিরাপদ রাখুন','Back up and study with friends':'ব্যাকআপ নিন ও বন্ধুদের সাথে পড়ুন','Pick up on any phone':'যেকোনো ফোনে আবার শুরু করুন','Sign in with Google and your history is backed up. Sign in on a new phone to get it all back.':'গুগল দিয়ে সাইন ইন করলে ইতিহাস ব্যাকআপ হয়। নতুন ফোনে সাইন ইন করলে সব ফিরে পাবেন।','Sign in with Google to add friends and see the leaderboard.':'বন্ধু যোগ করতে ও লিডারবোর্ড দেখতে গুগল দিয়ে সাইন ইন করুন।','Sign in with Google to back up your history and study with friends.':'ইতিহাস ব্যাকআপ নিতে ও বন্ধুদের সাথে পড়তে গুগল দিয়ে সাইন ইন করুন।','Sign in with Google to choose what friends can see.':'বন্ধুরা কী দেখবে তা ঠিক করতে গুগল দিয়ে সাইন ইন করুন।','Connecting your account… check your internet and try again.':'অ্যাকাউন্ট যুক্ত হচ্ছে… ইন্টারনেট দেখে আবার চেষ্টা করুন।','Connect to the internet to sign in.':'সাইন ইন করতে ইন্টারনেটে যুক্ত হন।','Sign-in did not finish. Try again.':'সাইন ইন শেষ হয়নি। আবার চেষ্টা করুন।','That Google account is linked to another sign-in.':'ওই গুগল অ্যাকাউন্ট অন্য সাইন ইনের সাথে যুক্ত।','Too many tries. Please wait a while and try again.':'অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।','Firebase had an internal error. Try again in a moment.':'সার্ভারে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।','You need to be online.':'আপনাকে অনলাইনে থাকতে হবে।','You need to be online and signed in.':'আপনাকে অনলাইনে ও সাইন ইন করা থাকতে হবে।','No internet connection.':'ইন্টারনেট সংযোগ নেই।','Connect to the internet to see the list.':'তালিকা দেখতে ইন্টারনেটে যুক্ত হন।',
'Friends today':'আজ বন্ধুরা','Your friends':'আপনার বন্ধুরা','Add a friend':'বন্ধু যোগ করুন','Enter a friend’s code':'বন্ধুর কোড লিখুন','Enter a friend\'s code':'বন্ধুর কোড লিখুন','Friend':'বন্ধু','Friends sections':'বন্ধুর বিভাগ','Requests':'অনুরোধ','Request sent':'অনুরোধ পাঠানো হয়েছে','Request sent. You will see each other once it is accepted.':'অনুরোধ পাঠানো হয়েছে। গ্রহণ করলে একে অপরকে দেখবেন।','No requests':'কোনো অনুরোধ নেই','Requests you send or receive show up here.':'আপনার পাঠানো বা পাওয়া অনুরোধ এখানে দেখা যাবে।','Wants to be your friend':'আপনার বন্ধু হতে চান','Remove friend':'বন্ধু সরান','Say hello':'হ্যালো বলুন','Add a friend, then say hello.':'বন্ধু যোগ করুন, তারপর হ্যালো বলুন।','No friends yet':'এখনো কোনো বন্ধু নেই','Open Add to share your code or enter a friend’s code.':'আপনার কোড শেয়ার করতে বা বন্ধুর কোড লিখতে "যোগ করুন" খুলুন।','Open Friends, send your code, or enter a friend’s code. Once they accept, you see each other’s daily study time.':'বন্ধু খুলুন, আপনার কোড পাঠান বা বন্ধুর কোড লিখুন। গ্রহণ করলে একে অপরের দৈনিক পড়ার সময় দেখবেন।','Share your code or enter a friend’s code.':'আপনার কোড শেয়ার করুন বা বন্ধুর কোড লিখুন।','A friend code has 10 letters and numbers.':'বন্ধুর কোডে ১০টি অক্ষর ও সংখ্যা থাকে।','No one has that code. Check it and try again.':'ওই কোড কারো নেই। দেখে আবার চেষ্টা করুন।','That code is not valid.':'এই কোড ঠিক নয়।','That is your own code.':'এটা আপনার নিজের কোড।','You already sent a request.':'আপনি আগেই অনুরোধ পাঠিয়েছেন।','You are already friends.':'আপনারা আগেই বন্ধু।','You are now friends.':'এখন আপনারা বন্ধু।','You can have up to 50 friends.':'সর্বোচ্চ ৫০ জন বন্ধু রাখা যায়।','You have 20 requests waiting. Cancel some first.':'২০টি অনুরোধ অপেক্ষায় আছে। আগে কিছু বাতিল করুন।','You blocked this person. Unblock them first.':'আপনি এই ব্যক্তিকে ব্লক করেছেন। আগে আনব্লক করুন।','Cancelled.':'বাতিল হয়েছে।','Removed. You can no longer see each other’s time.':'সরানো হয়েছে। আর একে অপরের সময় দেখবেন না।','Blocked. They cannot see your time or send you requests.':'ব্লক হয়েছে। তারা আপনার সময় দেখতে বা অনুরোধ পাঠাতে পারবে না।','Unblocked. Add each other again to be friends.':'আনব্লক হয়েছে। বন্ধু হতে আবার একে অপরকে যোগ করুন।','Nobody is blocked':'কেউ ব্লক নেই','People you block are listed here.':'যাদের ব্লক করবেন তারা এখানে থাকবে।','People you blocked cannot see your time.':'আপনার ব্লক করা ব্যক্তিরা আপনার সময় দেখতে পারে না।','Tap again to block':'ব্লক করতে আবার চাপুন','Tap again to remove':'সরাতে আবার চাপুন','Could not accept. The request may have been withdrawn.':'গ্রহণ করা যায়নি। অনুরোধটি হয়তো ফিরিয়ে নেওয়া হয়েছে।','Could not block. Try again.':'ব্লক করা যায়নি। আবার চেষ্টা করুন।','Could not unblock.':'আনব্লক করা যায়নি।','Could not remove that request.':'ওই অনুরোধ সরানো যায়নি।','Could not remove. Try again.':'সরানো যায়নি। আবার চেষ্টা করুন।','Could not send the request. Try again.':'অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।','Could not load friends. Check your connection.':'বন্ধুদের তালিকা আনা যায়নি। সংযোগ দেখুন।','Could not load the list. Check your internet.':'তালিকা আনা যায়নি। ইন্টারনেট দেখুন।',
'Leaderboard':'লিডারবোর্ড','Everyone':'সবাই','All students':'সব শিক্ষার্থী','Students':'শিক্ষার্থী','Student':'শিক্ষার্থী','You':'আপনি','See who studied the most today and this week.':'আজ ও এই সপ্তাহে কে সবচেয়ে বেশি পড়েছে দেখুন।','Nobody has studied yet. Start a timer and be the first.':'এখনো কেউ পড়েনি। টাইমার চালিয়ে প্রথম হন।','Show me in Everyone':'"সবাই" তালিকায় আমাকে দেখান','You are hidden. Turn on “Show me in Everyone” in Settings to join.':'আপনি লুকানো। যোগ দিতে সেটিংসে "সবাই তালিকায় আমাকে দেখান" চালু করুন।','Your name and study time appear on the all-students list.':'আপনার নাম ও পড়ার সময় সব শিক্ষার্থীর তালিকায় দেখা যাবে।','Add friends and see the leaderboard':'বন্ধু যোগ করুন ও লিডারবোর্ড দেখুন','Share my study time':'আমার পড়ার সময় শেয়ার করুন',
'Messages here are only between you and ':'এখানকার মেসেজ শুধু আপনার ও ','Latest messages':'সাম্প্রতিক মেসেজ','No chats yet':'এখনো কোনো চ্যাট নেই','Chat with friends':'বন্ধুদের সাথে চ্যাট','Message, cheer or nudge a friend.':'বন্ধুকে মেসেজ, উৎসাহ বা মনে করিয়ে দিন।','Message':'মেসেজ','💬 Message':'💬 মেসেজ','sent you 👏':'আপনাকে 👏 পাঠিয়েছে','Could not send. Check your connection.':'পাঠানো যায়নি। সংযোগ দেখুন।','Could not send. Try again.':'পাঠানো যায়নি। আবার চেষ্টা করুন।','Could not send. Try again in a minute.':'পাঠানো যায়নি। এক মিনিট পরে চেষ্টা করুন।','Wait a minute before sending again.':'আবার পাঠাতে এক মিনিট অপেক্ষা করুন।','Type a message':'মেসেজ লিখুন','Message…':'মেসেজ…',
'Friends see only your name, picture and study totals. Subjects and tasks stay on your phone. Block or remove anyone at any time.':'বন্ধুরা শুধু আপনার নাম, ছবি ও পড়ার মোট সময় দেখে। বিষয় ও কাজ আপনার ফোনেই থাকে। যেকোনো সময় কাউকে ব্লক বা সরাতে পারেন।','Friends see study totals only, never subjects or tasks.':'বন্ধুরা শুধু পড়ার মোট সময় দেখে, বিষয় বা কাজ নয়।','You decide what your friends can see.':'বন্ধুরা কী দেখবে তা আপনিই ঠিক করেন।','Friends can see':'বন্ধুরা দেখতে পারে','Always private':'সবসময় গোপন','Your name and picture':'আপনার নাম ও ছবি','Your daily and weekly study time':'আপনার দৈনিক ও সাপ্তাহিক পড়ার সময়','Whether you are studying now':'আপনি এখন পড়ছেন কি না','Subjects and notes':'বিষয় ও নোট','Tasks and exam plans':'কাজ ও পরীক্ষার পরিকল্পনা','Your cloud backup':'আপনার ক্লাউড ব্যাকআপ','Your privacy':'আপনার গোপনীয়তা','You can use the app without an account and sign in later from the menu. Friends you accept see your name, picture and study totals. Your history is backed up to your account, hidden from friends; whoever runs this app’s server can access it.':'অ্যাকাউন্ট ছাড়াই অ্যাপ ব্যবহার করা যায়, পরে মেনু থেকে সাইন ইন করতে পারেন। যাদের গ্রহণ করবেন তারা আপনার নাম, ছবি ও পড়ার মোট সময় দেখে। আপনার ইতিহাস অ্যাকাউন্টে ব্যাকআপ থাকে, বন্ধুদের কাছে লুকানো; অ্যাপের সার্ভার যিনি চালান তিনি তা দেখতে পারেন।',
'Cloud backup':'ক্লাউড ব্যাকআপ','Back up now':'এখনই ব্যাকআপ','Back up your study history':'পড়ার ইতিহাস ব্যাকআপ করুন','Restore from cloud':'ক্লাউড থেকে রিস্টোর','Restore from code':'কোড থেকে রিস্টোর','Use the backup':'ব্যাকআপ ব্যবহার করুন','Keep this phone':'এই ফোনের ডেটা রাখুন','A cloud backup was found':'একটি ক্লাউড ব্যাকআপ পাওয়া গেছে','Last backup: ':'শেষ ব্যাকআপ: ','No cloud backup yet.':'এখনো কোনো ক্লাউড ব্যাকআপ নেই।','No backup yet. Your data lives only in this browser, so keep a code somewhere safe.':'এখনো ব্যাকআপ নেই। ডেটা শুধু এই ব্রাউজারে আছে, তাই কোড কোথাও নিরাপদে রাখুন।','Saves your history to your account. Friends cannot see it. Turning it off deletes the online copy.':'ইতিহাস আপনার অ্যাকাউন্টে জমা রাখে। বন্ধুরা দেখতে পারে না। বন্ধ করলে অনলাইন কপি মুছে যায়।','Cloud backup is off.':'ক্লাউড ব্যাকআপ বন্ধ।','Cloud backup is off and the online copy was deleted.':'ক্লাউড ব্যাকআপ বন্ধ ও অনলাইন কপি মুছে গেছে।','Delete online data':'অনলাইন ডেটা মুছুন','Tap again to delete for good':'চিরতরে মুছতে আবার চাপুন','Your online data was deleted. Study history is still on this phone.':'আপনার অনলাইন ডেটা মুছে গেছে। পড়ার ইতিহাস এখনো এই ফোনে আছে।','Could not delete everything. Try again.':'সব মোছা যায়নি। আবার চেষ্টা করুন।','Could not delete the online copy. Try again online.':'অনলাইন কপি মোছা যায়নি। অনলাইনে আবার চেষ্টা করুন।','Could not delete.':'মোছা যায়নি।','Could not hide yet. Try again online.':'এখনো লুকানো যায়নি। অনলাইনে আবার চেষ্টা করুন।','Tap again to replace current data':'বর্তমান ডেটা বদলাতে আবার চাপুন','Tap again to undo restore':'রিস্টোর ফেরাতে আবার চাপুন','Tap again: backup is replaced':'আবার চাপুন: ব্যাকআপ বদলে যাবে','Tap again: replaces this phone':'আবার চাপুন: এই ফোনের ডেটা বদলে যাবে','Undo last restore':'শেষ রিস্টোর ফেরান','Restored. Welcome back!':'রিস্টোর হয়েছে। স্বাগতম!','Saved.':'সংরক্ষিত।','Saved on this phone, but not online yet.':'এই ফোনে সংরক্ষিত, কিন্তু এখনো অনলাইনে নয়।','File loaded. Tap Restore.':'ফাইল লোড হয়েছে। রিস্টোর চাপুন।','Could not read that file.':'ফাইলটি পড়া যায়নি।','That backup could not be opened. Nothing on this phone was changed.':'ব্যাকআপটি খোলা যায়নি। ফোনের কিছুই বদলায়নি।','Not enough space on this phone to restore.':'রিস্টোর করার মতো জায়গা ফোনে নেই।','Not enough storage to switch accounts on this phone.':'ফোনে অ্যাকাউন্ট বদলানোর মতো জায়গা নেই।','Not enough space on this device for that photo. Try a smaller one.':'ওই ছবির জন্য ডিভাইসে জায়গা নেই। ছোট ছবি দিন।','That file could not be read as a photo.':'ফাইলটি ছবি হিসেবে পড়া যায়নি।','That picture could not be read.':'ছবিটি পড়া যায়নি।','Your history is too large for one cloud backup. Use Save file below.':'আপনার ইতিহাস একটি ক্লাউড ব্যাকআপের জন্য অনেক বড়। নিচে "ফাইল সংরক্ষণ" ব্যবহার করুন।','Could not reach the backup. It will retry.':'ব্যাকআপে পৌঁছানো যায়নি। আবার চেষ্টা করবে।','Could not reach the server. It will retry when you reopen the app.':'সার্ভারে পৌঁছানো যায়নি। অ্যাপ আবার খুললে চেষ্টা করবে।','Online rules are not published yet. See the setup guide.':'অনলাইন নিয়ম এখনো প্রকাশ হয়নি। সেটআপ গাইড দেখুন।','Online rules are not up to date. Publish firestore.rules again.':'অনলাইন নিয়ম হালনাগাদ নেই। firestore.rules আবার প্রকাশ করুন।',
'Install app':'অ্যাপ ইনস্টল','Install now':'এখনই ইনস্টল','Open it like a real app':'আসল অ্যাপের মতো খুলুন','Open it like a real app, even offline.':'অফলাইনেও আসল অ্যাপের মতো খুলুন।','You are using the installed app. Nice.':'আপনি ইনস্টল করা অ্যাপ ব্যবহার করছেন। চমৎকার।','In Chrome, open the menu, then choose Install app or Add to Home screen.':'ক্রোমে মেনু খুলে "অ্যাপ ইনস্টল" বা "হোম স্ক্রিনে যোগ করুন" বেছে নিন।','In Safari, tap the Share button, then choose Add to Home Screen.':'সাফারিতে শেয়ার বাটনে চেপে "হোম স্ক্রিনে যোগ করুন" বেছে নিন।','How to use':'ব্যবহারের নিয়ম','How to use the app':'অ্যাপ ব্যবহারের নিয়ম','Six short tips':'ছয়টি ছোট টিপস','What the buttons do':'বাটনগুলো কী করে','Share app':'অ্যাপ শেয়ার','Send the link to a friend':'বন্ধুকে লিংক পাঠান','Study with me on ':'আমার সাথে পড়ুন ','Close menu':'মেনু বন্ধ করুন','Press back again to exit':'বের হতে আবার ব্যাক চাপুন','Version 53':'ভার্সন ৫৩','Version 53 · study history saved on this device':'ভার্সন ৫৩ · পড়ার ইতিহাস এই ডিভাইসে সংরক্ষিত','Hind Siliguri':'হিন্দ শিলিগুড়ি','Language':'ভাষা',
'study history saved on this device':'পড়ার ইতিহাস এই ডিভাইসে সংরক্ষিত','+ Add task':'+ কাজ যোগ করুন','Accept, decline or cancel friend requests.':'বন্ধুর অনুরোধ গ্রহণ, প্রত্যাখ্যান বা বাতিল করুন।','Add a friend and the leaderboard appears here.':'বন্ধু যোগ করলে লিডারবোর্ড এখানে দেখা যাবে।','Add, rename, reorder and delete your subjects.':'বিষয় যোগ, নাম বদল, সাজানো ও মোছা যায়।','Counting':'গণনা','Delete, tap twice':'মুছতে দুবার চাপুন','No board yet':'এখনো বোর্ড নেই','Subject names and order now have their own screen. You can also open it from Home, under Subjects.':'বিষয়ের নাম ও ক্রম এখন আলাদা স্ক্রিনে। হোমের "বিষয়" অংশ থেকেও খুলতে পারেন।','Today, all':'আজ, সব','Move up or down':'ওপরে বা নিচে সরান','Backup code':'ব্যাকআপ কোড','Focus mode':'ফোকাস মোড','Main':'মূল','Send':'পাঠান','Sounds and haptics':'শব্দ ও কম্পন','Message':'মেসেজ','Your backup code appears here. Paste a code to restore.':'আপনার ব্যাকআপ কোড এখানে আসবে। রিস্টোর করতে কোড পেস্ট করুন।','Type a message':'মেসেজ লিখুন'
  };
  /* Look-up ignoring curly/straight apostrophes and entities */
  const norm=s=>s.replace(/[’‘]/g,"'").replace(/&amp;/g,'&').replace(/&#39;/g,"'");
  const DN=new Map();Object.keys(D).forEach(k=>{DN.set(norm(k),D[k]);DN.set(k,D[k])});

  /* Patterns for text that carries numbers or names */
  const N=x=>toBn(x);
  const tn=x=>DN.get(x)||DN.get(norm(x))||x;
  const P=[
    [/^(.+) background$/,(m,n)=>tn(n)+' ব্যাকগ্রাউন্ড'],
    [/^(.+) volume$/,(m,n)=>tn(n)+' ভলিউম'],
    [/^Version (\d+)(?: · (.+))?$/,(m,n,r)=>'ভার্সন '+N(n)+(r?' · '+tn(r):'')],
    [/^(\d+) days?$/,(m,n)=>N(n)+' দিন'],
    [/^of (.+) target$/,(m,a)=>a+' লক্ষ্যের'],
    [/^(.+) done, (.+) left$/,(m,a,b)=>a+' শেষ, '+b+' বাকি'],
    [/^(.+) report$/,(m,a)=>a+' রিপোর্ট'],
    [/^(\d+) days? left$/,(m,n)=>N(n)+' দিন বাকি'],
    [/^(\d+)-day streak\. Keep it going\.$/,(m,n)=>N(n)+' দিনের ধারা। চালিয়ে যান।'],
    [/^(\d+)-day streak\. That.s a milestone!$/,(m,n)=>N(n)+' দিনের ধারা। এ এক মাইলফলক!'],
    [/^(\d+) tasks? done$/,(m,n)=>N(n)+'টি কাজ শেষ'],
    [/^(\d+) subjects?$/,(m,n)=>N(n)+'টি বিষয়'],
    [/^(\d+) friend requests?$/,(m,n)=>N(n)+'টি বন্ধুর অনুরোধ'],
    [/^Finish (.+)$/,(m,n)=>n+' শেষ করুন'],
    [/^Delete (.+)$/,(m,n)=>n+' মুছুন'],
    [/^Remove (.+)$/,(m,n)=>n+' সরান'],
    [/^Rename (.+)$/,(m,n)=>n+'-এর নাম বদলান'],
    [/^New name for (.+)$/,(m,n)=>n+'-এর নতুন নাম'],
    [/^Move ((?:(?! or ).)+) (up|down)$/,(m,n,d)=>n+(d==='up'?' ওপরে সরান':' নিচে সরান')],
    [/^Change colour of (.+)$/,(m,n)=>n+'-এর রং বদলান'],
    [/^Undo (.+)$/,(m,n)=>n+' ফিরিয়ে আনুন'],
    [/^Redo (.+)$/,(m,n)=>n+' আবার করুন'],
    [/^Target of (.+)$/,(m,n)=>n+' লক্ষ্য'],
    [/^Last backup: (.+)$/,(m,n)=>'শেষ ব্যাকআপ: '+n],
    [/^Running since (.+)$/,(m,n)=>n+' থেকে চলছে'],
    [/^Saved (.+)$/,(m,n)=>n+' সংরক্ষিত'],
    [/^Waiting for code (.+)$/,(m,n)=>'কোডের অপেক্ষায় '+n],
    [/^Messages here are only between you and (.+)\.$/,(m,n)=>'এখানকার মেসেজ শুধু আপনার ও '+n+'-এর মধ্যে।'],
    [/^Your target today is (.+)\.?$/,(m,n)=>'আজকের লক্ষ্য '+n],
    [/^You have studied (.+?)\.?$/,(m,n)=>'আপনি পড়েছেন '+n],
    [/^(.+) added\.$/,(m,n)=>n+' যোগ হয়েছে।'],
    [/^(.+) removed\.$/,(m,n)=>n+' সরানো হয়েছে।'],
    [/^(.+) added back to (.+)$/,(m,a,b)=>a+' '+b+'-এ ফিরিয়ে দেওয়া হয়েছে'],
    [/^(.+) given back to (.+)$/,(m,a,b)=>a+' '+b+'-কে ফেরত দেওয়া হয়েছে'],
    [/^(.+) left of (.+)$/,(m,a,b)=>b+'-এর মধ্যে '+a+' বাকি'],
    [/^(.+) left to finish\.$/,(m,a)=>'শেষ করতে '+a+' বাকি।'],
    [/^(.+) until (.+)$/,(m,a,b)=>b+' পর্যন্ত '+a],
    [/^(.+) on this day: (.+)$/,(m,a,b)=>'এই দিনে '+a+': '+b],
    [/^Last 7 days: (.+)$/,(m,a)=>'গত ৭ দিন: '+a],
    [/^Today. Keep going toward (.+)\.$/,(m,a)=>'এগিয়ে চলুন '+a+' এর দিকে।'],
    [/^Active (.+) ago$/,(m,a)=>a+' আগে সক্রিয় ছিল'],
    [/^🔥 (\d+)-day streak$/,(m,a)=>'🔥 টানা '+a+' দিন'],
    [/^(.+) sent you a friend request$/,(m,a)=>a+' আপনাকে বন্ধুত্বের অনুরোধ পাঠিয়েছে'],
    [/^(.+) ago$/,(m,a)=>a+' আগে'],
    [/^Updated (.+)$/,(m,a)=>a+' হালনাগাদ'],
    [/^(.+) (studied|is studying)$/,(m,a,b)=>a+(b==='studied'?' পড়েছে':' পড়ছে')],
    [/^(.+) sent you (.+)$/,(m,a,b)=>a+' আপনাকে '+b+' পাঠিয়েছে'],
    [/^(.+) says it is time to study 📚$/,(m,a)=>a+' বলছে এখন পড়ার সময় 📚'],
    [/^Chat with (.+)$/,(m,a)=>a+'-এর সাথে চ্যাট'],
    [/^Message (.+)$/,(m,a)=>a+'-কে মেসেজ'],
    [/^Unblock (.+)$/,(m,a)=>a+' আনব্লক করুন'],
    [/^Block (.+)$/,(m,a)=>a+' ব্লক করুন'],
    [/^Accept (.+)$/,(m,a)=>a+'-কে গ্রহণ করুন'],
    [/^Decline (.+)$/,(m,a)=>a+'-কে প্রত্যাখ্যান করুন'],
    [/^Remove friend (.+)$/,(m,a)=>'বন্ধু '+a+' কে সরান']
  ];

  const skip=n=>{
    for(let e=n.nodeType===1?n:n.parentNode;e&&e!==document;e=e.parentNode){
      if(e.nodeType!==1)continue;
      const t=e.tagName;
      if(t==='SCRIPT'||t==='STYLE'||t==='TEXTAREA'||t==='INPUT'||t==='SELECT'||t==='OPTION'||t==='SVG'||t==='svg')return true;
      if(e.hasAttribute&&(e.hasAttribute('data-nt')||e.hasAttribute('contenteditable')))return true;
      const c=e.classList;
      if(c&&(c.contains('bub')||c.contains('quote')||c.contains('nm')||c.contains('subname')))return true;
    }
    return false;
  };
  const units=s=>s
    .replace(/(\d+)\s*h\b/g,'$1ঘ').replace(/(\d+)\s*m\b/g,'$1মি').replace(/(\d+)\s*s\b/g,'$1সে')
    .replace(/\bmin\b/g,'মিনিট');
  function protect(s){
    let names=[];try{names=(typeof S!=='undefined'&&S&&S.subs||[]).filter(x=>typeof x==='string'&&/[\dA-Za-z]/.test(x)).sort((a,b)=>b.length-a.length)}catch(e){}
    const keep=[];
    names.forEach(nm=>{if(s.includes(nm)){s=s.split(nm).join('\u0001'+keep.length+'\u0002');keep.push(nm)}});
    s=toBn(units(s));
    keep.forEach((nm,i)=>{s=s.split('\u0001'+toBn(i)+'\u0002').join(nm)});
    return s;
  }
  function tr(raw){
    if(!/[A-Za-z0-9]/.test(raw))return raw;
    const m=raw.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2];
    if(!core)return raw;
    let out=DN.get(core)||DN.get(norm(core));
    if(out==null){
      const nc=norm(core);
      for(const [re,fn] of P){const r=nc.match(re);if(r){out=fn(...r);break}}
    }
    if(out==null){
      /* partial: translate longest known head/tail split on " · " */
      if(core.includes(' · ')){out=core.split(' · ').map(x=>tr(x)).join(' · ')}
      else out=core;
    }
    out=protect(out);
    return m[1]+out+m[3];
  }
  function doText(n){
    if(skip(n))return;
    const v=n.nodeValue;if(!v||!v.trim())return;
    const o=tr(v);if(o!==v)n.nodeValue=o;
  }
  const ATTR=['aria-label','placeholder','title','alt'];
  function doEl(e){
    if(e.nodeType!==1)return;
    if(e.parentElement&&skip(e.parentElement))return;
    if(e.hasAttribute('data-nt'))return;
    ATTR.forEach(a=>{const v=e.getAttribute(a);if(v){const o=tr(v);if(o!==v)e.setAttribute(a,o)}});
  }
  function walk(root){
    if(root.nodeType===3){doText(root);return}
    if(root.nodeType!==1)return;
    doEl(root);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    let n;while((n=w.nextNode())){n.nodeType===3?doText(n):doEl(n)}
  }
  function translateAll(){walk(document.body);document.title=tr(document.title)}
  let busy=false;
  const mo=new MutationObserver(list=>{
    if(busy)return;busy=true;
    try{
      for(const r of list){
        if(r.type==='characterData')doText(r.target);
        else if(r.type==='attributes')doEl(r.target);
        else r.addedNodes.forEach(walk);
      }
    }finally{busy=false;mo.takeRecords()}
  });
  const start=()=>{
    addSwitch();translateAll();
    mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
    new MutationObserver(addSwitch).observe(document.body,{childList:true,subtree:true});
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
