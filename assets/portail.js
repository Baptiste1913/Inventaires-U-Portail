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
    active = index;
    if (focus) steps[index].querySelector('summary').focus({preventScroll:true});
    steps.forEach((card, i) => {
      if (!animate || i === index || (card.open && !card.classList.contains('closing'))) {
        fold(card, i === index, animate, focus && i === index);
      }
      bars[i].classList.toggle('filled', i <= index);
    });
    label.textContent = index < 0 ? '3 étapes' : 'Étape ' + (index + 1) + ' sur ' + steps.length;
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
  select(active, false);
  progress.hidden = false;

  const help = document.querySelector('.help');
  help.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    fold(help, !help.open || help.classList.contains('closing'));
  });
  function settle() {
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
      clearTimeout(reset);
      reset = setTimeout(() => { feedback.textContent = ''; }, 2200);
    } catch {
      fallback.value = url;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
    }
  });
})();

// Le bandeau du portail reste indépendant de la Smart App Banner de Safari.
(() => {
  const bar = document.querySelector('.testflight-bar');
  const header = document.querySelector('.header');
  if (!bar || !header || !('IntersectionObserver' in window)) return;
  const key = 'iu-portail:masquer-testflight';
  try {
    if (sessionStorage.getItem(key) === '1') return;
  } catch {}
  const observer = new IntersectionObserver(([entry]) => {
    const visible = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
    bar.inert = !visible;
    bar.classList.toggle('visible', visible);
  });
  bar.inert = true;
  bar.hidden = false;
  observer.observe(header);
  bar.querySelector('.dismiss').addEventListener('click', () => {
    observer.disconnect();
    bar.hidden = true;
    try { sessionStorage.setItem(key, '1'); } catch {}
  });
})();
