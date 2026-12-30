{
const EMAIL = 'blacksuv056@gmail.com';
const $ = s => document.querySelector(s);

/* Videos load and play only while on screen */
const paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const videos = [...document.querySelectorAll('video')];
const visible = new Set();
const sync = v => {
  if (visible.has(v) && !paused) {
    if (!v.src) v.src = v.dataset.src;
    v.play().catch(() => {});
  } else v.pause();
};
const videoWatch = new IntersectionObserver(entries => {
  for (const e of entries) {
    visible[e.isIntersecting ? 'add' : 'delete'](e.target);
    sync(e.target);
  }
}, { rootMargin: '150px' });
videos.forEach(v => { v.muted = true; videoWatch.observe(v); });

/* Starlight ceiling: stars brighten around the pointer */
const box = $('.stars'), canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
let stars = [], w = 0, h = 0, onScreen = false, frame = 0;
const pointer = { x: -999, y: -999 };
const draw = t => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#f3f7f9';
  for (const s of stars) {
    const near = Math.max(0, 1 - Math.hypot(s.x - pointer.x, s.y - pointer.y) / 170);
    ctx.globalAlpha = Math.min(1, s.a * (0.7 + 0.3 * Math.sin(t / 1100 + s.p)) + near * 0.7);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r + near * 1.1, 0, 7);
    ctx.fill();
  }
};
const loop = t => { draw(t); frame = onScreen && !paused ? requestAnimationFrame(loop) : 0; };
function tick() { if (!frame && onScreen && !paused) frame = requestAnimationFrame(loop); }
new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 2);
  w = box.clientWidth; h = box.clientHeight;
  canvas.width = w * d; canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  stars = Array.from({ length: Math.min(700, Math.round(w * h / 1900)) }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: 0.5 + Math.random() * 0.9, a: 0.15 + Math.random() * 0.6, p: Math.random() * 7
  }));
  /* keep the sky clear behind the text */
  const b = box.getBoundingClientRect(), c = $(".stars-copy").getBoundingClientRect();
  stars = stars.filter(s => s.x > c.right - b.left + 10 || s.y < c.top - b.top - 10 || s.y > c.bottom - b.top + 10);
  draw(0);
}).observe(box);
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; tick(); }).observe(box);
box.addEventListener('pointermove', e => {
  const r = box.getBoundingClientRect();
  pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
});
box.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; });

/* "Request the Escalade" and the service rows prefill the form */
document.addEventListener('click', e => {
  const link = e.target.closest('[data-service],[data-vehicle]');
  if (!link) return;
  if (link.dataset.service) $('#service').value = link.dataset.service;
  if (link.dataset.vehicle) $('#vehicle').value = link.dataset.vehicle;
});

const now = new Date();
$('#date').min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const text = [
    'Hi Mid Night SUV, I would like to reserve a ride.', '',
    `Name: ${f.name}`, `Service: ${f.service}`, `Vehicle: ${f.vehicle}`,
    `Date: ${f.date}`, `Pickup time: ${f.time}`, `Pickup: ${f.pickup}`,
    ...(f.notes.trim() ? [`Details: ${f.notes.trim()}`] : [])
  ].join('\n');
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Ride request: ${f.service}, ${f.date}`)}&body=${encodeURIComponent(text)}`;
  $('#status').textContent = `Your email app should open with the request filled in. Press send to finish. If it doesn’t open, write to ${EMAIL}.`;
});
}
