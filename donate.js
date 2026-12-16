(() => {
  const toast = document.getElementById('toast');
  let timer;
  const show = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const fallbackCopy = text => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  };
  document.querySelectorAll('[data-copy]').forEach(btn => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = fallbackCopy(text); }
      if (ok) {
        btn.classList.add('copied'); btn.textContent = 'Copied ✓';
        show(`Copied: ${text}`);
        setTimeout(() => { btn.classList.remove('copied'); btn.textContent = label; }, 1800);
      } else {
        show('Could not copy — please select and copy the text manually.');
      }
    });
  });
})();
