// Startgespräch: Tag und Uhrzeit wählen, dann geht der Termin als vorbereitete E-Mail raus.
// Es gibt noch keinen Kalender im Hintergrund: die Zeiten sind feste Bürozeiten, keine echte Verfügbarkeit.
(() => {
  const form = document.getElementById('book');
  if (!form) return;

  const MAIL = 'friedrich@ingo-insurance.com';
  const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const DAYS = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
  const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  const CLOSED = new Set(['12-24', '12-25', '12-26', '12-31', '01-01', '05-01', '10-03']);
  const DAYS_AHEAD = 28;

  const pad = (n) => String(n).padStart(2, '0');
  const $ = (id) => document.getElementById(id);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const shift = (n) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);
  const first = shift(1);
  const last = shift(DAYS_AHEAD);
  const isOpen = (d) => d >= first && d <= last && d.getDay() % 6 !== 0 && !CLOSED.has(pad(d.getMonth() + 1) + '-' + pad(d.getDate()));
  const long = (d) => `${DAYS[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`;

  let day = first;
  while (!isOpen(day)) day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  let view = new Date(day.getFullYear(), day.getMonth(), 1);
  let time = null;

  const show = (step) => {
    form.querySelectorAll('[data-step]').forEach((el) => { el.hidden = el.dataset.step !== step; });
  };

  const renderTimes = () => {
    $('times-day').textContent = long(day);
    $('times-list').replaceChildren(...TIMES.map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.setAttribute('aria-label', `${long(day)}, ${t} Uhr`);
      b.addEventListener('click', () => {
        time = t;
        $('chosen').textContent = `${long(day)} · ${t} Uhr`;
        show('details');
        form.elements.name.focus();
      });
      return b;
    }));
  };

  const renderMonth = () => {
    const y = view.getFullYear();
    const m = view.getMonth();
    $('cal-month').textContent = `${MONTHS[m]} ${y}`;
    $('cal-prev').disabled = y === first.getFullYear() && m === first.getMonth();
    $('cal-next').disabled = y === last.getFullYear() && m === last.getMonth();
    const cells = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((n) => {
      const s = document.createElement('span');
      s.textContent = n;
      return s;
    });
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) cells.push(document.createElement('i'));
    const count = new Date(y, m + 1, 0).getDate();
    for (let n = 1; n <= count; n++) {
      const d = new Date(y, m, n);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = n;
      b.disabled = !isOpen(d);
      b.setAttribute('aria-label', long(d));
      b.setAttribute('aria-pressed', String(+d === +day));
      b.addEventListener('click', () => {
        day = d;
        renderMonth();
        renderTimes();
      });
      cells.push(b);
    }
    $('cal-grid').replaceChildren(...cells);
  };

  $('cal-prev').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderMonth(); });
  $('cal-next').addEventListener('click', () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderMonth(); });
  $('back').addEventListener('click', () => show('pick'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!time) return show('pick');
    const f = form.elements;
    const slot = `${long(day)} ${day.getFullYear()}, ${time} Uhr`;
    const subject = `Openbook – Startgespräch am ${pad(day.getDate())}.${pad(day.getMonth() + 1)}.${day.getFullYear()}, ${time} Uhr`;
    const body = [`Termin: ${slot}`, `Name: ${f.name.value.trim()}`, `Büro: ${f.office.value.trim()}`, `Telefon: ${f.phone.value.trim()}`].join('\n');
    const href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('done-slot').textContent = `${long(day)} · ${time} Uhr`;
    $('done-mail').href = href;
    show('done');
    location.href = href;
  });

  renderMonth();
  renderTimes();
})();
