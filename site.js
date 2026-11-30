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

