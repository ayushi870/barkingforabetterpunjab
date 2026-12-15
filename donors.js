(() => {
  const list = document.getElementById('donor-list');
  if (!list) return;
  const donors = [...list.querySelectorAll('.donor')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Staggered reveal of donor cards
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.1 });
    donors.forEach(d => io.observe(d));
  } else {
    donors.forEach(d => d.classList.add('in'));
  }

  // Search filter
  const input = document.getElementById('donor-search');
  const count = document.getElementById('donor-count');
  const empty = document.getElementById('donor-empty');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  input.addEventListener('input', () => {
    const q = norm(input.value.trim());
    let shown = 0;
    donors.forEach(d => {
      const hit = !q || norm(d.querySelector('.donor__name').textContent).includes(q);
      d.classList.toggle('is-hidden', !hit);
      if (hit) { shown++; d.classList.add('in'); }
    });
    count.textContent = shown;
    empty.hidden = shown !== 0;
  });
})();
