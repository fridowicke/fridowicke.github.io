(() => {
  const field = document.getElementById('courtage');
  const previous = document.getElementById('previous');
  const format = new Intl.NumberFormat('de-DE', {style: 'currency', currency: 'EUR'});
  const euros = cents => format.format(cents / 100);

  function cents(input) {
    const value = input.value.trim();
    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(value)) return null;
    const [whole, fraction = ''] = value.replaceAll('.', '').split(',');
    const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    return Number.isSafeInteger(amount) && amount <= 999999999999 ? amount : null;
  }

  function update() {
    const gross = cents(field);
    const fee = gross === null ? null : Math.round(gross / 20);
    const net = gross === null ? null : gross - fee;
    const actual = cents(previous);
    const invalidPrevious = previous.value.trim() !== '' && actual === null;
    field.setAttribute('aria-invalid', String(gross === null));
    previous.setAttribute('aria-invalid', String(invalidPrevious));
    document.getElementById('error').textContent = gross === null || invalidPrevious
      ? 'Bitte gib einen Eurobetrag zwischen 0 und 9.999.999.999,99 mit höchstens zwei Nachkommastellen ein, zum Beispiel 1.250,50.' : '';
    document.getElementById('gross').textContent = gross === null ? '—' : euros(gross);
    document.getElementById('fee').textContent = fee === null ? '—' : euros(-fee || 0);
    document.getElementById('net').textContent = net === null ? '—' : euros(net);
    const showDifference = net !== null && actual !== null;
    document.getElementById('delta-row').hidden = !showDifference;
    document.getElementById('delta').textContent = showDifference
      ? (net > actual ? '+' : '') + euros(net - actual) : '';
  }
  field.addEventListener('input', update);
  previous.addEventListener('input', update);
  update();
})();
