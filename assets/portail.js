(() => {
  const steps = [...document.querySelectorAll('.steps details')];
  const progress = document.querySelector('.progress');
  const label = document.getElementById('position');
  const bars = [...progress.querySelectorAll('i')];
  const key = 'iu-portail:etape';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const players = new Map();
  const styles = getComputedStyle(document.documentElement);
  let active = 0;
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (steps[saved] || saved === -1) active = saved;
  } catch { /* Stockage facultatif. */ }

  document.querySelector('.dismiss').addEventListener('click', () => {
    document.documentElement.classList.remove('show-store');
  });

  // Le cadre reste immobile. Seul le libellé courant est annoncé par VoiceOver.
  const previousLabel = progress.querySelector('.previous');
  function updateProgress(index, from) {
    const forward = index > from;
    const shift = forward ? 12 : -12;
    const old = label.textContent;
    label.textContent = index < 0 ? steps.length + ' étapes' : 'Étape ' + (index + 1) + ' sur ' + steps.length;
    previousLabel.textContent = old;
    if (!reduce.matches && label.animate) {
      for (const node of [label, previousLabel]) {
        node.getAnimations().forEach(player => player.cancel());
      }
      const timing = {duration:420, easing:styles.getPropertyValue('--open').trim()};
      if (old) previousLabel.animate([
        {opacity:1,transform:'translateY(0)'}, {opacity:0,transform:'translateY('+(-shift)+'px)'}
      ], timing);
      label.animate([
        {opacity:0,transform:'translateY('+shift+'px)'}, {opacity:1,transform:'translateY(0)'}
      ], timing);
    }
    bars.forEach((bar, i) => {
      const order = forward ? i - from - 1 : from - i;
      bar.style.setProperty('--lag', Math.max(0, order) * 65 + 'ms');
      bar.classList.toggle('filled', i <= index);
    });
  }

  // Les tiroirs HTML restent utilisables sans le script. Une fois le script
  // chargé, on attend la fin de la fermeture avant de retirer l’attribut open.
  function fold(card, open, animate = true, reveal = false) {
    const drawer = card.querySelector('.drawer');
    const summary = card.querySelector('summary');
    const previous = players.get(card);
    const start = card.open ? drawer.getBoundingClientRect().height : 0;
    previous?.cancel();
    players.delete(card);
    if (open) card.open = true;
    card.classList.toggle('closing', !open && card.open);
    drawer.inert = !open;
    summary.setAttribute('aria-expanded', String(open));
    const end = open ? drawer.firstElementChild.getBoundingClientRect().height : 0;

    function finish() {
      card.open = open;
      card.classList.remove('closing');
      if (reveal) card.scrollIntoView({block:'nearest',behavior:reduce.matches ? 'instant' : 'smooth'});
    }

    if (!animate || reduce.matches || !drawer.animate || Math.abs(start - end) < .5) {
      finish();
      return;
    }
    // Pendant un échange, le contenu sortant libère exactement la place
    // occupée par le suivant, sans repousser les cartes plus bas.
    const paired = active >= 0 && steps.includes(card);
    const easing = styles.getPropertyValue(open || paired ? '--open' : '--close').trim();
    const player = drawer.animate([{height:start+'px'}, {height:end+'px'}], {
      duration:600, easing:easing || 'ease', fill:'both'
    });
    players.set(card, player);
    player.onfinish = () => {
      if (players.get(card) !== player) return;
      players.delete(card);
      finish();
      player.cancel();
    };
  }

  function select(index, animate = true, focus = false) {
    const from = label.textContent ? active : -1;
    active = index;
    if (focus) steps[index].querySelector('summary').focus({preventScroll:true});
    steps.forEach((card, i) => {
      if (!animate || i === index || (card.open && !card.classList.contains('closing'))) {
        fold(card, i === index, animate, focus && i === index);
      }
    });
    updateProgress(index, from);
    try { sessionStorage.setItem(key, String(index)); } catch {}
  }

  steps.forEach((card, i) => {
    card.removeAttribute('name');
    card.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      select(active === i ? -1 : i);
    });
    const advance = card.querySelector('.advance');
    if (advance) {
      advance.hidden = false;
      advance.addEventListener('click', () => select(i + 1, true, true));
    }
  });
  progress.hidden = false;
  // Établir la position vide avant le premier remplissage.
  void progress.offsetWidth;
  select(active, false);

  const help = document.querySelector('.help');
  help.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    fold(help, !help.open || help.classList.contains('closing'));
  });
  function settle() {
    for (const node of [label, previousLabel]) {
      node.getAnimations?.().forEach(player => player.cancel());
    }
    for (const player of players.values()) player.finish();
  }
  reduce.addEventListener('change', settle);
  // Safari redimensionne aussi la hauteur pendant le défilement.
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (width !== window.innerWidth) settle();
    width = window.innerWidth;
  });
  window.addEventListener('pagehide', settle);

  const copy = document.getElementById('copy');
  const fallback = document.getElementById('url');
  const feedback = document.getElementById('feedback');
  copy.hidden = false;
  let reset;
  copy.addEventListener('click', async () => {
    const url = document.getElementById('invite').href;
    try {
      await navigator.clipboard.writeText(url);
      fallback.hidden = true;
      feedback.textContent = 'Lien copié';
      copy.classList.add('copied');
      clearTimeout(reset);
      reset = setTimeout(() => { feedback.textContent = ''; copy.classList.remove('copied'); }, 2200);
    } catch {
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  });
})();
