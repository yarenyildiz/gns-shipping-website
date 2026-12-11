import { initI18n } from './modules/i18n.js';
import { initHeader } from './modules/header.js';
import { initReveal } from './modules/reveal.js';
import { initScrollSpy } from './modules/scroll-spy.js';
import { initContactForm } from './modules/contact-form.js';
import { initGallery } from './modules/gallery.js';

initI18n();
initHeader();
initReveal();
initScrollSpy();
initContactForm();
initGallery();

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
