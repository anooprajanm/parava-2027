// Homepage only. "The throw": a dashed flight path through the [data-throw] anchors, drawn as you scroll,
// with a disc riding its tip and handwritten notes that appear as the disc passes them.
// #throw-at=<0..1> freezes the drawing at that fraction, for checking.
(()=>{
  const main=document.querySelector("main.home"); if(!main)return;
  const NS="http://www.w3.org/2000/svg";
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const freeze=/throw-at=([\d.]+)/.exec(location.hash);
  const anchors=[...main.querySelectorAll("[data-throw]")];
  const notes=[...main.querySelectorAll(".throw-note")];
  const svg=document.createElementNS(NS,"svg");svg.classList.add("throw");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<defs><mask id="throw-mask" maskUnits="userSpaceOnUse"><path class="throw-reveal"/></mask></defs>'+
    '<path class="throw-line" mask="url(#throw-mask)"/><g class="throw-disc"><ellipse rx="12" ry="5.5"/><ellipse rx="7" ry="3"/></g>';
  main.prepend(svg);
  const line=svg.querySelector(".throw-line"),reveal=svg.querySelector(".throw-reveal"),mask=svg.querySelector("mask"),disc=svg.querySelector(".throw-disc");
  let len=0,samples=[],noteAt=[],ticking=false;

  function point(el){
    const r=el.getBoundingClientRect(),m=main.getBoundingClientRect(),side=el.dataset.throw;
    const x=side==="art"?r.left+r.width*.776-m.left:side==="top"?r.left+r.width/2-m.left:side==="left"?r.left-m.left-28:r.right-m.left+28, y=side==="art"?r.top+r.height*.074-m.top:side==="top"?r.top-m.top-18:r.top+r.height/2-m.top;
    return[x,y];
  }
  function discBottom(){const f=main.querySelector(".home-numbers .growth-discs-wrap"),m=main.getBoundingClientRect();return f?f.getBoundingClientRect().bottom-m.top:0;}
  function build(){
    const W=main.clientWidth,H=main.scrollHeight,narrow=W<760;
    main.classList.toggle("throw-narrow",narrow);
    svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.style.height=H+"px";
    mask.setAttribute("x",-W*.1);mask.setAttribute("y",-H*.1);mask.setAttribute("width",W*1.2);mask.setAttribute("height",H*1.2);
    // it swings between anchors like a hyzer; on phones it keeps to the screen and swings a little less
    const edge=narrow?14:24;
    const P=anchors.map(a=>{const[x,y]=point(a);return[Math.min(Math.max(x,edge),W-edge),y];});
    let d=`M${P[0][0]},${P[0][1]}`;
    for(let i=0;i<P.length-1;i++){
      const[x0,y0]=P[i],[x1,y1]=P[i+1],dy=y1-y0,sw=W*(narrow?.16:.2)*(i%2?-1:1);
      // into the thrower illustration: the line keeps to the empty band above the heading, then drops onto the frisbee
      if(anchors[i+1].dataset.throw==="art"){
        if(narrow){const xr=W-edge-14,g=Math.max(14,(y1-y0)*.08);
          d+=` L${x0},${y0+g} C${x0+(xr-x0)*.3},${y0+g} ${xr},${y0+g*.2} ${xr},${y0+g*1.6} L${xr-10},${y1-g*2.2} C${xr},${y1-g*.6} ${x1+(xr-x1)*.6},${y1-g*.5} ${x1},${y1}`;}
        else d+=` C${x0+(x1-x0)*.55},${y0+dy*.62} ${x1-(x1-x0)*.42},${y1-dy*.02} ${x1},${y1}`;
        continue;}
      // out of the frisbee and down towards the 2027 disc, landing in the gap between the 25 and 24 discs
      if(anchors[i].dataset.throw==="art"){d+=` C${x0+(x1-x0)*.12},${y0+dy*.55} ${x1},${y0+dy*.62} ${x1},${y1}`;continue;}
      // leaving the 2027 disc: out to the right and down past the labels under the discs, then on to the next heading
      if(anchors[i].dataset.throw==="top"&&anchors[i-1]&&anchors[i-1].dataset.throw==="art"){
        const xr=W-edge,yb=discBottom()+ (narrow?26:30);
        d+=` C${x0+(xr-x0)*.3},${y0} ${xr},${y0+(yb-y0)*.12} ${xr},${yb} C${xr},${yb+(y1-yb)*.45} ${x1+sw*.6},${y1-dy*.4} ${x1},${y1}`;
        continue;}
      d+=` C${x0+sw},${y0+dy*.35} ${x1+sw*.6},${y1-dy*.4} ${x1},${y1}`;
    }
    line.setAttribute("d",d);reveal.setAttribute("d",d);
    len=reveal.getTotalLength();reveal.style.strokeDasharray=len;
    samples=[];for(let l=0;l<=len;l+=6)samples.push([l,reveal.getPointAtLength(l).y]);samples.push([len,P[P.length-1][1]]);
    // each note sits next to its anchor and switches on once the path has reached that anchor
    // notes live inside their section's content layer, so convert from main's coordinates to their own containing block
    const m=main.getBoundingClientRect();
    noteAt=notes.map(n=>{const i=+n.dataset.at,[x,y]=P[i],o=(n.offsetParent||main).getBoundingClientRect();
      n.style.left=(x-(o.left-m.left)+(+n.dataset.dx||0))+"px";n.style.top=(y-(o.top-m.top)+(+n.dataset.dy||0))+"px";
      return(samples.find(s=>s[1]>=y-1)||[len])[0];});
    update();
  }
  function lengthAtScroll(){
    if(freeze)return len*Math.min(1,+freeze[1]);
    if(reduce)return len;
    const lineY=innerHeight*.72-main.getBoundingClientRect().top;let L=0;
    for(const[l,y]of samples){if(y<=lineY)L=l;else break;}
    return L;
  }
  function update(){
    ticking=false;
    const L=lengthAtScroll();
    reveal.style.strokeDashoffset=len-L;
    const show=L>0;
    disc.style.display=show?"":"none";
    if(show){const p=reveal.getPointAtLength(L),q=reveal.getPointAtLength(Math.max(0,L-4));
      const a=Math.atan2(p.y-q.y,p.x-q.x)*57.3*.25;disc.setAttribute("transform",`translate(${p.x},${p.y}) rotate(${a.toFixed(1)})`);}
    notes.forEach((n,i)=>n.classList.toggle("on",L>=noteAt[i]-2));
  }
  build();
  new ResizeObserver(build).observe(main);
  if(!freeze&&!reduce)addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
})();

// Teams per edition: count up once when the discs come into view (numbers stay final if frames never run)
(()=>{
  const fig=document.querySelector(".growth-discs");
  if(!fig||/throw-at=/.test(location.hash)||matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;
  const nums=[...fig.querySelectorAll("b[data-count]")];
  const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();
    let t0;const run=t=>{t0??=t;const k=Math.min(1,(t-t0)/1100),e=1-Math.pow(1-k,3);
      nums.forEach(n=>n.textContent=Math.round(+n.dataset.count*e));if(k<1)requestAnimationFrame(run);};
    requestAnimationFrame(run);},{threshold:.4});
  io.observe(fig);
})();

// Munnar weather on the film band: one of three at random per visit, set once the intro has gone.
// It does not respond to taps. The animation pauses while the band is off screen.
document.querySelectorAll(".hero-photo").forEach(p=>{
  const order=["sunny","misty","rainy"];if(!p.querySelector(".wx-layer"))return;
  const start=()=>setTimeout(()=>{p.dataset.wx=order[Math.floor(Math.random()*order.length)];});
  const intro=document.querySelector(".intro"),gone=()=>!intro||getComputedStyle(intro).display==="none"||intro.classList.contains("out")||intro.classList.contains("done");
  if(gone())start();else{let t;const go=()=>{mo.disconnect();clearTimeout(t);setTimeout(start,400);};
    const mo=new MutationObserver(()=>{if(gone())go();});mo.observe(intro,{attributes:true,attributeFilter:["class"]});
    t=setTimeout(go,12000);}   // safety net if the intro is removed without a class change
  if("IntersectionObserver" in window)new IntersectionObserver(es=>es.forEach(e=>p.classList.toggle("off",!e.isIntersecting))).observe(p);
});

// One logo at a time: while the hero logo is on screen, the nav shows only "parava '27"; the small nav logo fades in once the hero logo has scrolled away.
(()=>{
  const heroLogo=document.querySelector(".home-hero .logo"),root=document.documentElement;
  if(!heroLogo||!("IntersectionObserver" in window))return;
  new IntersectionObserver(([e])=>root.classList.toggle("hero-logo-on",e.isIntersecting),{rootMargin:"-80px 0px 0px 0px"}).observe(heroLogo);
})();


// The Munnar film: loads only when the band is near the screen (the phone size on narrow screens), plays muted,
// pauses off screen. Reduced motion or data saving keeps the still frame until the viewer presses play.
(()=>{
  const v=document.querySelector(".film-video"),btn=document.querySelector(".film-toggle");if(!v)return;
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData);
  let held=!!calm,loaded=false;
  const show=paused=>{if(!btn)return;btn.hidden=false;btn.classList.toggle("paused",paused);btn.setAttribute("aria-label",paused?"Play the video":"Pause the video");};
  const load=()=>{if(loaded)return;loaded=true;v.src=matchMedia("(max-width: 768px)").matches?v.dataset.srcNarrow:v.dataset.srcWide;};
  const play=()=>{load();const p=v.play();if(p&&p.catch)p.catch(()=>show(true));};
  v.addEventListener("play",()=>show(false));v.addEventListener("pause",()=>show(true));
  if(btn)btn.addEventListener("click",e=>{e.stopPropagation();if(v.paused){held=false;play();}else{held=true;v.pause();}});
  show(true);
  if(!("IntersectionObserver" in window)){if(!held)play();return;}
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!held)play();}else if(!v.paused)v.pause();}),{rootMargin:"200px 0px"}).observe(v.closest(".film-band"));
})();

// Easter egg: the pull. Hold the thrower illustration (or the spacebar near the top of the page),
// let go when the meter is high, and the disc flies off into the hills. A quick spacebar tap still scrolls.
(()=>{
  const art=document.querySelector(".hero-art");
  if(!art)return;
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  art.classList.add("pull-on");
  art.insertAdjacentHTML("beforeend",
    '<div class="pull-meter" aria-hidden="true"><span class="pull-label">Pull</span><i><b></b></i></div>'+
    '<p class="pull-note" role="status" aria-live="polite"></p>');
  const meter=art.querySelector(".pull-meter"),fill=meter.querySelector("b"),note=art.querySelector(".pull-note");
  const PERIOD=1500;let t0=0,raf=0,charging=false,flying=false,noteTimer=0,power=0;
  const best=()=>{try{return +localStorage.getItem("parava-pull-best")||0}catch(e){return 0}};
  const tick=now=>{const ph=((now-t0)%PERIOD)/PERIOD;power=ph<.5?ph*2:2-ph*2;fill.style.transform=`scaleX(${power.toFixed(3)})`;raf=requestAnimationFrame(tick);};
  const start=()=>{if(charging||flying)return false;charging=true;clearTimeout(noteTimer);note.classList.remove("on");
    art.classList.add("pull-charging");t0=performance.now();raf=requestAnimationFrame(tick);return true;};
  const stop=()=>{charging=false;cancelAnimationFrame(raf);art.classList.remove("pull-charging");fill.style.transform="scaleX(0)";};
  const say=m=>{const b=best(),line=m<25?`${m} m. Shanked it. Hold and try again.`:m<45?`${m} m. Not bad. Save it for 2 April.`:
      m<63?`${m} m. That’s a proper pull. See you on 2 April.`:`${m} m. Deep into their end zone. Bring that arm to Munnar.`;
    if(m>b){try{localStorage.setItem("parava-pull-best",String(m))}catch(e){}}
    note.innerHTML=`<b>${line}</b><small>${m>b&&b?"New best.":"Your best: "+Math.max(m,b)+" m"}</small>`;
    note.classList.add("on");noteTimer=setTimeout(()=>note.classList.remove("on"),6000);};
  const release=()=>{if(!charging)return;const p=power;stop();const m=Math.round(8+p*62);
    if(calm||!art.animate){say(m);return;}
    flying=true;const w=art.clientWidth,h=art.clientHeight;
    const d=document.createElement("span");d.className="pull-disc";d.setAttribute("aria-hidden","true");art.appendChild(d);
    // from the thrower's hand, up over the sky, down into the hills; longer pulls land smaller and nearer the horizon
    const sx=.64*w,sy=.21*h,ex=(.72+.2*p)*w,ey=(.95-.12*p)*h,cx=(sx+ex)/2+.05*w,cy=(.02-.3*p)*h,es=1-.72*p;
    const frames=[];for(let i=0;i<=24;i++){const t=i/24,u=1-t;
      const x=u*u*sx+2*u*t*cx+t*t*ex,y=u*u*sy+2*u*t*cy+t*t*ey,s=1+(es-1)*t;
      frames.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(3)}) rotate(${(-4+t*8).toFixed(1)}deg)`});}
    frames.push({transform:frames[24].transform,opacity:0});
    const a=d.animate(frames,{duration:900+p*1300,easing:"cubic-bezier(.3,.1,.5,1)",fill:"forwards"});
    a.onfinish=()=>{d.remove();flying=false;};setTimeout(()=>say(m),(900+p*1300)*.9);};
  // pointer: press and hold the illustration
  art.addEventListener("pointerdown",e=>{if(e.button>0)return;if(start()){e.preventDefault();try{art.setPointerCapture(e.pointerId)}catch(x){}}});
  art.addEventListener("pointerup",release);
  art.addEventListener("pointercancel",stop);
  art.addEventListener("contextmenu",e=>{if(charging)e.preventDefault();});
  art.addEventListener("dragstart",e=>e.preventDefault());
  // keyboard: hold the spacebar while the illustration is on screen
  let down=0;
  addEventListener("keydown",e=>{
    if(e.code!=="Space"||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const t=e.target;if(t!==document.body&&t!==document.documentElement)return;
    if(document.documentElement.classList.contains("intro-playing"))return;
    const r=art.getBoundingClientRect();if(r.bottom<60||r.top>innerHeight-60)return;
    if(start()){e.preventDefault();down=performance.now();}
  });
  addEventListener("keyup",e=>{if(e.code!=="Space"||!down)return;const held=performance.now()-down;down=0;
    if(held<200){stop();scrollBy({top:innerHeight*.8,behavior:calm?"auto":"smooth"});}else release();});
})();
