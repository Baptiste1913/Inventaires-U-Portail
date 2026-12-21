(() => {
  const steps = [...document.querySelectorAll('.steps details')];
  const track = document.querySelector('.track');
  const label = document.querySelector('#position');
  const key = 'iu-portail:etape';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (steps[saved]) active = saved;
  } catch { /* La navigation fonctionne aussi sans stockage. */ }

  function select(index, focus = false) {
    active = index;
    steps.forEach((step, i) => {
      step.open = i === index;
      track.children[i].classList.toggle('filled', i <= index);
    });
    label.textContent = 'Étape ' + (index + 1) + ' sur ' + steps.length;
    try { sessionStorage.setItem(key, String(index)); } catch {}
    if (focus) {
      const current = steps[index];
      current.querySelector('summary').focus({preventScroll: true});
      current.scrollIntoView({block: 'nearest', behavior: reduce.matches ? 'instant' : 'smooth'});
    }
  }

  track.hidden = false;
  select(active);
  steps.forEach((step, i) => {
    step.addEventListener('toggle', () => {
      if (step.open && i !== active) select(i);
      if (!step.open && !steps.some(item => item.open)) {
        label.textContent = '3 étapes';
        for (const bar of track.children) bar.classList.remove('filled');
        active = -1;
      }
    });
    const advance = step.querySelector('.advance');
    if (advance) {
      advance.hidden = false;
      advance.addEventListener('click', () => select(i + 1, true));
    }
  });

  // Le portail ne peut pas savoir si une installation a réussi sur l’iPhone.
  const copy = document.querySelector('#copy');
  const fallback = document.querySelector('#url');
  copy.hidden = false;
  let reset;
  copy.addEventListener('click', async () => {
    const url = document.querySelector('#invite').href;
    try {
      await navigator.clipboard.writeText(url);
      const text = copy.querySelector('span');
      text.textContent = 'Lien copié';
      clearTimeout(reset);
      reset = setTimeout(() => { text.textContent = 'Copier le lien'; }, 2200);
    } catch {
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  });
})();
