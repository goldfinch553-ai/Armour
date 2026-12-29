// The particle simulation uses the original photo's coordinate system. Recompute
// the object-fit crop on resize so the stream meets the mould on every device.
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const hero = $('.hero');
const playback = $('.playback');
const progress = $('.track span');
const scene = $('.hero-images');
const movables = new Set();
let paused = motionPreference.matches;
let elapsed = 0, simulationTime = 0, last = 0, frame = 0;
let heroInView = true, holding = false;
const slideSeconds = [8.5, 6.5, 6.5];

function setPlayback(stop) {
  paused = stop;
  root.classList.toggle('paused', paused);
  playback.title = paused ? 'Play motion' : 'Pause motion';
  playback.setAttribute('aria-label', playback.title);
  intro.setAttribute('aria-live', paused ? 'polite' : 'off');
  if (paused) {
    scene.style.transform = '';
    for (const a of movables) a.finish();
    finishCounts();
    progress.style.transform = 'scaleX(' + ((current+1) / slides.length) + ')';
  }
  document.dispatchEvent(new Event('playbackchange'));
  schedule();
}

function animateIn(el, frames, delay = 0, duration = 800) {
  if (paused || !el.animate) return;
  const animation = el.animate(frames, {duration, delay, easing:'cubic-bezier(.18,.78,.21,1)',fill:'backwards'});
  movables.add(animation);
  animation.onfinish = animation.oncancel = () => movables.delete(animation);
}

function present() {
  elapsed = 0;
  if (paused) {
    progress.style.transform = 'scaleX(' + ((current+1)/slides.length) + ')';
    return;
  }
  const title = $('h1');
  const words = title.innerHTML.split('<br>');
  if (words.length === 2) {
    title.innerHTML = words.map(line => '<span class="title-line"><span>' + line + '</span></span>').join(' ');
  }
  $$('.title-line>span').forEach((line,i) => animateIn(line, [
    {transform:'translateY(112%)',opacity:0},{transform:'translateY(0)',opacity:1}
  ], 80 + 125*i, 910));
  animateIn($('.intro .eyebrow'), [{opacity:0,transform:'translateX(-32px)'},{opacity:1,transform:'none'}], 0, 710);
  animateIn($('.intro p'),riseFrames,275,760);
  $$('.actions a').forEach((link,i)=>animateIn(link,riseFrames,390+i*95,680));
}

const riseFrames = [{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}];
intro.addEventListener('slidechange', present);
playback.onclick = () => setPlayback(!paused);
motionPreference.addEventListener('change', e => setPlayback(e.matches));
$('.actions').addEventListener('pointerenter', e => {holding = e.pointerType === 'mouse'});
$('.actions').addEventListener('pointerleave', () => {holding = false});
function schedule() {
  cancelAnimationFrame(frame);
  last = 0;
  if (heroInView && !paused && !document.hidden && !document.querySelector('dialog[open]')) {
    frame = requestAnimationFrame(tick);
  }
}
new IntersectionObserver(([entry])=>{
  heroInView = entry.isIntersecting;
  schedule();
}).observe(hero);
document.addEventListener('visibilitychange',schedule);
const dialogsChanged = new MutationObserver(()=>{
  schedule();
  if (catalog.open) $$('.product-list button').forEach((card,i) => animateIn(card,riseFrames,60+i*38,520));
});
$$('dialog').forEach(dialog=> dialogsChanged.observe(dialog,{attributes:true,attributeFilter:['open']}));

function tick(now) {
  const dt = last ? Math.min(.075,(now-last)/1000) : 0;
  last = now;
  simulationTime += dt;
  if (!holding && !intro.contains(document.activeElement) && !header.classList.contains('open') && scrollY < hero.offsetHeight*.32) {
    elapsed += dt;
    if (elapsed >= slideSeconds[current]) changeSlide(1);
  }
  const fraction = elapsed/slideSeconds[current];
  progress.style.transform = 'scaleX(' + fraction + ')';
  if (current === 0) {
    drawPour(simulationTime,dt);
    // A slow camera move over both layers keeps the stream anchored to the ladle.
    const zoom = 1 + .095*(1-fraction);
    photos[0].style.transform = canvas.style.transform = 'scale(' + zoom + ')';
  }
  else photos[current].style.transform = 'scale(' + (1.12-.12*fraction) + ')';
  frame = requestAnimationFrame(tick);
}

// Each ember has an initial impulse, air drag, gravity and a cooling time.
// A warmed-up particle pool gives the first frame a full spray.
const canvas = $('#pour');
const ctx = canvas.getContext('2d');
const random = (a,b) => a + Math.random()*(b-a);
function fitPour() {
  if (!ctx) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const dpr = Math.min(1.65,devicePixelRatio,1840/w);
  canvas.width = Math.round(w*dpr);
  canvas.height = Math.round(h*dpr);
  const [x,y] = getComputedStyle(photos[0]).objectPosition.split(' ').map(v=>parseFloat(v)/100);
  const s = Math.max(w/1440,h/613);
  ctx.setTransform(s*dpr,0,0,s*dpr,(w-1440*s)*x*dpr,(h-613*s)*y*dpr);
}
new ResizeObserver(fitPour).observe(canvas);
fitPour();

const embers = Array.from({length:330},()=>({life:0,age:0}));
function renew(p,t) {
  const flare = (1 + Math.sin(t*4.9) * Math.cos(t*2.8))*.5;
  const hot = Math.random()<.29;
  p.x = random(952,1010);
  p.y = random(491,504);
  p.vx = random(-510,310) * (.6 + flare*.55);
  p.vy = -random(75,hot?700:435) * (.76 + flare*.38);
  p.g = hot ? 360 : 610;
  p.size = random(.65,hot?3.0:1.65);
  p.life = random(.3,hot?2.05:.88);
  p.age = 0;
}
embers.forEach(p=>{renew(p,0);p.age=Math.random()*p.life});

function glow(x,y,r,colour) {
  const grad = ctx.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,colour);
  grad.addColorStop(1,'rgba(255,74,0,0)');
  ctx.fillStyle=grad;
  ctx.fillRect(x-r,y-r,2*r,2*r);
}

// Falling streaks follow the parabolic stream and accelerate as they descend.
function streamPoint(u, lane, wave) {
  const drop = 32*u + 316*u*u;
  const width = 18 * (1-Math.exp(-drop/19));
  const centre = 1118 - 60*(1-Math.exp(-drop/20)) - 67*(drop/350)**.84;
  return [centre + lane*width + wave*Math.sin(Math.PI*u), 151 + drop];
}
function drawPour(t,dt) {
  if (!ctx) return;
  ctx.clearRect(-1,-1,1442,615);
  ctx.globalCompositeOperation='source-over';
  ctx.lineCap='round';
  for (let i=0;i<74;i++) {
    const u = (t*(1.28+.24*Math.sin(i*83)) + i*.61803)%1;
    const lane = Math.sin(i*13.28);
    const wave = 3*Math.sin(t*9+i);
    ctx.globalAlpha = Math.min(.39,u*2,(1-u)*4);
    ctx.strokeStyle = i%3===0 ? '#ffad18' : '#fffef0';
    ctx.lineWidth = 1.4 + (i%6)*.94;
    ctx.beginPath();
    ctx.moveTo(...streamPoint(u,lane,wave));
    for (let j=1;j<=4;j++) ctx.lineTo(...streamPoint(Math.max(0,u-j*.029),lane,wave));
    ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=.55+.17*Math.sin(t*10)+.09*Math.cos(t*17);
  glow(985,494,188,'#ff6200');
  glow(1065,178,90,'#ff7b00');
  ctx.globalAlpha=.22+.08*Math.sin(3.2*t);
  glow(934+Math.sin(t*2)*24,245+Math.cos(t*3)*40,235,'#ff6400');
  for (const p of embers) {
    p.age += dt;
    if (p.age>=p.life) renew(p,t);
    const a=p.age, drag=Math.exp(-.92*a), k=(1-drag)/.92;
    const x=p.x+p.vx*k, y=p.y+p.vy*k+.5*p.g*a*a;
    if (y>506) {renew(p,t);continue}
    const heat=1-a/p.life;
    const trail=.014*p.size;
    ctx.globalAlpha=heat*.95;
    ctx.strokeStyle=heat>.68?'#ffcf58':heat>.36?'#ff8625':'#ff520a';
    ctx.lineWidth=p.size*.85;
    ctx.beginPath();
    ctx.moveTo(x-p.vx*drag*trail,y-(p.vy*drag+p.g*a)*trail);
    ctx.lineTo(x,y);
    ctx.stroke();
    if(p.size>1.85) glow(x,y,p.size*4.8,'#ff6a0c');
  }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
}

// Section choreography. All content is visible if JavaScript or motion is disabled.
const counts = $$('.metrics dd').map(dd=>{
  const node=[...dd.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
  return {node,value:Number(node.textContent)};
});
let countFrame;
function finishCounts(){
  cancelAnimationFrame(countFrame);
  counts.forEach(c=>c.node.textContent=c.value);
}
const reveal = new IntersectionObserver(entries=>{
  for(const entry of entries) {
    if(!entry.isIntersecting) continue;
    const el=entry.target;
    reveal.unobserve(el);
    if (paused) continue;
    if(el.matches('.metrics')) {
      const start=performance.now()+160;
      const count=now=>{
        const p=Math.max(0,Math.min(1,(now-start)/1400));
        counts.forEach(c=>c.node.textContent=Math.round(c.value*(1-(1-p)**3)));
        if (p<1) countFrame=requestAnimationFrame(count);
      };
      countFrame=requestAnimationFrame(count);
      $$('.metrics>div').forEach((item,i)=>animateIn(item,riseFrames,i*80));
    } else if (el.matches('.visual')) {
      animateIn(el,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],30,1100);
    } else {
      const delay = el.matches('.range,article,details') ? [...el.parentNode.children].filter(n=>n.tagName===el.tagName).indexOf(el)*95 : 0;
      animateIn(el,riseFrames,delay);
    }
  }
},{threshold:.06});
$$('.metrics,.section h2,.range,.visual,details,article,.contact-row').forEach(el=>reveal.observe(el));
const images=$$('.visual img');
function scrollScene() {
  header.style.setProperty('--read',scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  if(paused) return;
  if(scrollY<hero.offsetHeight+5) scene.style.transform='translateY('+(scrollY*.19)+'px)';
  for(const image of images) {
    const {top,height}=image.parentNode.getBoundingClientRect();
    if(top>innerHeight || top+height<0) continue;
    const progress=(innerHeight-top)/(innerHeight+height);
    image.style.transform='translateY('+((progress-.5)*15)+'%) scale(1.16)';
  }
}
window.addEventListener('scroll',scrollScene,{passive:true});
window.addEventListener('resize',scrollScene);
setPlayback(paused);
present();
scrollScene();
animateIn($('.bar'),[{opacity:0,transform:'translateY(-22px)'},{opacity:1,transform:'none'}],0,720);
