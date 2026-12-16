const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reduced.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate([{opacity:.45,transform:"translateY(18px)"},{opacity:1,transform:"none"}], {duration:550,easing:"ease-out"});
      observer.unobserve(entry.target);
    }
  }, {threshold:.08});
  document.querySelectorAll(".film, .archive article, .resume article").forEach(item => observer.observe(item));
}


const pose = document.querySelector(".director-pose");
pose.addEventListener("click", () => {
  pose.setAttribute("aria-pressed", String(pose.getAttribute("aria-pressed") !== "true"));
});

const reader = document.querySelector(".film-reader");
const titles = reader.querySelector(".reader-titles");
const windowEl = reader.querySelector(".poster-window");
const films = Array.from(document.querySelectorAll(".film"), (card, i) => {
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
layerPosters(0);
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
  reader.querySelector(".reader-metric span").textContent = film.metricLabel;
  reader.querySelector(".reader-metric strong").replaceChildren(...Array.from(film.score.childNodes, n => n.cloneNode(true)));
  reader.querySelector(".reader-watch").href = film.href;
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

const caseVideos = document.querySelectorAll(".hall-screen video");
caseVideos.forEach(video => video.addEventListener("play", () => {
  caseVideos.forEach(other => {
    if (other !== video && !other.paused) other.pause();
  });
}));
document.querySelectorAll(".hall-shots [data-cue]").forEach(cue => {
  cue.addEventListener("click", () => {
    const sceneVideo = document.getElementById(cue.getAttribute("aria-controls"));
    sceneVideo.currentTime = Number(cue.dataset.cue);
    if (window.matchMedia("(max-width:680px)").matches) {
      sceneVideo.scrollIntoView({block:"center", behavior:reduced.matches ? "instant" : "smooth"});
    }
    sceneVideo.play().catch(() => sceneVideo.focus());
  });
});
