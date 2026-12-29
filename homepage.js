(() => {
  const section = document.querySelector('#work');
  const intro = document.querySelector('.intro');
  const cards = [...section.querySelectorAll('.slot')].map(slot => ({
    slot, link: slot.querySelector('.project'), index: Number(slot.dataset.position)
  }));
  const small = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = number => Math.min(1, Math.max(0, number));
  const smooth = t => t * t * (3 - 2 * t);
  let distance, frame, previous;

  // Only measure the untransformed slots when the layout changes.
  function measure() {
    const w = document.documentElement.clientWidth;
    const y = window.scrollY;
    const start = section.getBoundingClientRect().top + y;
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
    distance = Math.max(1, start - margin - 15);
    const mobile = small.matches;
    const span = Math.min(w, 1680, window.innerHeight * 2.05);
    const compact = mobile && w < 540;
    const widths = compact ? [.59,.512,.469] : [.322,.309,.286];
    const spreads = compact ? [0,.193,.228] : [0,.176,.349];
    const offsets = compact ? [.49,.253,.045] : [0,.04,.107];
    const rotations = compact ? [-14,-8,-3,8,14] : [-19,-11,-3,10,19];

    for (const card of cards) {
      const box = card.slot.getBoundingClientRect();
      const {index} = card;
      const width = box.width * (index === 0 && !mobile ? .5 : 1);
      const depth = Math.abs(index);
      card.x = w / 2 + Math.sign(index) * span * spreads[depth] - (box.left + box.width / 2);
      card.y = start - (box.top + y) + span * offsets[depth];
      card.angle = rotations[index+2];
      card.scale = span * widths[depth] / width;
    }
    previous = undefined;
    paint();
  }

  function paint() {
    frame = null;
    const t = reduced.matches ? 1 : clamp(window.scrollY / distance);
    if (previous === t) return;
    previous = t;
    const open = 1 - Math.pow(1-t, 2.1);
    const folded = 1 - open;
    section.classList.toggle('folded', t < .42);
    intro.style.setProperty('--intro-opacity', reduced.matches ? '1' : (1-smooth(clamp((t-.4)/.56))).toFixed(4));
    section.style.setProperty('--open', open.toFixed(5));
    section.style.setProperty('--labels', smooth(clamp((t-.42)/.45)).toFixed(4));
    for (const {link,x,y,angle,scale} of cards) {
      link.style.transform = t === 1 ? '' :
        `translate3d(${x*folded}px,${y*folded}px,0) rotate(${angle*folded}deg) scale(${1+(scale-1)*folded})`;
      link.style.setProperty('--lift', `${-angle*folded*.42}deg`);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  measure();
  if (window.scrollY < 1 && !reduced.matches && !location.hash) {
    section.classList.add('ready');
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  reduced.addEventListener('change', measure);
  document.fonts.ready.then(measure);
  const observer = new ResizeObserver(measure);
  observer.observe(section);
  observer.observe(intro);
})();
