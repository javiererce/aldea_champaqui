/* ======================================================
   ALDEA CHAMPAQUÍ — scripts.js
   Features: sticky nav, hamburger menu, scroll reveal,
             gallery lightbox, contact form handler
   ====================================================== */

'use strict';

// ---- STICKY NAV ----
const navbar = document.getElementById('navbar');
function handleNavScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}
window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll();

// ---- HAMBURGER MENU ----
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close menu when a nav link is clicked
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close menu on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

// ---- SMOOTH ACTIVE NAV LINK ----
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navLinkEls.forEach(link => {
        link.style.background = link.getAttribute('href') === `#${id}`
          ? 'rgba(255,255,255,.18)'
          : '';
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(s => sectionObserver.observe(s));

// ---- SCROLL REVEAL ----
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger siblings slightly
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal:not(.revealed)'));
      const delay = siblings.indexOf(entry.target) * 80;
      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, Math.min(delay, 320));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// ---- LIGHTBOX ----
const lightbox    = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lbClose     = document.getElementById('lightboxClose');
const lbPrev      = document.getElementById('lightboxPrev');
const lbNext      = document.getElementById('lightboxNext');
const galeriaItems = Array.from(document.querySelectorAll('.galeria-item'));

let currentLbIndex = 0;

function openLightbox(index) {
  currentLbIndex = index;
  const img = galeriaItems[index].querySelector('img');
  lightboxImg.src = img.src.replace('w=800', 'w=1400');
  lightboxImg.alt = img.alt;
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lbClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
  galeriaItems[currentLbIndex].querySelector('img').focus();
}

function showLbImage(index) {
  currentLbIndex = (index + galeriaItems.length) % galeriaItems.length;
  const img = galeriaItems[currentLbIndex].querySelector('img');
  lightboxImg.style.opacity = '0';
  setTimeout(() => {
    lightboxImg.src = img.src.replace('w=800', 'w=1400');
    lightboxImg.alt = img.alt;
    lightboxImg.style.opacity = '1';
  }, 150);
}

lightboxImg.style.transition = 'opacity .15s ease';

galeriaItems.forEach((item, i) => {
  item.addEventListener('click', () => openLightbox(i));
  item.setAttribute('role', 'button');
  item.setAttribute('tabindex', '0');
  item.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox(i);
    }
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => showLbImage(currentLbIndex - 1));
lbNext.addEventListener('click', () => showLbImage(currentLbIndex + 1));

// Keyboard nav inside lightbox
document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   showLbImage(currentLbIndex - 1);
  if (e.key === 'ArrowRight')  showLbImage(currentLbIndex + 1);
});

// Click outside image to close
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

// Touch swipe support for lightbox
let lbTouchStartX = 0;
lightbox.addEventListener('touchstart', (e) => {
  lbTouchStartX = e.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - lbTouchStartX;
  if (Math.abs(dx) > 50) {
    showLbImage(dx < 0 ? currentLbIndex + 1 : currentLbIndex - 1);
  }
}, { passive: true });

// ---- CONTACT FORM ----
const form        = document.getElementById('contactoForm');
const formSuccess = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', async (e) => {
    // Only intercept if no real Formspree endpoint (still has YOUR_FORM_ID)
    if (form.action.includes('YOUR_FORM_ID')) {
      e.preventDefault();
      simulateFormSuccess();
      return;
    }
    // Real Formspree submission
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Enviando…';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (response.ok) {
        simulateFormSuccess();
      } else {
        btn.disabled = false;
        btn.textContent = 'Enviar consulta';
        alert('Hubo un error al enviar el formulario. Por favor escribinos directamente por WhatsApp.');
      }
    } catch {
      btn.disabled = false;
      btn.textContent = 'Enviar consulta';
      alert('Sin conexión. Por favor escribinos directamente por WhatsApp.');
    }
  });
}

function simulateFormSuccess() {
  form.hidden = true;
  formSuccess.hidden = false;
  formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ---- HERO PARALLAX (subtle) ----
const hero = document.querySelector('.hero');
window.addEventListener('scroll', () => {
  if (!hero) return;
  const scrolled = window.scrollY;
  if (scrolled < window.innerHeight) {
    hero.style.backgroundPositionY = `calc(50% + ${scrolled * 0.3}px)`;
  }
}, { passive: true });
