(() => {
  const gallery = document.querySelector('.pilates-photo');
  const stage = gallery.querySelector('.pilates-stage');
  const slides = Array.from(stage.querySelectorAll('img'));
  const controls = gallery.querySelector('.pilates-controls');
  const toggle = controls.querySelector('[data-play]');
  const counter = controls.querySelector('.pilates-count');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let visible = false;
  let timer;
  let index = 0;

  function show(next) {
    slides[index].hidden = true;
    index = (next + slides.length) % slides.length;
    slides[index].loading = 'eager';
    slides[index].hidden = false;
    counter.textContent = (index + 1) + ' / ' + slides.length;
    slides[(index + 1) % slides.length].loading = 'eager';
  }

  function syncPlayback() {
    clearInterval(timer);
    toggle.textContent = playing ? 'Pause' : 'Play';
    toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    counter.setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing && visible && !document.hidden) {
      timer = setInterval(() => show(index + 1), 3000);
    }
  }

  function step(direction) {
    playing = false;
    syncPlayback();
    show(index + direction);
  }

  controls.querySelector('[data-prev]').addEventListener('click', () => step(-1));
  controls.querySelector('[data-next]').addEventListener('click', () => step(1));
  toggle.addEventListener('click', () => {
    playing = !playing;
    syncPlayback();
  });
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    start = null;
  }, {passive:true});
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
    if (visible) slides[(index + 1) % slides.length].loading = 'eager';
    syncPlayback();
  }, {threshold:0.25}).observe(stage);
  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', () => {
    if (motion.matches) playing = false;
    syncPlayback();
  });
  syncPlayback();
  controls.hidden = false;
})();
