(() => {
  document.documentElement.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Year
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // Sticky nav state + back-to-top
  const nav = $('.nav'), totop = $('.totop');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 10);
    totop.classList.toggle('show', y > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });

  // Reveal on scroll
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });

    // Counters
    const co = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1600;
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick); co.unobserve(el);
    }), { threshold: 0.6 });
    $$('[data-count]').forEach(el => { el.textContent = '0'; co.observe(el); });
  } else {
    $$('.reveal').forEach(el => el.classList.add('in'));
  }

  // FAQ accordion (one open at a time)
  $$('.acc__q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.acc__item'), open = !item.classList.contains('open');
    $$('.acc__item.open').forEach(o => { o.classList.remove('open'); $('.acc__q', o).setAttribute('aria-expanded', 'false'); });
    item.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
  }));

  // Get-involved shortcuts preselect the form subject
  $$('[data-subject]').forEach(a => a.addEventListener('click', () => { const s = $('#f-subject'); if (s) { s.value = a.dataset.subject; setTimeout(() => $('#f-name').focus({ preventScroll: true }), 600); } }));

  // Contact form
  const form = $('#contact-form');
  if (!form) return;
  const status = $('.form__status', form), submit = $('button[type=submit]', form);
  const msgs = {
    name: 'Please enter your full name.',
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid phone number (digits, spaces, + or -).',
    subject: 'Please choose a subject.',
    message: 'Please write a message of at least 10 characters.'
  };
  const validate = el => {
    const f = el.closest('.field'); if (!f) return true;
    let ok = el.checkValidity();
    if (el.type === 'email' && el.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value)) ok = false;
    if (el.value.trim() === '' && el.required) ok = false;
    f.classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    $('.err', f).textContent = ok ? '' : msgs[el.name] || 'Please check this field.';
    return ok;
  };
  const fields = $$('input:not([type=hidden]):not(.hp), select, textarea', form);
  fields.forEach(el => {
    el.addEventListener('blur', () => validate(el));
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('invalid')) validate(el); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = 'form__status'; status.textContent = '';
    const bad = fields.filter(el => !validate(el));
    if (bad.length) { bad[0].focus(); status.className = 'form__status bad'; status.textContent = 'Please fix the highlighted fields.'; return; }
    if ($('.hp', form).value) return; // bot
    submit.disabled = true; const label = submit.innerHTML; submit.textContent = 'Sending…';
    try {
      const data = Object.fromEntries(new FormData(form));
      const res = await fetch('https://formsubmit.co/ajax/barkingforabetterpunjab@gmail.com', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success === false || out.success === 'false') throw new Error(out.message || 'Request failed');
      form.reset(); fields.forEach(el => el.closest('.field').classList.remove('invalid'));
      status.className = 'form__status ok';
      status.textContent = 'Thank you! Your message has been sent — our team will get back to you soon. 🐾';
    } catch (err) {
      status.className = 'form__status bad';
      status.innerHTML = 'Sorry, something went wrong sending your message. Please try again, or email us at <a href="mailto:barkingforabetterpunjab@gmail.com">barkingforabetterpunjab@gmail.com</a>.';
    } finally {
      submit.disabled = false; submit.innerHTML = label;
    }
  });
})();
