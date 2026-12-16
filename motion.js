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
