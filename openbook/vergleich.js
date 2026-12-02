(() => {
  const body = document.querySelector('#pools tbody');
  const amount = document.getElementById('courtage');
  if (!body || !amount) return;
  const rows = [...body.rows];
  const own = body.querySelector('.own');
  const best = document.querySelector('[data-best]');
  const NB = ' ';
  const MINUS = '−';
  const MAX = 99999999;

  const num = n => Math.round(Math.abs(n)).toLocaleString('de-DE');
  const eur = n => num(n) + NB + '€';
  const pct = (n, est) =>
    (est ? 'ca.' + NB : '') + n.toLocaleString('de-DE', {maximumFractionDigits: 1}) + NB + '%';

  let courtage = 100000;

  function render() {
    const data = rows.map((tr, i) => {
      const plan = tr.querySelector('select');
      const rate = +tr.dataset.rate;
      const fee = 12 * (plan ? +plan.value : 0);
      return {tr, i, rate, fee, est: 'est' in tr.dataset, kept: Math.round(courtage * rate / 100 + fee)};
    });
    const base = data.find(d => d.tr === own).kept;
    const max = Math.max(...data.map(d => d.kept));

    for (const d of data) {
      const meter = d.tr.querySelector('.meter');
      meter.style.setProperty('--w', (d.kept / max).toFixed(4));
      meter.title = pct(d.rate, d.est) + ' von ' + eur(courtage)
        + (d.fee ? ' plus ' + eur(d.fee) + ' Gebühr im Jahr' : '') + ' = ' + eur(d.kept);
      meter.querySelector('span').textContent = pct(d.rate + d.fee / courtage * 100, d.est);
      const net = courtage - d.kept;
      d.tr.querySelector('.net').textContent = (net < 0 ? MINUS : '') + eur(net);
      const plus = d.kept - base;
      d.tr.querySelector('.plus').textContent =
        d.tr === own ? '' : (plus > 0 ? '+' : plus < 0 ? MINUS : '±') + eur(plus);
    }
    if (best) best.textContent = eur(max - base);

    data.sort((a, b) => a.kept - b.kept || a.i - b.i);
    if (data.some((d, i) => body.rows[i] !== d.tr)) {
      const focused = document.activeElement;
      for (const d of data) body.appendChild(d.tr);
      if (focused && focused !== document.activeElement && body.contains(focused)) focused.focus();
    }
  }

  amount.addEventListener('input', () => {
    const v = parseInt(amount.value.replace(/\D/g, ''), 10);
    if (!(v > 0)) return;
    courtage = Math.min(v, MAX);
    render();
  });
  amount.addEventListener('blur', () => { amount.value = num(courtage); });
  amount.addEventListener('keydown', e => { if (e.key === 'Enter') amount.blur(); });
  body.addEventListener('change', render);

  render();
})();
