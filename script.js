/* Lanre Odesanya, portfolio. Plain JavaScript, no libraries.
   Every feature here is an enhancement: the pages read in full without it. */
(function () {
  'use strict';
  window.__sr = 1; // tells the one-line script in <head> that this file started

  var doc = document;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if (reveals.length) {
    if (!hasIO || reduce) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    } else {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach(function (el) { rio.observe(el); });
    }
  }

  /* ---------- Counters (true numbers only; text is already final in the HTML) ---------- */
  var nums = $$('.num');
  if (nums.length && hasIO && !reduce) {
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    var run = function (el) {
      var to = parseFloat(el.getAttribute('data-to'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var start = null, dur = 1300;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = (to * easeOut(p)).toFixed(dec);
        if (p < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dec);
      }
      requestAnimationFrame(step);
    };
    var nio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); nio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) {
      el.textContent = (0).toFixed(parseInt(el.getAttribute('data-dec') || '0', 10));
      nio.observe(el);
    });
  }

  /* ---------- Trust it / Check it ---------- */
  var trust = $('#trust-widget');
  if (trust) {
    var answer = $('#trust-answer');
    var head = $('#trust-head');
    var lede = $('#trust-lede');
    var btns = $$('[data-choice]', trust);
    var copy = {
      trust: {
        h: 'Most people would. I would have, until I knew how it was made.',
        p: 'That 1.00 came from a test I set up on purpose.'
      },
      check: {
        h: 'Good. Here is what checking found.',
        p: 'That 1.00 came from a test I set up on purpose.'
      }
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var c = copy[b.getAttribute('data-choice')];
        btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        head.textContent = c.h;
        lede.textContent = c.p;
        answer.hidden = false;
        // restart the grow-in on every choice
        answer.classList.remove('open');
        void answer.offsetWidth;
        requestAnimationFrame(function () { answer.classList.add('open'); });
      });
    });
  }

  /* ---------- Carousel ---------- */
  var car = $('[data-carousel]');
  if (car) {
    var track = $('.track', car);
    var slides = $$('.slide', car);
    var dots = $$('.dot', car);
    var prev = $('[data-prev]', car);
    var next = $('[data-next]', car);
    var count = $('.count', car);
    var cur = -1;

    var setActive = function (i) {
      if (i === cur) return;
      cur = i;
      slides.forEach(function (s, k) { s.classList.toggle('pen-on', k === i); });
      dots.forEach(function (d, k) {
        if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      prev.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
      next.setAttribute('aria-disabled', i === slides.length - 1 ? 'true' : 'false');
      count.textContent = (i + 1) + ' / ' + slides.length;
    };
    var indexNow = function () {
      var w = track.clientWidth || 1;
      return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / w)));
    };
    var goTo = function (i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      setActive(i);
    };

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; setActive(indexNow()); });
    }, { passive: true });

    prev.addEventListener('click', function () { goTo(indexNow() - 1); });
    next.addEventListener('click', function () { goTo(indexNow() + 1); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { goTo(k); }); });

    track.addEventListener('keydown', function (e) {
      var k = e.key, i = indexNow();
      if (k === 'ArrowRight') { e.preventDefault(); goTo(i + 1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); goTo(i - 1); }
      else if (k === 'Home') { e.preventDefault(); goTo(0); }
      else if (k === 'End') { e.preventDefault(); goTo(slides.length - 1); }
    });

    window.addEventListener('resize', function () {
      track.scrollTo({ left: cur * track.clientWidth, behavior: 'auto' });
    });
    setActive(0);
  }

  /* ---------- Skills marquee: visible pause control ---------- */
  var mw = $('.marquee-wrap');
  if (mw) {
    var mb = $('.ctl', mw);
    mb.addEventListener('click', function () {
      var paused = mw.classList.toggle('paused');
      mb.setAttribute('aria-pressed', paused ? 'true' : 'false');
      mb.textContent = paused ? 'Play motion' : 'Pause motion';
    });
  }

  /* ---------- Contact form ---------- */
  var form = $('#contact-form');
  if (form) {
    var status = $('#form-status');
    var btn = $('button[type="submit"]', form);
    var fail = 'Something went wrong. Please email me directly instead.';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      status.hidden = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (r) {
          if (r.ok) {
            form.hidden = true;
            status.textContent = 'Thanks. That reached me. I will get back to you soon.';
            status.hidden = false;
          } else { throw new Error('bad status'); }
        })
        .catch(function () {
          status.textContent = fail;
          status.hidden = false;
          btn.disabled = false;
          btn.textContent = 'Send →';
        });
    });
  }
})();
