const SWIPE_THRESHOLD = 50;

/**
 * Opens gallery links in a modal <dialog>. Each link points at the full-size
 * photo, so without JavaScript (or <dialog> support) the browser simply opens
 * the image. The thumbnail's alt text doubles as the caption.
 */
export function initGallery() {
  initTrack();
  initLightbox();
}

/** Arrow buttons scroll the strip one photo at a time and disable at either end. */
function initTrack() {
  const track = document.querySelector('[data-gallery]');
  const arrows = [...document.querySelectorAll('[data-gallery-step]')];
  if (!track || !arrows.length) return;

  const step = () => {
    const item = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return item ? item.getBoundingClientRect().width + gap : track.clientWidth;
  };

  const sync = () => {
    const max = track.scrollWidth - track.clientWidth - 1;
    arrows.forEach((arrow) => {
      const direction = Number(arrow.dataset.galleryStep);
      arrow.disabled = direction < 0 ? track.scrollLeft <= 0 : track.scrollLeft >= max;
    });
  };

  arrows.forEach((arrow) => {
    arrow.addEventListener('click', () => {
      track.scrollBy({ left: Number(arrow.dataset.galleryStep) * step() });
    });
  });

  track.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
}

function initLightbox() {
  const links = [...document.querySelectorAll('[data-gallery] a')];
  const dialog = document.querySelector('[data-lightbox]');
  if (!links.length || !dialog || typeof dialog.showModal !== 'function') return;

  const image = dialog.querySelector('[data-lightbox-img]');
  const caption = dialog.querySelector('[data-lightbox-caption]');
  const counter = dialog.querySelector('[data-lightbox-count]');
  let current = 0;

  const wrap = (index) => (index + links.length) % links.length;

  const preload = (index) => {
    new Image().src = links[index].href;
  };

  const show = (index) => {
    current = wrap(index);
    const link = links[current];
    const { alt } = link.querySelector('img');
    image.src = link.href;
    image.alt = alt;
    caption.textContent = alt;
    counter.textContent = `${current + 1} / ${links.length}`;
    preload(wrap(current + 1));
    preload(wrap(current - 1));
  };

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      show(index);
      dialog.showModal();
    });
  });

  dialog.querySelectorAll('[data-lightbox-step]').forEach((button) => {
    button.addEventListener('click', () => show(current + Number(button.dataset.lightboxStep)));
  });

  dialog.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());

  // The dialog fills the viewport, so a click that lands on it directly hit the backdrop area.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    else if (event.key === 'ArrowRight') show(current + 1);
  });

  let touchStartX = null;
  dialog.addEventListener('touchstart', (event) => {
    touchStartX = event.touches.length === 1 ? event.touches[0].clientX : null;
  }, { passive: true });
  dialog.addEventListener('touchend', (event) => {
    if (touchStartX === null) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD) show(current + (deltaX < 0 ? 1 : -1));
  });

  dialog.addEventListener('close', () => image.removeAttribute('src'));
}
