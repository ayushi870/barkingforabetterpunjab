(() => {
  const form = document.getElementById('donation-form');
  if (!form) return;
  const cfg = window.BFABP_PAYMENTS || {};
  const $ = s => form.querySelector(s);
  const amountInput = $('#gf-amount');
  const amountErr = $('#gf-amount-err');
  const totalEl = $('#gf-total');
  const sumAmount = $('#gf-sum-amount');
  const sumMethod = $('#gf-sum-method');
  const info = $('#gf-info');
  const status = $('#gf-status');
  const fmt = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const MIN = Number(cfg.minimum) || 1;
  const MAX = Number(cfg.maximum) || 999999;

  const METHODS = {
    stripe:          { label: 'Stripe - Credit Card',        link: () => cfg.stripe && cfg.stripe.card,     kind: 'stripe', info: 'Pay securely by credit or debit card, processed by Stripe.' },
    stripe_checkout: { label: 'Stripe - Checkout',           link: () => cfg.stripe && cfg.stripe.checkout, kind: 'stripe', info: 'You’ll complete your donation on Stripe’s secure hosted checkout page.' },
    stripe_sepa:     { label: 'Stripe - SEPA Direct Debit',  link: () => cfg.stripe && cfg.stripe.sepa,     kind: 'stripe', info: 'Pay directly from a euro (SEPA) bank account using your IBAN, processed by Stripe.' },
    stripe_becs:     { label: 'Stripe - BECS Direct Debit',  link: () => cfg.stripe && cfg.stripe.becs,     kind: 'stripe', info: 'Pay directly from an Australian bank account (BSB and account number), processed by Stripe.' },
    paypal:          { label: 'PayPal',                      link: () => null,                              kind: 'paypal', info: 'You’ll be taken to PayPal to log in and confirm your donation.' }
  };

  // ---- amount handling ----
  const parseAmount = v => {
    const n = parseFloat(String(v).replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  };
  const currentAmount = () => parseAmount(amountInput.value);
  const levelRadios = [...form.querySelectorAll('input[name="level"]')];
  const methodRadios = [...form.querySelectorAll('input[name="method"]')];
  const method = () => (methodRadios.find(r => r.checked) || {}).value;

  const validateAmount = () => {
    const n = currentAmount();
    let msg = '';
    if (!Number.isFinite(n) || n <= 0) msg = 'Please enter a donation amount.';
    else if (n < MIN) msg = `The minimum donation is ${fmt(MIN)}.`;
    else if (n > MAX) msg = `The maximum online donation is ${fmt(MAX)}.`;
    amountErr.textContent = msg;
    amountInput.closest('.gf__amount-display').classList.toggle('invalid', !!msg);
    amountInput.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };

  const refresh = () => {
    const n = currentAmount();
    const shown = Number.isFinite(n) && n > 0 ? fmt(n) : '$0.00';
    totalEl.textContent = shown;
    sumAmount.textContent = shown;
    const m = METHODS[method()];
    sumMethod.textContent = m ? m.label : '—';
    info.textContent = m ? m.info : '';
  };

  levelRadios.forEach(r => r.addEventListener('change', () => {
    if (r.value === 'custom') {
      amountInput.value = '';
      amountInput.focus();
    } else {
      amountInput.value = Number(r.value).toLocaleString('en-US', { minimumFractionDigits: 2 });
    }
    validateAmount(); refresh();
  }));

  amountInput.addEventListener('focus', () => {
    const custom = levelRadios.find(r => r.value === 'custom');
    if (!custom.checked && !levelRadios.some(r => r.checked && Number(r.value) === currentAmount())) custom.checked = true;
  });
  amountInput.addEventListener('input', () => {
    amountInput.value = amountInput.value.replace(/[^0-9.,]/g, '');
    const n = currentAmount();
    const match = levelRadios.find(r => r.value !== 'custom' && Number(r.value) === n);
    (match || levelRadios.find(r => r.value === 'custom')).checked = true;
    if (amountErr.textContent) validateAmount();
    refresh();
  });
  amountInput.addEventListener('blur', () => {
    const n = currentAmount();
    if (Number.isFinite(n) && n > 0) amountInput.value = n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    validateAmount(); refresh();
  });
  methodRadios.forEach(r => r.addEventListener('change', () => { status.hidden = true; refresh(); }));

  // ---- personal info validation ----
  const fields = [$('#gf-first'), $('#gf-last'), $('#gf-email')];
  const msgs = { first: 'Please enter your first name.', email: 'Please enter a valid email address.' };
  const validateField = el => {
    const v = el.value.trim();
    let ok = true;
    if (el.required && !v) ok = false;
    if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) ok = false;
    const f = el.closest('.field');
    f.classList.toggle('invalid', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    f.querySelector('.err').textContent = ok ? '' : (msgs[el.name] || 'Please check this field.');
    return ok;
  };
  fields.forEach(el => {
    el.addEventListener('blur', () => validateField(el));
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('invalid')) validateField(el); });
  });

  // ---- gateway routing ----
  const isHttps = u => typeof u === 'string' && /^https:\/\//.test(u.trim());
  const destination = (key, amount, d) => {
    const m = METHODS[key];
    if (m.kind === 'stripe') {
      const link = m.link();
      if (!isHttps(link)) return null;
      const u = new URL(link.trim());
      u.searchParams.set('__prefilled_amount', String(Math.round(amount * 100)));
      if (d.email) u.searchParams.set('prefilled_email', d.email);
      return u.toString();
    }
    if (m.kind === 'paypal') {
      const pp = cfg.paypal || {};
      if (pp.hostedButtonId) {
        const u = new URL('https://www.paypal.com/donate/');
        u.searchParams.set('hosted_button_id', pp.hostedButtonId.trim());
        return u.toString();
      }
      if (pp.businessEmail) {
        const u = new URL('https://www.paypal.com/donate/');
        u.searchParams.set('business', pp.businessEmail.trim());
        u.searchParams.set('amount', amount.toFixed(2));
        u.searchParams.set('currency_code', cfg.currency || 'USD');
        u.searchParams.set('item_name', 'Donation for Dogs - Barking For A Better Punjab');
        u.searchParams.set('no_recurring', '0');
        return u.toString();
      }
    }
    return null;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    status.hidden = true;
    const okAmount = validateAmount();
    const badFields = fields.filter(el => !validateField(el));
    if (!okAmount || badFields.length) {
      (okAmount ? badFields[0] : amountInput).focus();
      status.className = 'gf__status bad';
      status.textContent = 'Please fix the highlighted fields.';
      status.hidden = false;
      return;
    }
    const key = method();
    const m = METHODS[key];
    const amount = currentAmount();
    const donor = { first: $('#gf-first').value.trim(), last: $('#gf-last').value.trim(), email: $('#gf-email').value.trim() };
    const url = destination(key, amount, donor);

    if (url) {
      status.className = 'gf__status ok';
      status.textContent = `Redirecting you to ${m.kind === 'paypal' ? 'PayPal' : 'Stripe'} to complete your ${fmt(amount)} donation securely…`;
      status.hidden = false;
      window.location.assign(url);
      return;
    }

    // Fallback: hand off to the existing live GiveWP form with the same gateways.
    const handoff = cfg.givewpFormUrl;
    status.className = 'gf__status handoff';
    status.innerHTML = '';
    const p = document.createElement('p');
    p.innerHTML = `<b>Almost done, ${escapeHtml(donor.first)}!</b> Complete your <b>${fmt(amount)}</b> donation with <b>${escapeHtml(m.label)}</b> on our secure donation form. There, choose <b>${fmt(amount)}</b> (or enter it as a custom amount) and select <b>${escapeHtml(m.label)}</b>.`;
    const a = document.createElement('a');
    a.className = 'btn btn--dark btn--block';
    a.href = handoff; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = 'Continue to secure payment <span aria-hidden="true">↗</span>';
    status.append(p, a);
    status.hidden = false;
    a.focus();
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  refresh();
})();
