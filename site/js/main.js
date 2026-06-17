/* Performance Pool - main JS
   - sticky nav scroll state
   - mobile drawer toggle (with body lock + Escape + link-click close)
   - scroll-reveal via IntersectionObserver + 3s force-visible fallback
   - count-up on .trust-num (with 2s settle fallback, skips years/non-numeric)
   - footer year stamp
   - form: basic client-side validation feedback
*/

(function(){
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // -------- Nav scroll state --------
  const nav = document.querySelector('.nav');
  let lastY = -1;
  function onScroll(){
    const y = window.scrollY;
    if (y === lastY) return;
    lastY = y;
    if (nav){
      if (y > 12) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // -------- Mobile drawer --------
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  function setDrawer(open){
    if (!nav || !toggle) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('nav-open', open);
  }
  if (toggle){
    toggle.addEventListener('click', () => {
      setDrawer(!nav.classList.contains('open'));
    });
  }
  if (navLinks){
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setDrawer(false));
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) setDrawer(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 720 && nav && nav.classList.contains('open')) setDrawer(false);
  });

  // -------- Scroll reveal --------
  const reveals = document.querySelectorAll('.reveal');
  let revealed = new WeakSet();
  function showReveal(el){
    if (revealed.has(el)) return;
    revealed.add(el);
    el.classList.add('in');
  }

  if ('IntersectionObserver' in window && !reduceMotion){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) showReveal(en.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));

    // Layer B: 600ms timeout reveals anything within 2x viewport
    setTimeout(() => {
      const vh = window.innerHeight;
      reveals.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 2) showReveal(el);
      });
    }, 600);

    // Layer C: 3s final fallback: force-reveal every .reveal
    setTimeout(() => {
      reveals.forEach(showReveal);
    }, 3000);
  } else {
    reveals.forEach(showReveal);
  }

  // -------- Count-up on .trust-num --------
  function isCountable(el){
    return el.dataset.count !== undefined && /^\d+$/.test(el.dataset.count);
  }
  function animateCount(el){
    if (el.dataset.done === '1') return;
    const target = parseInt(el.dataset.count, 10);
    const dur = 1100;
    const start = performance.now();
    function tick(now){
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(target * eased);
      el.textContent = v;
      if (t < 1) requestAnimationFrame(tick);
      else { el.textContent = target; el.dataset.done = '1'; }
    }
    requestAnimationFrame(tick);
  }
  const counters = Array.from(document.querySelectorAll('.trust-num')).filter(isCountable);
  if ('IntersectionObserver' in window && !reduceMotion && counters.length){
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting){
          animateCount(en.target);
          cio.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => cio.observe(c));
    // 2s settle fallback
    setTimeout(() => {
      counters.forEach(el => {
        if (el.dataset.done !== '1') {
          el.textContent = el.dataset.count;
          el.dataset.done = '1';
        }
      });
    }, 2500);
  } else {
    counters.forEach(el => { el.textContent = el.dataset.count; el.dataset.done = '1'; });
  }

  // -------- Hero scroll-driven transformation video --------
  // Loads frame sequence and drives canvas playback by scroll position.
  // Desktop uses 113-frame 1600px set (~20 MB); mobile uses 97-frame 800px
  // set (~4.5 MB). Reduced-motion users see the clean "after" frame, no anim.
  const hero = document.querySelector('.hero[data-frame-base]');
  const heroCanvas = hero ? hero.querySelector('.hero-canvas') : null;
  const heroStateText = hero ? hero.querySelector('.state-text') : null;
  const heroPhotoImg = hero ? hero.querySelector('.hero-photo img') : null;

  function isMobile(){ return window.innerWidth <= 720; }

  function shouldRunHeroAnim(){
    return hero && heroCanvas && !reduceMotion && 'requestAnimationFrame' in window;
  }

  if (hero && reduceMotion){
    // Reduced motion: skip animation, show clean "after" frame as static hero
    hero.classList.add('reduced-motion-fallback');
    if (heroPhotoImg){
      heroPhotoImg.src = isMobile()
        ? '/assets/hero-frames-mobile/frame_097.jpg'
        : '/assets/hero-frames/frame_113.jpg';
    }
  }

  if (shouldRunHeroAnim()){
    const useMobile = isMobile();
    const base = useMobile ? hero.dataset.frameBaseMobile : hero.dataset.frameBase;
    const count = useMobile
      ? parseInt(hero.dataset.frameCountMobile, 10)
      : parseInt(hero.dataset.frameCount, 10);
    const ctx = heroCanvas.getContext('2d', { alpha: false });

    // Build frame URLs (frame_001.jpg through frame_113.jpg)
    const frames = [];
    const images = [];
    for (let i = 1; i <= count; i++){
      frames.push(base + 'frame_' + String(i).padStart(3,'0') + '.jpg');
    }

    let loadedCount = 0;
    let currentFrameIdx = -1;
    let canvasReady = false;
    let canvasW = 0, canvasH = 0;

    function sizeCanvas(){
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = hero.querySelector('.hero-pin').clientWidth;
      const h = window.innerHeight;
      heroCanvas.width = w * dpr;
      heroCanvas.height = h * dpr;
      heroCanvas.style.width = w + 'px';
      heroCanvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvasW = w;
      canvasH = h;
    }

    function drawFrame(idx){
      const img = images[idx];
      if (!img || !img.complete || !img.naturalWidth) return;
      // cover-fit center 65% (matches existing .hero-photo object-position)
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const cR = canvasW / canvasH;
      const iR = iw / ih;
      let dw, dh, dx, dy;
      if (iR > cR){
        dh = canvasH;
        dw = dh * iR;
        dx = (canvasW - dw) / 2;
        dy = 0;
      } else {
        dw = canvasW;
        dh = dw / iR;
        dx = 0;
        dy = (canvasH - dh) * 0.65;
      }
      ctx.fillStyle = '#0b1d54';
      ctx.fillRect(0, 0, canvasW, canvasH);
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function updateState(progress){
      if (!heroStateText) return;
      let label, state;
      if (progress < 0.15){ label = 'Before Performance Pool'; state = 'before'; }
      else if (progress < 0.85){ label = 'Cleaning in progress'; state = 'cleaning'; }
      else { label = 'After Performance Pool'; state = 'after'; }
      if (hero.dataset.state !== state){
        hero.dataset.state = state;
        heroStateText.textContent = label;
      }
    }

    let pendingScroll = false;
    function onHeroScroll(){
      if (!canvasReady || pendingScroll) return;
      pendingScroll = true;
      requestAnimationFrame(() => {
        pendingScroll = false;
        const rect = hero.getBoundingClientRect();
        const scrollable = rect.height - window.innerHeight;
        if (scrollable <= 0) return;
        let progress = -rect.top / scrollable;
        progress = Math.max(0, Math.min(1, progress));

        const idx = Math.min(count - 1, Math.floor(progress * count));
        if (idx !== currentFrameIdx){
          currentFrameIdx = idx;
          drawFrame(idx);
        }
        updateState(progress);

        if (progress > 0.05) hero.classList.add('scrolled-past');
        else hero.classList.remove('scrolled-past');
      });
    }

    function loadImage(src){
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img); // resolve anyway so we don't block
        img.src = src;
      });
    }

    async function preloadAll(){
      sizeCanvas();
      // load first and last first so we have something to draw immediately
      images[0] = await loadImage(frames[0]);
      drawFrame(0);
      hero.classList.add('canvas-ready');
      canvasReady = true;
      window.addEventListener('scroll', onHeroScroll, { passive: true });
      onHeroScroll();

      // Now stream the rest in batches of 8
      const remaining = [];
      for (let i = 1; i < count; i++) remaining.push(i);
      const batch = 8;
      async function pump(){
        while (remaining.length){
          const slice = remaining.splice(0, batch);
          await Promise.all(slice.map(async i => {
            images[i] = await loadImage(frames[i]);
            loadedCount++;
          }));
        }
      }
      pump();
    }

    window.addEventListener('resize', () => {
      sizeCanvas();
      if (currentFrameIdx >= 0) drawFrame(currentFrameIdx);
    });

    preloadAll();
  }

  // -------- Footer year --------
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // -------- Form: light handling --------
  const form = document.getElementById('quoteForm');
  if (form){
    form.addEventListener('submit', (e) => {
      const name = form.querySelector('#qname');
      const phone = form.querySelector('#qphone');
      if (!name.value.trim() || !phone.value.trim()){
        e.preventDefault();
        if (!name.value.trim()) name.focus();
        else phone.focus();
        return;
      }
      // Allow native mailto: submit to proceed. If Netlify Forms is wired,
      // remove the action= attribute and add data-netlify="true" on the form.
    });
  }

})();
