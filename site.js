// First pull, Munnar (IST). Date confirmed; 8:00 AM start time is a placeholder.
const FIRST_PULL = new Date("2027-04-02T08:00:00+05:30");
const VOLUNTEER_EMAIL = "paravaultimate@gmail.com";
function tick(){
  let ms=FIRST_PULL-new Date(); const v={d:0,h:0,m:0};
  if(ms>0){v.d=Math.floor(ms/864e5);ms-=v.d*864e5;v.h=Math.floor(ms/36e5);ms-=v.h*36e5;v.m=Math.floor(ms/6e4);}
  document.querySelectorAll("[data-cd]").forEach(el=>{const k=el.dataset.cd;el.textContent=k==="d"?v.d:String(v[k]).padStart(2,"0");});
}
tick();setInterval(tick,30000);
// Mobile menu: full height panel; Escape or any link closes it, and the page behind does not scroll while it is open
document.querySelectorAll(".menu-btn").forEach(btn=>{
  const menu=btn.nextElementSibling;
  const set=o=>{menu.classList.toggle("open",o);btn.setAttribute("aria-expanded",o);btn.setAttribute("aria-label",o?"Close menu":"Menu");
    document.documentElement.classList.toggle("menu-open",o);};
  btn.addEventListener("click",()=>set(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>set(false)));
  addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open")){set(false);btn.focus();}});
  matchMedia("(min-width:1161px)").addEventListener("change",e=>{if(e.matches)set(false);});
});
document.querySelectorAll('a[data-ph]').forEach(a=>a.addEventListener("click",e=>e.preventDefault()));
// Page titles: a short dashed throw from the handwritten note, over the title, landing as a disc beside it.
// Drawn once by CSS animation; skipped when the title fills the column and there is no room for the disc.
document.querySelectorAll(".pagehead h1").forEach(h=>{
  const col=h.parentElement,note=col.querySelector(".kicker");if(!note)return;
  const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");svg.classList.add("title-throw");svg.setAttribute("aria-hidden","true");
  col.append(svg);
  const draw=()=>{
    svg.innerHTML="";
    const c=col.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(note);
    const n=r.getBoundingClientRect(),t=h.getBoundingClientRect(),lh=parseFloat(getComputedStyle(h).lineHeight)||t.height;
    const x0=n.right-c.left+10,y0=n.top-c.top+n.height/2,x1=t.right-c.left+26,y1=t.top-c.top+lh*.45;
    if(x1+14>innerWidth-c.left-8||x1-x0<40)return;
    const d=`M${x0},${y0} C${x0+(x1-x0)*.45},${y0-46} ${x1+8},${y0-34} ${x1},${y1}`;
    svg.innerHTML=`<defs><mask id="tt-${h.textContent.length}" maskUnits="userSpaceOnUse" x="-50" y="-100" width="${c.width+200}" height="${c.height+200}"><path class="reveal-path" d="${d}"/></mask></defs>`+
      `<path d="${d}" mask="url(#tt-${h.textContent.length})"/><ellipse cx="${x1}" cy="${y1}" rx="9" ry="4"/>`;
    const m=svg.querySelector(".reveal-path");m.style.setProperty("--len",Math.ceil(m.getTotalLength()));
  };
  draw();document.fonts&&document.fonts.ready.then(draw);
  let w=innerWidth;addEventListener("resize",()=>{if(innerWidth!==w){w=innerWidth;draw();}});
});
// Photo viewer: any [data-viewer] wall opens its photos full screen. Arrow keys or swipe to move, Escape to close;
// focus goes back to the photo that was opened.
document.querySelectorAll("[data-viewer]").forEach(wall=>{
  const figs=[...wall.querySelectorAll("figure")];if(!figs.length)return;
  const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const dlg=document.createElement("dialog");dlg.className="viewer";dlg.setAttribute("aria-label","Photo viewer");
  dlg.innerHTML=`<figure><img alt=""></figure><div class="bar"><span class="cap"></span><span class="count"></span></div>`+
    `<button class="close" type="button" aria-label="Close">${icon("M6 6l12 12M18 6L6 18")}</button>`+
    `<button class="prev" type="button" aria-label="Previous photo">${icon("M15 5l-7 7 7 7")}</button>`+
    `<button class="next" type="button" aria-label="Next photo">${icon("M9 5l7 7-7 7")}</button>`;
  document.body.append(dlg);
  const img=dlg.querySelector("img"),cap=dlg.querySelector(".cap"),count=dlg.querySelector(".count");
  let i=0,opener=null;
  const show=n=>{i=(n+figs.length)%figs.length;const f=figs[i],src=f.querySelector("img");
    img.src=src.currentSrc||src.src;img.alt=src.alt;cap.textContent=f.querySelector("figcaption")?.textContent||"";count.textContent=`${i+1} / ${figs.length}`;
    [figs[(i+1)%figs.length],figs[(i-1+figs.length)%figs.length]].forEach(x=>{const p=new Image();p.src=x.querySelector("img").src;});};
  const open=n=>{opener=figs[n];show(n);dlg.showModal();document.documentElement.classList.add("menu-open");};
  dlg.addEventListener("close",()=>{document.documentElement.classList.remove("menu-open");opener&&opener.focus();});
  figs.forEach((f,n)=>{
    const label=f.querySelector("figcaption")?.textContent||f.querySelector("img").alt;
    f.tabIndex=0;f.setAttribute("role","button");f.setAttribute("aria-label",`Open photo: ${label}`);
    f.addEventListener("click",()=>open(n));
    f.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(n);}});
  });
  dlg.querySelector(".close").addEventListener("click",()=>dlg.close());
  dlg.querySelector(".prev").addEventListener("click",()=>show(i-1));
  dlg.querySelector(".next").addEventListener("click",()=>show(i+1));
  dlg.addEventListener("keydown",e=>{if(e.key==="ArrowRight")show(i+1);else if(e.key==="ArrowLeft")show(i-1);});
  let x0=null,swiped=false;
  dlg.addEventListener("click",e=>{if(!swiped&&(e.target===dlg||e.target.tagName==="FIGURE"))dlg.close();});   // a tap outside the photo closes; a swipe does not
  dlg.addEventListener("pointerdown",e=>{x0=e.clientX;swiped=false;});
  dlg.addEventListener("pointerup",e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;swiped=Math.abs(dx)>10;if(Math.abs(dx)>50)show(dx<0?i+1:i-1);});
});
// Volunteer form: inline, specific errors per field; still sends through the visitor's email app
document.querySelectorAll(".vol-form").forEach(f=>{
  const t=f.querySelector(".toast");
  const msg=(input,text)=>{let m=input.parentElement.querySelector(".err");
    if(!m){m=document.createElement("small");m.className="err";m.id="err-"+input.name;m.setAttribute("aria-live","polite");input.insertAdjacentElement("afterend",m);
      input.setAttribute("aria-describedby",m.id);}
    m.textContent=text;input.setAttribute("aria-invalid",text?"true":"false");return !text;};
  const checks={name:v=>v.trim()?"":"Add your name.",email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?"":"Enter a valid email, like name@example.com.",
    // phone is optional: empty passes; otherwise digits, spaces, + and - with 7 to 15 digits
    phone:v=>{v=v.trim();const n=v.replace(/\D/g,"").length;return !v||(/^\+?[\d\s-]+$/.test(v)&&n>=7&&n<=15)?"":"Enter a valid phone number, like +91 98765 43210.";}};
  Object.keys(checks).forEach(n=>f[n].addEventListener("input",()=>{if(f[n].getAttribute("aria-invalid")==="true")msg(f[n],checks[n](f[n].value));}));
  f.addEventListener("submit",e=>{
    e.preventDefault();t.classList.remove("show");
    const bad=Object.keys(checks).filter(n=>!msg(f[n],checks[n](f[n].value)));
    if(bad.length){f[bad[0]].focus();return;}
    const body=`Name: ${f.name.value}\nPhone: ${f.phone.value}\nEmail: ${f.email.value}\nRole: ${f.role.value}\nAvailability: ${f.days.value}`;
    window.location.href=`mailto:${VOLUNTEER_EMAIL}?subject=${encodeURIComponent("Parava volunteer: "+f.name.value)}&body=${encodeURIComponent(body)}`;
    t.textContent="Your email app should open with the request ready to send.";t.classList.add("show");
  });
});


// Looped videos: start muted once on screen, pause off screen. Reduced motion or data saving keeps the still frame
// until the viewer presses play. The button pauses and resumes, and a pause by the viewer sticks.
document.querySelectorAll("video.loop").forEach(v=>{
  const btn=v.parentElement.querySelector(".vid-toggle");
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData);
  let held=!!calm,seen=false;
  const show=paused=>{if(!btn)return;btn.hidden=false;btn.classList.toggle("paused",paused);btn.setAttribute("aria-label",paused?"Play the video":"Pause the video");};
  const play=()=>{v.preload="auto";const p=v.play();if(p&&p.catch)p.catch(()=>show(true));};
  v.addEventListener("play",()=>show(false));v.addEventListener("pause",()=>show(true));
  if(btn)btn.addEventListener("click",()=>{if(v.paused){held=false;play();}else{held=true;v.pause();}});
  if(held)v.pause();
  show(v.paused);
  if(!("IntersectionObserver" in window)){if(!held)play();return;}
  new IntersectionObserver(es=>es.forEach(e=>{seen=e.isIntersecting;if(seen&&!held)play();else if(!seen&&!v.paused)v.pause();}),{threshold:.15}).observe(v);
});
// ---------- Drone footage ----------
// Clips marked data-drone (the home hero loop and the clips on the venue and tournament pages) show a poster until they scroll
// into view, then play muted. Only one video plays at a time across the whole page, so a looped video that is already running
// steps aside while a drone clip plays and picks up again after. The hero loop plays on wide screens only, and not for reduced
// motion, data saving or a slow connection: those keep the still poster. The hero loop also waits for the first-visit intro to end. Other clips wait for the viewer to press play instead.
(()=>{
  const vids=[...document.querySelectorAll("video[data-drone]")];
  if(!vids.length)return;
  const conn=navigator.connection||{};
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slow=!!(conn.saveData||/^(slow-2g|2g|3g)$/.test(conn.effectiveType||""));
  const calm=reduce||slow;
  const small=matchMedia("(max-width: 860px)");
  const others=()=>[...document.querySelectorAll("video.loop,video.film-video")];
  const onScreen=v=>{const r=v.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;};
  const items=vids.map(v=>{
    const hero=v.hasAttribute("data-drone-hero");
    const btn=hero?document.querySelector(".drone-toggle"):v.parentElement.querySelector(".vid-toggle");
    return {v,hero,btn,bg:hero?v.parentElement:null,ratio:0,held:hero?false:calm,pinned:false,loaded:false};
  });
  const heroOff=it=>it.hero&&(calm||small.matches);
  const show=(it,paused)=>{if(!it.btn)return;it.btn.hidden=heroOff(it);it.btn.classList.toggle("paused",paused);
    it.btn.setAttribute("aria-label",it.hero?(paused?"Play the background video":"Pause the background video"):(paused?"Play the video":"Pause the video"));};
  const start=it=>{
    if(!it.loaded){it.loaded=true;it.v.src=it.v.dataset.src;}
    const p=it.v.play();if(p&&p.catch)p.catch(()=>show(it,true));
  };
  let busy=false;
  const settle=()=>{
    if(busy)return;busy=true;
    try{
      const ok=items.filter(it=>!it.held&&!heroOff(it)&&!document.hidden&&(!it.hero||(document.readyState==="complete"&&!document.documentElement.classList.contains("intro-playing")))&&it.ratio>=(it.hero?.15:.4));
      let pick=ok.find(it=>it.pinned)||ok.find(it=>it.hero)||ok.sort((a,b)=>b.ratio-a.ratio)[0];
      items.forEach(it=>{if(it!==pick&&!it.v.paused)it.v.pause();});
      if(pick){
        others().forEach(o=>{if(!o.paused){o.dataset.yielded="1";o.pause();}});
        if(pick.v.paused)start(pick);
      }else others().forEach(o=>{if(o.dataset.yielded==="1"&&o.paused&&onScreen(o)){delete o.dataset.yielded;const p=o.play();if(p&&p.catch)p.catch(()=>{});}});
    }finally{busy=false;}
  };
  items.forEach(it=>{
    it.v.addEventListener("play",()=>show(it,false));
    it.v.addEventListener("pause",()=>show(it,true));
    it.v.addEventListener("playing",()=>{if(it.bg)it.bg.classList.add("is-playing");});
    show(it,true);
    if(it.btn)it.btn.addEventListener("click",()=>{
      if(it.v.paused){it.held=false;it.pinned=true;items.forEach(o=>{if(o!==it)o.pinned=false;});if(it.ratio>=.15||onScreen(it.v)){it.ratio=Math.max(it.ratio,.4);}settle();}
      else{it.held=true;it.pinned=false;it.v.pause();}
    });
  });
  // the page's other loops step aside while a drone clip plays (settle pauses them) and resume afterwards
  document.addEventListener("play",e=>{
    const t=e.target;if(!(t instanceof HTMLVideoElement)||t.hasAttribute("data-drone"))return;
    delete t.dataset.yielded;settle();
  },true);
  document.addEventListener("pause",e=>{
    const t=e.target;if(!(t instanceof HTMLVideoElement)||t.dataset.yielded==="1")return;
    settle();
  },true);
  document.addEventListener("visibilitychange",settle);
  new MutationObserver(settle).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  addEventListener("load",settle);
  small.addEventListener("change",()=>{items.forEach(it=>{if(it.hero){it.v.pause();if(heroOff(it)&&it.bg)it.bg.classList.remove("is-playing");show(it,true);}});settle();});
  if(!("IntersectionObserver" in window))return;
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{const it=items.find(x=>x.hero?e.target===x.v.closest(".home-hero"):x.v===e.target);it.ratio=e.isIntersecting?e.intersectionRatio:0;if(!e.isIntersecting)it.pinned=false;});
    settle();
  },{threshold:[0,.15,.25,.4,.5,.75,1]});
  items.forEach(it=>io.observe(it.hero?it.v.closest(".home-hero"):it.v));
})();
// ---------- Visitor analytics: Umami Cloud ----------
// Cookieless. Counts page visits (with country and city from the connection) and the registration funnel.
// Only page, button and form-section names and outcomes are sent, never anything a visitor types.
// UMAMI.id comes from the Umami dashboard; while it is empty nothing loads and nothing is sent.
// UMAMI.domains limits counting to the live site, so local and preview testing stays out of the numbers.
const UMAMI = { src: "https://cloud.umami.is/script.js", id: "8aaafccb-b83b-4d27-9ff5-d74f8e0e3250", domains: "paravaultimate.com" };
const track=(()=>{
  const q=[];
  const flush=()=>{if(!(window.umami&&typeof window.umami.track==="function"))return;
    while(q.length){const [n,d]=q.shift();try{window.umami.track(n,d)}catch(e){}}};
  if(UMAMI.id){const s=document.createElement("script");s.defer=true;s.src=UMAMI.src;s.dataset.websiteId=UMAMI.id;
    if(UMAMI.domains)s.dataset.domains=UMAMI.domains;s.onload=flush;document.head.append(s);}
  return (name,data)=>{if(!UMAMI.id)return;q.push([name,data||{}]);if(q.length>40)q.shift();flush();};
})();
// Register buttons anywhere on the site: which page, and where on it
document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest('a[href$="register.html"],a[data-reg],a[data-reg-label]');if(!a)return;
  const page=(location.pathname.split("/").pop()||"index.html").replace(".html","")||"index";
  const place=a.closest("nav")?"menu":a.closest(".home-hero")?"home hero":a.closest("footer")?"footer":"page";
  track("register-click",{page,place});
});

// ---------- Team registration ----------
// REG.api is the Apps Script web app URL (apps-script/SETUP.md): the test deployment on the preview site,
// the live deployment on paravaultimate.com. The server's OPEN_AT decides when registration opens;
// REG.openAt is only the fallback when the server can't be reached.
const REG = { api: "https://script.google.com/macros/s/AKfycbzkF7lzC7tdQC1whUB23ey50fKUNwJ-6pIBR7_rmicMuxMKJRL7fX-pHzmdSaqNtmY/exec", openAt: new Date("2026-12-01T19:00:00+05:30"), cap: 24, held: 4, reveal: false };
// REG.reveal: false = every team except the two hosts shows as "Team from <city>" with no name or logo.
// Set it to true only when Anoop says the team names can go public.
// Home hero: countdown to registration opening (visitor's clock; the form itself unlocks on the server's clock)
(function(){
  const box=document.querySelector("[data-regcount]");if(!box)return;
  const parts={d:box.querySelector('[data-rc="d"]'),h:box.querySelector('[data-rc="h"]'),m:box.querySelector('[data-rc="m"]'),s:box.querySelector('[data-rc="s"]')};
  let timer=0;
  const step=()=>{let ms=REG.openAt-Date.now();
    if(ms<=0){
      box.classList.add("is-open");
      const label=box.querySelector(".rc-label");
      if(label&&!(label.textContent||"").includes("We will email you if a slot opens."))
        label.textContent="Registration is open until 15\u00a0January 2027 at 7\u00a0PM\u00a0IST";
      clearInterval(timer);return;}
    const d=Math.floor(ms/864e5);ms-=d*864e5;const h=Math.floor(ms/36e5);ms-=h*36e5;const m=Math.floor(ms/6e4);ms-=m*6e4;const sec=Math.floor(ms/1e3);
    parts.d.textContent=d;parts.h.textContent=String(h).padStart(2,"0");parts.m.textContent=String(m).padStart(2,"0");parts.s.textContent=String(sec).padStart(2,"0");
    box.hidden=false;};
  step();if(!box.classList.contains("is-open"))timer=setInterval(step,1000);
})();
// Home hero: how many teams have confirmed and how many slots are left for Indian teams,
// once registration is open. held (from the teams API, else REG.held) is the number of slots
// reserved for teams based outside India; 0 once those slots have been released.
(function(){
  const el=document.querySelector("[data-hero-slots]");if(!el)return;
  let api=REG.api;
  try{if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){const q=new URLSearchParams(location.search).get("api");if(q)sessionStorage.setItem("regApi",q);api=sessionStorage.getItem("regApi")||api;}}catch(e){}
  if(!api)return;
  fetch(api+(api.includes("?")?"&":"?")+"action=teams",{cache:"no-store"}).then(r=>r.json()).then(j=>{
    if(!j||!j.ok)return;
    const skew=typeof j.now==="number"?j.now-Date.now():0;
    const openAt=j.openAt?new Date(j.openAt):REG.openAt;
    const timeOpen=Date.now()+skew>=openAt.getTime();
    const open=typeof j.open==="boolean"?j.open&&timeOpen:timeOpen;
    if(!open)return;
    const conf=(Array.isArray(j.teams)?j.teams:[]).filter(t=>t.status==="Confirmed");
    const n=conf.length,cap=j.cap||REG.cap;
    const held=typeof j.held==="number"?j.held:REG.held;
    const foreign=conf.filter(t=>t.country&&t.country!=="India").length;
    const indianLeft=Math.max(0,cap-(n-foreign)-Math.max(held,foreign)),totalLeft=Math.max(0,cap-n);
    const forIndia=held>0,left=forIndia?indianLeft:totalLeft;
    const full=totalLeft===0||(forIndia&&left===0);
    if(full){
      const label=document.querySelector("[data-regcount] .rc-label");
      if(label){
        const base=(label.textContent||"").trim(),extra="We will email you if a slot opens.";
        if(base&&/is open until/i.test(base)&&base.indexOf(extra)<0)label.textContent=base+". "+extra;
      }
      el.textContent="";el.hidden=true;
      return;
    }
    el.textContent=n===0?(forIndia?`${left} ${left===1?"slot":"slots"} for Indian teams, registration is open.`:`${cap} slots, registration is open.`)
      :`${n} ${n===1?"team has":"teams have"} already confirmed. Only ${left} ${left===1?"slot":"slots"} left${forIndia?" for Indian teams":""}.`;
    el.hidden=false;
  }).catch(()=>{});
})();
(function(){
  const lists=document.getElementById("team-lists"),form=document.querySelector(".reg-form"),labels=document.querySelectorAll("[data-reg-label]");
  if(!lists&&!form&&!labels.length)return;
  let api=REG.api;
  try{if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){const q=new URLSearchParams(location.search).get("api");if(q)sessionStorage.setItem("regApi",q);api=sessionStorage.getItem("regApi")||api;}}catch(e){}
  let state=null,skew=0,lastLoad=0;   // skew: server clock minus this device's clock, so a wrong phone clock can't open the form early or late
  const now=()=>Date.now()+skew;
  const openAt=()=>state&&state.openAt?new Date(state.openAt):REG.openAt;
  const isOpen=()=>now()>=openAt().getTime();
  const inRush=()=>{const t=now(),o=openAt().getTime();return t>o-120000&&t<o+600000;};   // 2 minutes before to 10 minutes after opening
  const when=d=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit",hour12:true}).formatToParts(d).map(x=>[x.type,x.value]));
    return `${p.day} ${p.month} ${p.year} at ${p.hour}${p.minute==="00"?"":":"+p.minute} ${String(p.dayPeriod).toUpperCase()} IST`;};

  // public lists: logo (or a disc), team name, city (and country for teams outside India)
  const disc='<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="26" rx="18" ry="8"/><ellipse cx="24" cy="23" rx="18" ry="8"/></svg>';
  // host teams' logos ship with the site (the sheet has no logo files for them)
  const HOST_LOGOS={kocatchis:"assets/teams/kocatchis.png",kiducatchis:"assets/teams/kiducatchis.png?v=2"};
  const card=t=>{const li=document.createElement("li");li.className="team";
    if(t.host&&!t.logo)t={...t,logo:HOST_LOGOS[String(t.team).toLowerCase()]||""};
    // until REG.reveal is true, teams other than the hosts show only their city: no name, no logo
    if(!REG.reveal&&!t.host)t={status:t.status,team:t.city?"Team from "+t.city:"Team",city:"",country:t.country,logo:""};
    const logo=document.createElement("div");logo.className="team-logo";
    const none=()=>{logo.innerHTML=disc;logo.classList.add("none");};
    if(t.logo){const img=new Image();img.alt="";img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";img.onerror=none;img.src=t.logo;logo.append(img);}else none();
    const txt=document.createElement("div"),n=document.createElement("b");n.textContent=t.team;txt.append(n);
    const where=[t.city,t.country,t.host&&String(t.team).toLowerCase()==="kocatchis"?"host team":""].filter(Boolean).join(", ");if(where){const s=document.createElement("span");s.textContent=where;txt.append(s);}
    li.append(logo,txt);return li;};
  // map of India on the 2027 page: a dot on each city with confirmed teams, the number when more than one.
  // A city shows only if it is in CITIES below (latitude, longitude); add new ones as teams are confirmed.
  // Spellings are matched in lower case with spaces and punctuation removed; ALIASES maps other spellings to the same city.
  const CITIES={kochi:["Kochi",9.93,76.27],bangalore:["Bangalore",12.97,77.59],goa:["Goa",15.49,73.83],pune:["Pune",18.52,73.86],ahmedabad:["Ahmedabad",23.02,72.57],
    udumalpet:["Udumalpet",10.58,77.25],chennai:["Chennai",13.08,80.27],mumbai:["Mumbai",19.08,72.88],hyderabad:["Hyderabad",17.39,78.49],delhi:["Delhi",28.61,77.21],
    gurgaon:["Gurugram",28.46,77.03],noida:["Noida",28.54,77.39],kolkata:["Kolkata",22.57,88.36],chandigarh:["Chandigarh",30.73,76.78],trivandrum:["Thiruvananthapuram",8.52,76.94],
    calicut:["Kozhikode",11.26,75.78],thrissur:["Thrissur",10.53,76.21],coimbatore:["Coimbatore",11.02,76.96],mysore:["Mysuru",12.30,76.64],mangalore:["Mangaluru",12.91,74.86],
    pondicherry:["Puducherry",11.94,79.81],auroville:["Auroville",12.01,79.81],jaipur:["Jaipur",26.91,75.79],bhubaneswar:["Bhubaneswar",20.30,85.82],guwahati:["Guwahati",26.14,91.74],
    shillong:["Shillong",25.58,91.89],dehradun:["Dehradun",30.32,78.03],lucknow:["Lucknow",26.85,80.95],indore:["Indore",22.72,75.86],bhopal:["Bhopal",23.26,77.41],
    nagpur:["Nagpur",21.15,79.09],surat:["Surat",21.17,72.83],vadodara:["Vadodara",22.31,73.18],vizag:["Visakhapatnam",17.69,83.22],vijayawada:["Vijayawada",16.51,80.65],
    madurai:["Madurai",9.93,78.12],trichy:["Tiruchirappalli",10.79,78.70],kottayam:["Kottayam",9.59,76.52],kannur:["Kannur",11.87,75.37],palakkad:["Palakkad",10.79,76.65],
    munnar:["Munnar",10.09,77.06],manipal:["Manipal",13.35,74.79],hubli:["Hubballi",15.36,75.12],belgaum:["Belagavi",15.85,74.50],nashik:["Nashik",20.00,73.79],
    mohali:["Mohali",30.70,76.72],kodaikanal:["Kodaikanal",10.24,77.49],ooty:["Ooty",11.41,76.70],vellore:["Vellore",12.92,79.13],srinagar:["Srinagar",34.08,74.80],
    patna:["Patna",25.59,85.14],ranchi:["Ranchi",23.34,85.31],raipur:["Raipur",21.25,81.63],amritsar:["Amritsar",31.63,74.87],ludhiana:["Ludhiana",30.90,75.86]};
  const ALIASES={cochin:"kochi",ernakulam:"kochi",bengaluru:"bangalore",panaji:"goa",panjim:"goa",margao:"goa",udumalaipettai:"udumalpet",madras:"chennai",bombay:"mumbai",
    newdelhi:"delhi",gurugram:"gurgaon",calcutta:"kolkata",thiruvananthapuram:"trivandrum",kozhikode:"calicut",mysuru:"mysore",mangaluru:"mangalore",puducherry:"pondicherry",
    visakhapatnam:"vizag",tiruchirappalli:"trichy",hubballi:"hubli",belagavi:"belgaum",udhagamandalam:"ooty",baroda:"vadodara",trichur:"thrissur"};
  const MAP={minx:68.143403,maxy:37.054484,k:36.912293,cos:0.927184};   // must match the outline in tournament.html
  const cityKey=c=>{const k=String(c||"").split(",")[0].toLowerCase().replace(/[^a-z]/g,"");return CITIES[k]?k:ALIASES[k]||"";};
  // 2027 page, confirmed list: numbered hint cards with line art of the team's city, then locked slots and a "+N more" card.
  // City art lives in assets/cities/<key>.svg (key = the CITIES key); add the key to ART when a new file is added.
  // Cities without art, and teams outside India, get the generic hills-and-disc picture.
  const ART=["kochi","bangalore","goa","pune","ahmedabad","chennai","mumbai","delhi","hyderabad","kolkata","mysore","trivandrum","coimbatore"],artText={},artReq={};
  const GENERIC='<svg viewBox="0 0 220 100" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="142" cy="26" rx="19" ry="7" style="fill:var(--yellow)"/><path d="M0 72C34 50 70 52 100 64S170 62 220 58"/><path d="M0 90C44 70 100 74 140 84S200 86 220 80"/></g></svg>';
  const LOCK='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect x="12" y="21" width="24" height="18" rx="4"/><path d="M17 21v-5a7 7 0 0 1 14 0v5"/><circle cx="24" cy="30" r="2"/></svg>';
  const setArt=(box,key)=>{
    if(!ART.includes(key))key="generic";   // assets/cities/generic.svg: tea hills and a disc
    if(artText[key]){box.innerHTML=artText[key];return;}
    (artReq[key]=artReq[key]||fetch("assets/cities/"+key+".svg").then(r=>r.ok?r.text():"").then(x=>{if(/^\s*<svg/.test(x))artText[key]=x;}).catch(()=>{}))
      .then(()=>{box.innerHTML=artText[key]||GENERIC;});};
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  // seen: places already shown, so a second team from the same place reads "Another team from ..."
  const hintCard=(t,n,seen)=>{
    if(t.host&&!t.logo)t={...t,logo:HOST_LOGOS[String(t.team).toLowerCase()]||""};
    const li=el("li","hint"),art=el("div","hint-art"),body=el("div","hint-body"),key=t.country?"":cityKey(t.city);
    const city=CITIES[cityKey(t.city)]?CITIES[cityKey(t.city)][0]:String(t.city||"").trim();
    const place=[city,t.country].filter((x,i,a)=>x&&a.indexOf(x)===i).join(", "),id=(t.country?"o:"+t.country+"|":"")+(cityKey(t.city)||city).toLowerCase();
    if(t.host||REG.reveal){
      // hosts (and every team once REG.reveal is true) keep their name and logo
      const fallback=()=>{art.classList.remove("logo");setArt(art,key);};
      if(t.logo){art.classList.add("logo");const img=new Image();img.alt=t.team+" logo";img.loading="lazy";img.decoding="async";img.referrerPolicy="no-referrer";img.onerror=fallback;img.src=t.logo;art.append(img);}else fallback();
      body.append(el("b","",t.team));
      const where=[place,t.host?"host team":""].filter(Boolean).join(", ");if(where)body.append(el("span","",where));
    }else{
      setArt(art,key);
      body.append(document.createTextNode((seen[id]?"Another team":"A team")+" from "),el("b","",place||"a city to be named"),document.createTextNode(" is in"));
    }
    seen[id]=1;li.append(el("span","hint-n",n),art,body);return li;};
  const lockedCard=n=>{const li=el("li","hint locked"),art=el("div","hint-art");art.innerHTML=LOCK;
    const body=el("div","hint-body","Team "+n);body.append(el("span","sr"," (slot still open)"));li.append(el("span","hint-n",n),art,body);return li;};
  const hintCards=(conf,cap)=>{const seen={},free=Math.max(0,cap-conf.length),locked=Math.min(4,free),more=free-locked;
    const out=conf.map((t,i)=>hintCard(t,i+1,seen));
    for(let i=0;i<locked;i++)out.push(lockedCard(conf.length+1+i));
    if(more>0)out.push(el("li","hint more","+"+more+" more"));
    return out;};
  const drawMap=conf=>{const fig=lists.querySelector("[data-tl-map]");if(!fig)return;
    const count={};conf.filter(t=>!t.country).forEach(t=>{const k=cityKey(t.city);if(k)count[k]=(count[k]||0)+1;});
    const keys=Object.keys(count).sort((a,b)=>CITIES[b][1]-CITIES[a][1]);fig.hidden=!keys.length;if(!keys.length)return;
    const ns="http://www.w3.org/2000/svg",el=(n,a)=>{const e=document.createElementNS(ns,n);for(const k in a)e.setAttribute(k,a[k]);return e;};
    fig.querySelector("[data-map-dots]").replaceChildren(...keys.map(k=>{const [,lat,lon]=CITIES[k],n=count[k];
      const x=((lon-MAP.minx)*MAP.cos*MAP.k).toFixed(1),y=((MAP.maxy-lat)*MAP.k).toFixed(1),r=n>1?30:18,g=el("g",{class:"dot"});
      g.append(el("circle",{cx:x,cy:y,r}));
      if(n>1){const t=el("text",{class:"n",x,y});t.textContent=n;g.append(t);}
      return g;}));
    fig.querySelector("svg").setAttribute("aria-label","Map of India with the cities of confirmed teams: "+keys.map(k=>CITIES[k][0]+(count[k]>1?" ("+count[k]+" teams)":"")).join(", "));};
  const render=()=>{
    if(!lists||!state||!Array.isArray(state.teams))return;
    ["Pending","Waitlist"].forEach(s=>{
      const items=state.teams.filter(t=>t.status===s);
      const list=lists.querySelector(`[data-tl="${s}"]`);if(list)list.replaceChildren(...items.map(card));
      const wrap=lists.querySelector(`[data-tl-wrap="${s}"]`);if(wrap)wrap.hidden=!items.length;
    });
    const conf=state.teams.filter(t=>t.status==="Confirmed"),cap=state.cap||REG.cap;
    lists.querySelector('[data-tl="Confirmed"]').replaceChildren(...hintCards(conf,cap));
    const empty=lists.querySelector('[data-tl-empty="Confirmed"]');if(empty)empty.hidden=!!conf.length;
    drawMap(conf);
    lists.querySelector("[data-tl-count]").textContent=cap+" slots. "+(conf.length>=cap?"All "+cap+" confirmed.":conf.length+" confirmed. "+(cap-conf.length)+" to go.");
    const intro=lists.querySelector("[data-tl-intro]");if(intro)intro.hidden=!!REG.reveal;
    // slots held for teams based outside India: how many are still free (0 once released)
    const heldEl=lists.querySelector("[data-tl-held]");
    if(heldEl){const held=typeof state.held==="number"?state.held:REG.held,free=Math.max(0,held-conf.filter(t=>t.country).length);
      heldEl.hidden=!held;heldEl.textContent=`${held} ${held===1?"slot is":"slots are"} reserved for teams based outside India, of which ${free} ${free===1?"remains":"remain"} available. Slots not taken will be released to the waitlist.`;}
    // waitlist: a count only, no team cards
    const waitN=typeof state.waitlist==="number"?state.waitlist:state.teams.filter(t=>t.status==="Waitlist").length,waitWrap=lists.querySelector('[data-tl-wrap="Waitlist"]'),waitEl=lists.querySelector("[data-tl-wait]");
    if(waitWrap)waitWrap.hidden=!waitN;
    if(waitEl)waitEl.textContent=waitN===1?"1 team on the waitlist":waitN+" teams on the waitlist";
  };
  const status=form&&document.querySelector("[data-reg-status]"),fields=form&&form.querySelector("[data-reg-fields]");
  const applyOpen=()=>{
    const open=isOpen();
    labels.forEach(a=>a.textContent=open?"Register your team":"See how to register");
    const empty=lists&&lists.querySelector('[data-tl-empty="Confirmed"]');
    if(empty)empty.textContent=open?"No teams confirmed yet.":"No teams confirmed yet. Registration opens on "+when(openAt())+".";
    if(form&&!form.dataset.sending){
      fields.disabled=!(open&&api);
      status.textContent=!open?"Registration opens on "+when(openAt())+". The form unlocks then, without reloading the page."
        :api?"Registration is open until 15\u00a0January 2027 at 7\u00a0PM\u00a0IST. Teams are queued in the order the form reaches us.":"Registration is open, but the form isn’t connected yet. Please check back shortly.";
    }
  };
  const load=()=>{if(!api)return Promise.resolve();lastLoad=Date.now();const t0=Date.now();
    return fetch(api+(api.includes("?")?"&":"?")+"action=teams",{cache:"no-store"}).then(r=>r.json()).then(j=>{if(j&&j.ok){
      const t1=Date.now();if(typeof j.now==="number"&&t1-t0<5000)skew=j.now-(t0+t1)/2;
      state=j;render();applyOpen();}}).catch(()=>{});};
  // the form unlocks on the second: checks every 15 s, then every second from 2 minutes before opening
  const tick=()=>{applyOpen();const ms=openAt().getTime()-now();setTimeout(tick,ms>120000?15000:ms>0?Math.min(1000,ms+50):15000);};
  tick();load();
  // the team lists refresh every minute, but only every 3 minutes around opening, so the server is free for registrations
  setInterval(()=>{if(inRush()&&Date.now()-lastLoad<180000)return;load();},60000+Math.floor(Math.random()*10000));

  if(!form)return;
  // the form: the amount and reference label follow where the team is based
  const toast=form.querySelector(".toast"),btn=form.querySelector("button.submit"),done=document.querySelector("[data-reg-done]");
  const wrapOf=n=>form.querySelector(`[data-f="${n}"]`);
  const based=()=>(form.querySelector('input[name="based"]:checked')||{}).value||"";
  const onBased=()=>{const b=based();
    wrapOf("country").hidden=b!=="Outside India";
    form.querySelector("[data-pay-due]").innerHTML=b==="India"?"Pay <b>₹12,000</b> (6 players) by UPI using the details above, then add the UTR and a screenshot."
      :b==="Outside India"?"Pay <b>USD 150</b> (6 players) by wire transfer using the details above, charge type <b>OUR</b>, then add the transfer reference and confirmation.":"Choose where your team is based to see the amount.";
    form.querySelector("[data-ref-label]").textContent=b==="Outside India"?"Wire transfer reference":b==="India"?"UPI transaction ID (UTR)":"UTR or transfer reference number";};
  form.querySelectorAll('input[name="based"]').forEach(r=>r.addEventListener("change",()=>{onBased();if(wrapOf("based").querySelector(".err"))check("based");}));

  const err=(n,text)=>{const w=wrapOf(n);let m=w.querySelector(":scope > .err");
    if(!m){m=document.createElement("small");m.className="err";m.id="err-"+n;m.setAttribute("aria-live","polite");w.append(m);
      w.querySelectorAll("input").forEach(i=>i.setAttribute("aria-describedby",((i.getAttribute("aria-describedby")||"")+" "+m.id).trim()));}
    m.textContent=text;w.querySelectorAll("input").forEach(i=>i.setAttribute("aria-invalid",text?"true":"false"));return !text;};
  const val=n=>(form.elements[n].value||"").trim();
  const file=n=>form.elements[n].files[0];
  const MB=1024*1024;
  const rules={
    based:()=>based()?"":"Choose where your team is based.",
    country:()=>based()!=="Outside India"||val("country")?"":"Add your country.",
    team:()=>val("team").length>=2?"":"Add your team name.",
    city:()=>val("city")?"":"Add your city.",
    logo:()=>{const f=file("logo");if(!f)return "";if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type))return "The logo must be a PNG, JPG, WebP or SVG image.";
      return f.type==="image/svg+xml"&&f.size>2*MB?"The logo must be under 2 MB.":"";},
    name:()=>val("name")?"":"Add the contact person’s name.",
    email:()=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))?"":"Enter a valid email, like name@example.com.",
    whatsapp:()=>{const v=val("whatsapp"),d=v.replace(/\D/g,"").length;return /^\+?[\d\s-]+$/.test(v)&&d>=8&&d<=15?"":"Enter a WhatsApp number with country code, like +91 98765 43210.";},
    reference:()=>val("reference").length>=4?"":"Add the reference number from your payment.",
    proof:()=>{const f=file("proof");if(!f)return "Attach a screenshot or PDF of your payment.";
      if(!/^(image\/|application\/pdf$)/.test(f.type))return "The payment proof must be an image or a PDF.";
      return f.type==="application/pdf"&&f.size>5*MB?"The PDF must be under 5 MB.":"";},
    ratio:()=>form.elements.ratio.checked?"":"Confirm your team will have at least 6 men and 6 women.",
    consent:()=>form.elements.consent.checked?"":"Tick to agree, so we can list your team.",
  };
  const check=n=>err(n,rules[n]());
  Object.keys(rules).forEach(n=>{const w=wrapOf(n);w.addEventListener(w.querySelector('input[type="file"],input[type="checkbox"]')?"change":"input",()=>{if(w.querySelector(".err"))check(n);});});

  // images are scaled down in the browser before upload (quicker at 7 PM); PDFs, SVGs and HEIC go as they are
  const asData=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=no;r.readAsDataURL(blob);});
  const shrink=async(f,max,type,q)=>{
    if(!/^image\/(png|jpeg|webp)$/.test(f.type)||!window.createImageBitmap)return f;
    try{const bmp=await createImageBitmap(f),k=Math.min(1,max/Math.max(bmp.width,bmp.height));
      if(k===1&&f.size<MB)return f;
      const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
      const out=await new Promise(r=>c.toBlob(r,type,q));return out&&out.size<f.size?out:f;}catch(e){return f;}};
  const pack=async(f,max,type,q,limit,label)=>{const b=await shrink(f,max,type,q);
    if(b.size>limit*MB)throw new Error(`The ${label} is too large. Please use a file under ${limit} MB.`);
    return {name:f.name,type:b.type||f.type,data:await asData(b)};};

  // At 7 PM the server may be busy. A failed or "busy" attempt is retried for about a minute before the visitor is told.
  // Every attempt carries the same submission ID, so the server registers the team once and replays its answer to a retry.
  const sid=(()=>{try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+Math.random().toString(36).slice(2,12)}})();
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const send=async body=>{
    const waits=[0,3,5,8,12,15,20];let last=null;
    for(let i=0;i<waits.length;i++){
      if(waits[i]){btn.textContent="Server busy, trying again…";
        toast.textContent="Lots of teams are registering right now. We’re retrying automatically. Keep this page open.";toast.classList.remove("bad");toast.classList.add("show","wait");
        await sleep(waits[i]*1000+Math.random()*1000);}
      try{const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),100000);
        const res=await fetch(api,{method:"POST",body,signal:ctl.signal});   // text/plain body: no CORS preflight for Apps Script
        clearTimeout(tm);const j=await res.json();
        if(j&&j.ok===false&&j.retry){last=j;track("reg-retry",{attempt:i+1,why:"server busy"});continue;}
        return j;}catch(x){last=x;track("reg-retry",{attempt:i+1,why:"no answer"});}
    }
    if(last&&last.ok===false)return last;
    throw last||new Error("unreachable");};

  // funnel: started the form, which sections were reached, and whether the visitor left before finishing
  const SECTION={based:"team",country:"team",team:"team",city:"team",logo:"team",name:"contact",email:"contact",whatsapp:"contact",
    reference:"payment",proof:"payment",ratio:"confirm",consent:"confirm"};
  let started=false,finished=false,lastSection="";const reached=new Set();
  form.addEventListener("focusin",e=>{const w=e.target.closest&&e.target.closest("[data-f]");const sec=w&&SECTION[w.dataset.f];if(!sec)return;
    if(!started){started=true;track("reg-form-start");}
    lastSection=sec;if(!reached.has(sec)){reached.add(sec);track("reg-section",{section:sec});}});
  addEventListener("pagehide",()=>{if(started&&!finished){finished=true;track("reg-left-midway",{last_section:lastSection});}});
  const why=t=>/already registered/i.test(t)?"duplicate team":/opens on/i.test(t)?"not open yet":/registering right now/i.test(t)?"server busy":"form problem";

  form.addEventListener("submit",async e=>{
    e.preventDefault();toast.classList.remove("show");
    const bad=Object.keys(rules).filter(n=>!check(n));
    track("reg-submit",{result:bad.length?"missing or wrong fields":"sent"});
    if(bad.length)track("reg-invalid",{fields:bad.join(", ")});
    if(bad.length){(wrapOf(bad[0]).querySelector("input")||wrapOf(bad[0])).focus();return;}
    form.dataset.sending="1";btn.disabled=true;btn.textContent="Sending…";
    const fail=msg=>{delete form.dataset.sending;btn.disabled=false;btn.textContent="Register our team";toast.classList.remove("wait");toast.textContent=msg;toast.classList.add("show","bad");};
    try{
      const proof=await pack(file("proof"),1800,"image/jpeg",.85,5,"payment proof");
      const logo=file("logo")?await pack(file("logo"),600,"image/png",undefined,2,"logo"):null;
      const payload={based:based(),country:val("country"),team:val("team"),city:val("city"),name:val("name"),email:val("email"),whatsapp:val("whatsapp"),
        reference:val("reference"),ratio:form.elements.ratio.checked,consent:form.elements.consent.checked,website:form.elements.website.value,proof,logo};
      payload.sid=sid;
      const j=await send(JSON.stringify(payload));
      toast.classList.remove("show","wait");
      if(!j.ok){track("reg-error",{reason:why(j.error||"")});return fail(j.error||"Something went wrong. Please try again.");}
      finished=true;track("reg-success",{based:payload.based});
      form.hidden=true;done.hidden=false;
      done.querySelector("[data-done-text]").textContent=`${payload.team}’s registration has been received. Your registration ID is ${j.id}. We’ve emailed the details to ${payload.email}, and we’ll email again once your payment is verified.`;
      done.focus();load();
    }catch(x){track("reg-error",{reason:x&&x.message&&/too large/.test(x.message)?"file too large":"server unreachable"});fail(x&&x.message&&/too large/.test(x.message)?x.message:"We couldn’t reach the registration server. Check your connection and try again. If it keeps failing, message Anand or Manu on WhatsApp.");}
  });
})();

// Easter egg: a tea leaf hidden in the venue map caption opens a short note.
(()=>{
  const leaf=document.querySelector(".leaf"),note=document.getElementById("leaf-note");
  if(!leaf||!note)return;
  const set=open=>{note.hidden=!open;leaf.setAttribute("aria-expanded",String(open));if(open)note.querySelector(".leaf-close").focus();};
  leaf.addEventListener("click",()=>set(note.hidden));
  note.querySelector(".leaf-close").addEventListener("click",()=>{set(false);leaf.focus();});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&!note.hidden){set(false);leaf.focus();}});
})();
