// Makes <details> boxes slide open and closed.
export function smoothDetails(selector, panelSelector) {
    // Opening and closing slide instead of snapping. A <details> box can't be animated by CSS
    // alone in every browser (iPhones included), so the height is animated here.
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const timing = { duration: 320, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' };

    for (const box of document.querySelectorAll(selector)) {
      const row = box.querySelector('summary');
      const panel = box.querySelector(panelSelector);
      let running = null;

      row.addEventListener('click', (event) => {
        if (calm.matches) return; // the browser's instant open and close
        event.preventDefault();

        // A second click mid-slide turns around from wherever the box is now.
        const opening = !box.open || box.classList.contains('is-closing');
        const from = box.offsetHeight;
        running?.cancel();

        box.open = true;
        box.classList.toggle('is-closing', !opening);
        const to = opening ? box.offsetHeight : row.offsetHeight;

        box.style.overflow = 'hidden';
        running = box.animate({ height: [`${from}px`, `${to}px`] }, timing);
        panel.animate({ opacity: opening ? [0, 1] : [1, 0] }, { ...timing, fill: 'none' });
        running.onfinish = () => {
          box.open = opening;
          box.classList.remove('is-closing');
          box.style.overflow = '';
          running = null;
        };
      });
    }
}
