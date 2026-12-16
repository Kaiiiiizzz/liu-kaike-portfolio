const canvas = document.querySelector(".silk");
const ctx = canvas.getContext("2d");
let animation;
let visible = true;
let lastFrame = 0;
const pointer={x:0,y:0,active:false,strength:0};
const particles=Array.from({length:600},()=>({
  angle:Math.random()*Math.PI*2,
  radius:.24+Math.random()*.98,
  speed:.04+Math.random()*.11,
  size:.4+Math.random()**3*1.25,
  phase:Math.random()*6.28
}));
function followPointer(event){
  const rect=canvas.getBoundingClientRect();
  pointer.x=(event.clientX-rect.left)/rect.width;
  pointer.y=(event.clientY-rect.top)/rect.height;
  pointer.active=true;
}
canvas.parentElement.addEventListener("pointermove",followPointer);
canvas.parentElement.addEventListener("pointerdown",event=>{
  followPointer(event);
  pointer.strength=1.7;
});
for(const type of ["pointerleave","pointercancel","pointerup"]){
  canvas.parentElement.addEventListener(type,()=>pointer.active=false);
}
function drawParticles(t,w,h,scale,mobile){
  pointer.strength+=((pointer.active?1:0)-pointer.strength)*.085;
  const density=w/canvas.clientWidth;
  const range=155*density;
  for(const star of particles){
    const angle=star.angle+t*star.speed;
    const radius=scale*(star.radius+.04*Math.sin(t+star.phase));
    const x=w*(mobile ? .35 : .245)+Math.cos(angle)*radius;
    const y=h*(mobile ? .23 : .55)+Math.sin(angle)*radius*.88;
    const dx=x-pointer.x*w,dy=y-pointer.y*h;
    const distance=Math.hypot(dx,dy);
    const force=pointer.strength*Math.max(0,1-distance/range)**2;
    const push=force*range*.64/Math.max(distance,1);
    const size=density*star.size*(1+force);
    ctx.globalAlpha=Math.min(1,.33+.24*Math.sin(t*2+star.phase)+force);
    ctx.fillStyle=star.phase>3?"#dfbafa":"#ffd8a1";
    ctx.beginPath();
    ctx.arc(x+dx*push,y+dy*push,size,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha=1;
}
function drawSilk(now) {
  if (now-lastFrame < 33 && now!==0) {
    animation=requestAnimationFrame(drawSilk);
    return;
  }
  lastFrame=now;
  const t=now/2900;
  const w=canvas.width, h=canvas.height;
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation="lighter";
  const mobile=canvas.clientWidth<=760;
  const scale=mobile ? w*.82 : Math.min(w*.33,h*.62);
  ctx.setTransform(scale,0,0,scale,w*(mobile ? .35 : .245),h*(mobile ? .23 : .55));
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<185;i++){
      const u=i/184;
      const wave=Math.sin(t+u*3.8+layer*1.4);
      const turn=u*1.3-.64+Math.sin(t*.58)*.17+layer*.63;
      ctx.save();
      ctx.rotate(turn);
      ctx.beginPath();
      ctx.moveTo(-.94+u*.45,-.24+wave*.12);
      ctx.bezierCurveTo(-.58,-1.12+u*.73,.07+wave*.3,-.83,1.32,-.9+u*1.25);
      ctx.bezierCurveTo(.32+wave*.3,-.19,.64,.88-u*.85,-.22,1.17-u*.46);
      ctx.bezierCurveTo(-.86,1.24-u*.65,-1.13,.08,-.94+u*.45,-.24+wave*.12);
      const alpha=.06+.34*Math.sin(Math.PI*u)**2;
      ctx.strokeStyle=layer ? 'rgba(132,87,173,'+alpha+')' : 'rgba(203,163,127,'+alpha+')';
      ctx.lineWidth=.0015;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.resetTransform();
  drawParticles(t,w,h,scale,mobile);
  if(!reduced.matches && visible && !document.hidden) animation=requestAnimationFrame(drawSilk);
}
function resetSilk(){
  cancelAnimationFrame(animation);
  const density=Math.min(devicePixelRatio,1.5);
  canvas.width=Math.round(canvas.clientWidth*density);
  canvas.height=Math.round(canvas.clientHeight*density);
  drawSilk(0);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resetSilk()}).observe(canvas);
window.addEventListener("resize",resetSilk);
document.addEventListener("visibilitychange",resetSilk);
reduced.addEventListener("change",resetSilk);
resetSilk();
const studies=[...document.querySelectorAll(".hall-case")];
const studyTabs=document.querySelector(".study-tabs");
const settings=[
 ["35 → 65 mm · 中景切近景","35 mm · 低机位跟移","50 → 85 mm · 过肩与反打"],
 ["50 → 85 mm · 画外音","50 → 85 mm · 横移显露","40 → 35 mm · 群体调度"],
 ["75 → 40 mm · 前后景","35 → 100 mm · 动作衔接","50 mm · 画内移焦"]
];
function showStudy(i) {
  studies.forEach((study,j)=>{
    if (j!==i) study.querySelector("video").pause();
    study.hidden=j!==i;
    studyTabs.children[j].setAttribute("aria-pressed",String(j===i));
  });
}
studies.forEach((study,i)=>{
  const video=study.querySelector("video");
  const cues=[...study.querySelectorAll("[data-cue]")];
  const tab=document.createElement("button");
  tab.type="button";
  tab.textContent=["多人对峙","角色出场","父女对话"][i];
  tab.addEventListener("click",()=>{
    showStudy(i);
    history.replaceState(null,"","#"+study.id);
  });
  studyTabs.append(tab);
  cues.forEach((cue,j)=>{
    cue.querySelector("small").append("　"+settings[i][j]);
  });
  const transport=document.createElement("div");
  transport.className="transport";
  transport.innerHTML='<div class="time"><span>成片时间轴</span><output></output></div><div class="strip"><i></i><input type="range" min="0" max="1" step="0.01" value="0" aria-label="拖动查看成片"></div>';
  study.append(transport);
  const strip=transport.querySelector(".strip");
  strip.style.backgroundImage="url("+video.id.split("-")[0]+"-strip.jpg)";
  const preview=document.createElement("div");
  preview.className="scrub-preview";
  preview.style.backgroundImage=strip.style.backgroundImage;
  transport.append(preview);
  strip.addEventListener("pointermove",event=>{
    if(event.pointerType!=="mouse") return;
    const box=strip.getBoundingClientRect();
    const offset=Math.max(0,Math.min(box.width,event.clientX-box.left));
    const frame=Math.min(17,Math.floor(offset/box.width*18));
    preview.style.left=Math.max(50,Math.min(box.width-50,offset))+"px";
    preview.style.backgroundPosition=(frame/17*100)+"% center";
    preview.hidden=false;
  });
  preview.hidden=true;
  strip.addEventListener("pointerleave",()=>preview.hidden=true);
  const input=strip.querySelector("input");
  const output=transport.querySelector("output");
  function sync(){
    const time=video.currentTime;
    const duration=video.duration||0;
    input.max=duration||1;
    input.value=time;
    strip.style.setProperty("--playhead", (time/(duration||1)*100)+"%");
    output.textContent=time.toFixed(1)+" / "+duration.toFixed(1)+" s";
    const active=cues.findLast(cue=>Number(cue.dataset.cue)<=time);
    cues.forEach(cue=>cue.classList.toggle("current",cue===active));
  }
  input.addEventListener("input",()=>{
    video.currentTime=Number(input.value);
    sync();
  });
  ["loadedmetadata","timeupdate","seeked"].forEach(event=>video.addEventListener(event,sync));
  sync();
});
function followLink(){
  const n=studies.findIndex(study=>"#"+study.id===location.hash);
  if(n>=0){
    showStudy(n);
    document.querySelector("#studies-title").scrollIntoView();
  }
}
showStudy(0);
followLink();
window.addEventListener("hashchange",followLink);

function setupShowcase(){
  const reader = document.querySelector(".film-reader");
  const titles = reader.querySelector(".reader-titles");
  const windowEl = reader.querySelector(".poster-window");
  const films = Array.from(document.querySelectorAll(".film:has(.metric)"), (card, i) => {
    const name = card.querySelector("h3").textContent;
    const img = i ? new Image() : windowEl.querySelector("img");
    if (i) {
      img.src = card.querySelector("img").src;
      img.alt = "";
      windowEl.append(img);
    }
    // Stack all titles in one grid cell so they reserve the tallest title's height.
    const title = i ? document.createElement("h2") : titles.firstElementChild;
    if (i) {
      title.textContent = name;
      title.lang = "en";
      title.setAttribute("aria-hidden", "true");
      titles.append(title);
    }
    return {img, title, name, href:card.querySelector(".coverlink").href, metricLabel:card.querySelector(".metric span").textContent === "整剧热度" ? "ReelShort 热度" : "整剧累计追剧", score:card.querySelector(".metric strong")};
  });
  const indicators = reader.querySelector(".reader-dots");
  const dots = films.map(({img}, position) => {
    const dot = document.createElement("span");
    dot.classList.toggle("is-active", position === 0);
    indicators.append(dot);
    function activate() {
      if (!img.dataset.layer) return;
      selectFilm(position);
      schedule();
    }
    img.addEventListener("click", activate);
    img.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
    return dot;
  });
  let index = 0;
  let requested = 0;
  function layerPosters(active) {
    films.forEach(({img, name}, position) => {
      const offset = (position - active + films.length) % films.length;
      img.dataset.layer = offset === 1 ? "after" : offset === films.length - 1 ? "before" : "";
      if (img.dataset.layer) {
        img.setAttribute("role", "button");
        img.tabIndex = 0;
        img.setAttribute("aria-label", (img.dataset.layer === "before" ? "上一部：" : "下一部：") + name);
      } else {
        img.removeAttribute("role");
        img.removeAttribute("tabindex");
        img.removeAttribute("aria-label");
      }
    });
  }
  const platform=reader.querySelector(".platform");
  const total=reader.querySelector(".reader-metric strong");
  const label=reader.querySelector(".reader-metric span");
  const watch=reader.querySelector(".reader-watch");
  const hues=[0,-43,32,18,-26];
  let counting;
  function caption(position){
    const film=films[position];
    reader.querySelector(".edition").textContent="N° 0"+(position+1)+"   /   04";
    reader.style.setProperty("--wash","url("+film.img.src+")");
    platform.textContent=film.href.includes("reelshort.com")?"ReelShort":"NetShort";
    watch.href=film.href;
    label.textContent=film.score.parentElement.querySelector("span").textContent;
    canvas.style.filter="hue-rotate("+hues[position]+"deg)";
    reader.style.setProperty("--cover","url("+film.img.src+")");
    cancelAnimationFrame(counting);
    const value=parseFloat(film.score.textContent);
    const start=performance.now();
    function update(now){
      const progress=reduced.matches ? 1 : Math.min(1,(now-start)/500);
      total.firstChild.nodeValue=(value*(1-(1-progress)**3)).toFixed(2);
      if(progress<1) counting=requestAnimationFrame(update);
    }
    if (total.textContent!==film.score.textContent) counting=requestAnimationFrame(update);
  }
  layerPosters(0);
  caption(0);
  reader.addEventListener("pointermove",event=>{
    if(reduced.matches||event.pointerType!=="mouse")return;
    const rect=reader.getBoundingClientRect();
    reader.style.setProperty("--yaw",((event.clientX-rect.left)/rect.width-.5)*13+"deg");
    reader.style.setProperty("--shine",100*(event.clientX-rect.left)/rect.width+"%");
  });
  reader.addEventListener("pointerleave",()=>reader.style.setProperty("--yaw","0deg"));
  async function selectFilm(next) {
    requested = next;
    const film = films[next];
    if (!film.img.complete || !film.img.naturalWidth) {
      try { await film.img.decode(); } catch { return; }
    }
    if (next !== requested || next === index) return;
    films[index].img.classList.remove("is-current");
    films[index].img.alt = "";
    films[index].title.setAttribute("aria-hidden", "true");
    film.img.alt = film.name + " 官方海报";
    film.img.classList.add("is-current");
    film.title.removeAttribute("aria-hidden");
    caption(next);
    dots[index].classList.remove("is-active");
    dots[next].classList.add("is-active");
    index = next;
    layerPosters(index);
  }
  let onScreen = true;
  let timer;
  function schedule() {
    clearInterval(timer);
    const rotate = !reduced.matches && onScreen &&
      !document.hidden && !reader.querySelector(":focus-visible") && !reader.querySelector(".reader-watch:hover");
    titles.setAttribute("aria-live", rotate ? "off" : "polite");
    if (rotate) timer = setInterval(() => selectFilm((index + 1) % films.length), 7000);
  }
  const watchLink = reader.querySelector(".reader-watch");
  ["mouseenter", "mouseleave"].forEach(event => watchLink.addEventListener(event, schedule));
  ["focusin", "focusout"].forEach(event =>
    reader.addEventListener(event, () => setTimeout(schedule, 0))
  );
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    }).observe(reader);
  }
  schedule();
  
}
setupShowcase();
