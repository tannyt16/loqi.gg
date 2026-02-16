// script.js 

const BG_COUNT = 16;
const BG_EXT = "jpg"; // change to png if needed

function pickRandomBackground() {
  const n = Math.floor(Math.random() * BG_COUNT) + 1;
  const url = `backgrounds/bg${n}.${BG_EXT}`;
  document.body.classList.add("bg");
  document.body.style.backgroundImage = `url("${url}")`;
}

/* YouTube */
const YT_CHANNEL_ID = "UCGVpJDhZifuozKgHSAca5oA";

function channelIdToUploadsListId(channelId){
  if(!channelId || !channelId.startsWith("UC") || channelId.length < 5) return "";
  return "UULF" + channelId.slice(2);
}
function setYouTubeFrame(){
  const frame = document.getElementById("ytFrame");
  if(!frame) return;
  const listId = channelIdToUploadsListId(YT_CHANNEL_ID);
  if(!listId){
    frame.src = "about:blank";
    frame.style.background = "rgba(0,0,0,0.25)";
    return;
  }
  frame.src = `https://www.youtube.com/embed/videoseries?list=${listId}&rel=0&modestbranding=1`;
;
;
}

/* nav */
function isSmall(){ return window.matchMedia("(max-width: 720px)").matches; }

function applyNavDefault(){
  const shell = document.getElementById("shell");
  const nav = document.getElementById("nav");
  if(!shell || !nav) return;

  // desktop: nav visible on refresh
  shell.classList.remove("nav-collapsed");

  // small: nav drawer closed on refresh
  nav.classList.remove("open");
}

function toggleNav(){
  const shell = document.getElementById("shell");
  const nav = document.getElementById("nav");
  if(!shell || !nav) return;

  if(isSmall()){
    nav.classList.toggle("open");            // mobile drawer
  }else{
    shell.classList.toggle("nav-collapsed"); // desktop hide/show
  }
}

function closeNavAfterClick(){
  const shell = document.getElementById("shell");
  const nav = document.getElementById("nav");
  if(!shell || !nav) return;

  if(isSmall()){
    nav.classList.remove("open");
  }
}
/* mode */

function setMode(isDark){
  document.body.classList.toggle("dark", isDark);
  localStorage.setItem("loqi_mode", isDark ? "dark" : "light");
}
function loadMode(){
  const saved = localStorage.getItem("loqi_mode");
  setMode(saved === "dark");
}

/* click flash */
function flash(el){
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
  setTimeout(()=> el.classList.remove("flash"), 160);
}

/* tiny, slow, wide ripples */
function makeWaterRipples(x, y){
  const r1 = document.createElement("div");
  r1.className = "ripple r1";
  r1.style.left = x + "px";
  r1.style.top  = y + "px";

  const r2 = document.createElement("div");
  r2.className = "ripple r2";
  r2.style.left = x + "px";
  r2.style.top  = y + "px";

  const r3 = document.createElement("div");
  r3.className = "ripple r3";
  r3.style.left = x + "px";
  r3.style.top  = y + "px";

  document.body.appendChild(r1);
  document.body.appendChild(r2);
  document.body.appendChild(r3);

  const cleanup = (el) => el.addEventListener("animationend", () => el.remove(), { once:true });
  cleanup(r1); cleanup(r2); cleanup(r3);
}

function wireBackgroundRipples(){
  document.addEventListener("click",(e)=>{
    const shell = document.getElementById("shell");
    const r = shell.getBoundingClientRect();
    const inside = (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
    if(inside) return;
    makeWaterRipples(e.clientX, e.clientY);
  });
}

/* bubbles */
const BUBBLE_PNG = "bubble.png";

function ensureBubbleLayer(){
  let layer = document.getElementById("bubbleLayer");
  if(!layer){
    layer = document.createElement("div");
    layer.id = "bubbleLayer";
    document.body.appendChild(layer);
  }
  return layer;
}

function popBubble(img, anim){
  img.classList.add("pop");
  if(anim) anim.cancel();
  setTimeout(()=> img.remove(), 120);
}

function spawnBubblesBurst(count=22){
  const layer = ensureBubbleLayer();
  const w = window.innerWidth;
  const h = window.innerHeight;

  for(let i=0;i<count;i++){
    const img = document.createElement("img");
    img.className = "bubble";
    img.src = BUBBLE_PNG;
    img.alt = "";

    const isBig = Math.random() < 0.28;
    const size = isBig ? (140 + Math.random()*160) : (60 + Math.random()*90);

    img.style.width  = size + "px";
    img.style.height = size + "px";
    img.style.left   = (Math.random()*(w - size)) + "px";
    img.style.top    = (h + 20 + Math.random()*120) + "px";

    // slower float
    const drift = (Math.random()*220 - 110);
    const dur =  (13000 + Math.random()*7500);

    const anim = img.animate([
      { transform:`translate(0,0)`, opacity:0.90 },
      { transform:`translate(${drift}px, ${-(h + 320)}px)`, opacity:0.86 }
    ], { duration: dur, easing:"ease-out", fill:"forwards" });

    // pop: CLICK + TOUCH (mobile)
    img.addEventListener("click", (e)=>{
      e.stopPropagation();
      playBubblePopSfx();
      popBubble(img, anim);
    });

    img.addEventListener("touchstart", (e)=>{
      e.preventDefault();
      e.stopPropagation();
      playBubblePopSfx();
      popBubble(img, anim);
    }, { passive:false });

    // cleanup
    setTimeout(()=> img.remove(), dur + 300);
    layer.appendChild(img);
  }
}

/* audio */
// audio paths (change these if your files live elsewhere)
const CLICK_SFX_URL = "sounds/click.mp3";
const BUBBLE_POP_SFX_URL = "sounds/bubble-pop.mp3";
const BUBBLE_RELEASE_SFX_URL = "sounds/bubble.mp3"; // bubble button "release" sound

function playSfx(url, volume=0.9){
  if(!url) return;
  try{
    const a = new Audio(url);
    a.preload = "auto";
    a.volume = volume;
    a.currentTime = 0;
    a.play().catch(()=>{});
  }catch(_){ }
}

function playClickSfx(){
  playSfx(CLICK_SFX_URL, 0.45);
}

function playBubblePopSfx(){
  playSfx(BUBBLE_POP_SFX_URL, 0.55);
}

function playBubbleReleaseSfx(){
  // bubble button click (60% volume) with hard cut after 2.5s
  if(!BUBBLE_RELEASE_SFX_URL) return;
  try{
    const a = new Audio(BUBBLE_RELEASE_SFX_URL);
    a.preload = "auto";
    a.volume = 0.20;
    a.currentTime = 0;
    a.play().catch(()=>{});

    setTimeout(() => {
      try{ a.pause(); a.currentTime = 0; }catch(_){}
    }, 2000);
  }catch(_){}
}


const BGM_VOLUME = 0.60;


// iOS Safari often ignores programmatic <audio>.volume changes.
// This routes the media element through a WebAudio GainNode when possible (after a user gesture).
let _audioCtx = null;
const _gainNodes = new WeakMap(); // mediaEl -> GainNode

function getAudioContext(){
  if(_audioCtx) return _audioCtx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if(!Ctx) return null;
  _audioCtx = new Ctx();
  return _audioCtx;
}

function attachGainToMediaElement(mediaEl, gainValue){
  if(!mediaEl) return;
  // Don't create multiple source nodes for the same element
  if(_gainNodes.has(mediaEl)) {
    const g = _gainNodes.get(mediaEl);
    g.gain.value = gainValue;
    return;
  }
  const ctx = getAudioContext();
  if(!ctx) return;

  try{
    const source = ctx.createMediaElementSource(mediaEl);
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    source.connect(gain);
    gain.connect(ctx.destination);
    _gainNodes.set(mediaEl, gain);
  }catch(_){
    // If it fails (e.g., already connected elsewhere), fall back to element volume.
    try{ mediaEl.volume = gainValue; }catch(__){}
  }
}

function ensureAudioContextRunning(){
  const ctx = getAudioContext();
  if(!ctx) return;
  if(ctx.state === "suspended"){
    ctx.resume().catch(()=>{});
  }
}

const BGM_TRACKS = [
  "sounds/bgm.mp3",
  "sounds/bgm2.mp3",
  "sounds/bgm3.mp3",
  "sounds/bgm4.mp3",
  "sounds/bgm5.mp3",
  "sounds/bgm6.mp3",
  "sounds/bgm7.mp3"
];


function pickRandomBgmTrack(){
  return BGM_TRACKS[Math.floor(Math.random() * BGM_TRACKS.length)];
}

function setBgmSources(track){
  // footer player (the one with controls)
  const player = document.getElementById("bgm");
  if(player){
    player.src = track;
    player.loop = true;
    player.autoplay = true;
    player.volume = BGM_VOLUME;
    attachGainToMediaElement(player, BGM_VOLUME);
    player.load();
  }

  // optional hidden loop audio (kept for backwards compatibility)
  const bg = document.getElementById("bgMusic");
  if(bg){
    bg.src = track;
    bg.loop = true;
    bg.volume = BGM_VOLUME;
    attachGainToMediaElement(bg, BGM_VOLUME);
    bg.load();
  }
}
function tryAutoplayBgm(){
  const player = document.getElementById("bgm");
  if(!player) return;

  const note = document.querySelector(".music-note");
  const onOk = ()=>{
    ensureAudioContextRunning();
    if(note) note.style.display = "none";
  };
const onBlocked = ()=>{
  if(note) note.style.display = "";

  const unlock = () => {
    ensureAudioContextRunning();
    player.play().then(onOk).catch(()=>{});
    window.removeEventListener("touchstart", unlock, true);
    window.removeEventListener("click", unlock, true);
    window.removeEventListener("pointerdown", unlock, true);
  };

  // iPhone Safari reliably needs touchstart/click
  window.addEventListener("touchstart", unlock, { once:true, passive:true, capture:true });
  window.addEventListener("click", unlock, { once:true, capture:true });
  window.addEventListener("pointerdown", unlock, { once:true, capture:true });
};

  // attempt immediately
  player.play().then(onOk).catch(onBlocked);
}


function playBubbleSfx(){
  // kept for compatibility (bubble button click)
  playBubbleReleaseSfx();
}

function playBackgroundMusic(){
  const player = document.getElementById("bgm");
  if(!player) return;
  try{
    if(player.paused){
      player.volume = BGM_VOLUME;
    attachGainToMediaElement(player, BGM_VOLUME);
      player.play().catch(()=>{});
    }
  }catch(_){ }
}

/* init */
document.addEventListener("DOMContentLoaded", ()=>{
  pickRandomBackground();
  loadMode();
  setYouTubeFrame();

  // pick a random song for both the player + loop audio
  setBgmSources(pickRandomBgmTrack());
  // apply volume control (WebAudio gain when possible)
  attachGainToMediaElement(document.getElementById("bgm"), BGM_VOLUME);
  attachGainToMediaElement(document.getElementById("bgMusic"), BGM_VOLUME);

  tryAutoplayBgm();

  document.getElementById("navToggle")?.addEventListener("click", (e)=>{
    flash(e.currentTarget);
    toggleNav();
  });

  applyNavDefault();

  // click sound for any button/link (except audio controls and bubbles)
  document.addEventListener("pointerdown", (e)=>{
    const t = e.target;
    if(!t) return;
    if(t.closest?.(".music, audio")) return;
    if(t.closest?.(".bubble")) return;
    if(t.closest?.("button, .navbtn, a, .icon-btn, .social-buttons a, .social-buttons button")) playClickSfx();
  }, true);


  // show bubbles only on home page
  const bubbleBtn = document.getElementById("bubbleBtn");
  if(bubbleBtn && !document.body.classList.contains("home")) bubbleBtn.style.display = "none";

document.querySelectorAll(".navbtn").forEach(btn=>{
    btn.addEventListener("click", (e)=>{
      flash(e.currentTarget);
      const page = e.currentTarget.dataset.page;
      if(page) window.location.href = `${page}.html`;
      closeNavAfterClick();
    });
  });

document.querySelectorAll(".icon-btn").forEach(a=>{
    a.addEventListener("click",(e)=> flash(e.currentTarget));
  });

  document.getElementById("modeBtn").addEventListener("click", (e)=>{
    flash(e.currentTarget);
    setMode(!document.body.classList.contains("dark"));
  });

  document.getElementById("bubbleBtn")?.addEventListener("click", (e)=>{
    flash(e.currentTarget);
    playBubbleSfx();
    spawnBubblesBurst(32);
  });

  window.addEventListener("resize", ()=>{
    if(isSmall()) document.getElementById("nav")?.classList.remove("open");
  });

  // start looping background music on the first user interaction (autoplay rules)
  window.addEventListener("pointerdown", () => {
    playBackgroundMusic();
  }, { once:true });

  wireBackgroundRipples();
});
// create/keep ONE bgm element per page
const bgm = new Audio('/bgm.mp3');   // change to your path
bgm.loop = true;
bgm.preload = 'auto';
bgm.playsInline = true;

// if you use Web Audio anywhere, keep a reference:
const AC = window.AudioContext || window.webkitAudioContext;
const audioCtx = AC ? new AC() : null;

function startBgmFromGesture() {
  // IMPORTANT: undo any autoplay-mute hack
  bgm.muted = false;
  bgm.volume = 1; // keep it 1 while testing

  // If you have an AudioContext, resume it in the gesture too
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(()=>{});
  }

  // Try play *inside* the gesture
  bgm.play().catch((e) => {
    console.log('bgm play blocked:', e);
  });
}

// Safari tends to accept click / pointerup / mouseup as “real” gestures
window.addEventListener('pointerup', startBgmFromGesture, { once: true });
window.addEventListener('click', startBgmFromGesture, { once: true });




(function loqiVizAndPaint(){
  function initPaint(){
    const btn = document.getElementById("paintBtn");
    const overlay = document.getElementById("paintOverlay");
    const close = document.getElementById("paintClose");
    const frame = document.getElementById("paintFrame");
    if(!btn || !overlay || !close || !frame) return;

    const open = () => {
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      if(!frame.src) frame.src = "https://jspaint.app/";
    };

    const shut = () => {
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
    };

    btn.addEventListener("click", open);
    close.addEventListener("click", shut);
    overlay.addEventListener("click", (e)=>{ if(e.target === overlay) shut(); });
    document.addEventListener("keydown", (e)=>{ if(e.key === "Escape") shut(); });
  }

  function initVisualizer(){
    const canvas = document.getElementById("viz");
    const audioEl = document.getElementById("bgm");
    if(!canvas) return;

    const g = canvas.getContext("2d");
    const bars = 32;

    // fake fallback (always works)
    let t = 0;
    function drawFake(){
      g.clearRect(0,0,canvas.width,canvas.height);
      const gap = 3;
      const barW = Math.max(2, Math.floor((canvas.width - gap*(bars-1)) / bars));
      for(let i=0;i<bars;i++){
        const v = (Math.sin(t*0.06 + i*0.45) * 0.5 + 0.5);
        const h = Math.floor((18 + v*160) * (canvas.height/200));
        const x = i*(barW+gap);
        const y = canvas.height - h;
        g.fillRect(x, y, barW, h);
      }
      t++;
      requestAnimationFrame(drawFake);
    }

    // try real analyser
    if(!audioEl) { drawFake(); return; }

    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) { drawFake(); return; }

    let ac, analyser, src, data;
    try{
      ac = new AC();
      analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      data = new Uint8Array(analyser.frequencyBinCount);

      // This can throw if your existing code already created a MediaElementSource for #bgm.
      src = ac.createMediaElementSource(audioEl);

      src.connect(analyser);
      analyser.connect(ac.destination);

      const resume = () => { if(ac.state === "suspended") ac.resume().catch(()=>{}); };
      window.addEventListener("pointerdown", resume, { passive:true });

      function drawReal(){
        analyser.getByteFrequencyData(data);

        g.clearRect(0,0,canvas.width,canvas.height);
        const gap = 3;
        const barW = Math.max(2, Math.floor((canvas.width - gap*(bars-1)) / bars));
        const step = Math.max(1, Math.floor(data.length / bars));

        for(let i=0;i<bars;i++){
          const v = (data[i*step] || 0) / 255;
          const h = Math.floor(v * (canvas.height - 6));
          const x = i*(barW+gap);
          const y = canvas.height - h;
          g.fillRect(x, y, barW, h);
        }
        requestAnimationFrame(drawReal);
      }

      drawReal();
    }catch(_){
      // If real analyser can't attach (common when audio is already routed), use fake.
      drawFake();
    }
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    initPaint();
    initVisualizer();
  });
})();













/* Tag pages that don't have a right sidebar / left nav */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.querySelector(".side")) document.body.classList.add("no-side");
  if (!document.querySelector(".nav")) document.body.classList.add("no-nav");
});

/* Smooth glare motion without jitter (rounded pixels + rAF) */
(() => {
  let raf = 0;
  let mx = 0, my = 0;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;

    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;

      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;

      const x = Math.round(((mx / w) - 0.5) * 36);
      const y = Math.round(((my / h) - 0.5) * 36);

      document.documentElement.style.setProperty("--glareX", x + "px");
      document.documentElement.style.setProperty("--glareY", y + "px");
    });
  }, { passive: true });
})();
(() => {
  // don't run glare-follow on touch devices (mobile Safari will glitch)
  if (matchMedia("(hover: none)").matches) return;

  let raf = 0;
  let mx = 0, my = 0;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;

    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;

      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;

      const x = Math.round(((mx / w) - 0.5) * 36);
      const y = Math.round(((my / h) - 0.5) * 36);

      document.documentElement.style.setProperty("--glareX", x + "px");
      document.documentElement.style.setProperty("--glareY", y + "px");
    });
  }, { passive: true });
})();
