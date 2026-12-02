// Window light across the top of the page: the soft shadows of loose sheets of paper
// drifting past, drawn small and blurred by CSS.
// The three canvases are three depths of blur, the first the softest.
(() => {
  const root = document.querySelector('.light');
  if (!root) return;
  const layers = [...root.querySelectorAll('canvas')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const RES = 0.2;           // canvas pixels per CSS pixel; the blur hides it
  const VW = 1000, VH = 600; // the space the sheets are laid out in, pinned to the top right corner

  let seed = 1;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const between = (a, b) => a + (b - a) * rnd();

  let t = 0;
  const gust = () => .65 + .35 * Math.sin(t * .21) * Math.sin(t * .067 + 1);

  const wrap = (v, span) => ((v % span) + span) % span;
  // One sheet, `w` wide, centred on x, y: turned by `rot`, seen at a slant (`flat`), its short edges curled.
  function sheet(ctx, x, y, w, rot, flat, curl) {
    const h = w * 1.414;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, flat);
    ctx.moveTo(-w / 2, -h / 2);
    ctx.quadraticCurveTo(0, -h / 2 + curl, w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.quadraticCurveTo(0, h / 2 + curl, -w / 2, h / 2);
    ctx.closePath();
    ctx.restore();
  }
  // `counts` and `widths` per canvas; every sheet gets a place in a unit square and a few random numbers.
  function scatter(start, counts, widths) {
    seed = start;
    const all = [];
    counts.forEach((n, layer) => {
      for (let k = 0; k < n; k++) all.push({
        layer, w: widths[layer] * between(.9, 1.1), near: [1.45, 1.15, .9][layer],
        x: (k + between(.1, .9)) / n, y: between(0, 1),
        a: rnd(), b: rnd(), c: rnd(), side: rnd() < .5 ? -1 : 1, phase: between(0, TAU),
      });
    });
    return all;
  }
  const each = (ctx, i, list, place) => {
    ctx.beginPath();
    for (const s of list) if (s.layer === i) place(s);
    ctx.fill();
  };

  // drifting across and turning over
  const drifting = scatter(23, [4, 6, 7], [140, 100, 72]);
  const papers = (ctx, i, g) => each(ctx, i, drifting, s => {
    const v = (12 + 8 * s.a) * s.near;
    sheet(ctx,
      wrap(s.x * 1400 - v * t * .92, 1400) - 200,
      wrap(s.y * 760 + v * t * .38 + 30 * Math.sin(t * .3 + s.phase), 760) - 130,
      s.w, s.phase + s.side * (.05 + .11 * s.b) * t,
      Math.max(.12, Math.abs(Math.cos(s.phase * 3 + (.12 + .18 * s.c) * t))),
      .16 * s.w * g * Math.sin(t * .8 + s.phase));
  });

  let shade = '#46525a';
  function draw() {
    const g = gust();
    layers.forEach((cv, i) => {
      const ctx = cv.getContext('2d');
      const s = Math.max(cv.width / VW, cv.height / VH);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      // keep the top right corner fixed, where the light comes from
      ctx.setTransform(s, 0, 0, s, cv.width - VW * s, 0);
      ctx.fillStyle = shade;
      papers(ctx, i, g);
    });
  }

  function size() {
    shade = getComputedStyle(root).getPropertyValue('--shade').trim() || shade;
    for (const cv of layers) {
      cv.width = Math.max(1, Math.round(cv.clientWidth * RES));
      cv.height = Math.max(1, Math.round(cv.clientHeight * RES));
    }
    draw();
  }

  let raf = 0, last = 0, seen = true;
  function tick(now) {
    raf = 0;
    if (now - last >= 32) {            // about 30 frames a second is plenty for something this soft
      t += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
    }
    play();
  }
  function play() {
    if (!raf && seen && !document.hidden && !still.matches) raf = requestAnimationFrame(tick);
  }

  size();
  new ResizeObserver(size).observe(root);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; play(); }).observe(root);
  document.addEventListener('visibilitychange', play);
  still.addEventListener('change', play);
  play();
})();
