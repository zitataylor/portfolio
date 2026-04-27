
const header     = document.getElementById('site-header');
const nav        = document.getElementById('site-nav');
const toggle     = document.getElementById('menu-toggle');
const navLinks   = document.querySelectorAll('.nav-link');
const reveals    = document.querySelectorAll('.reveal');
const sections   = document.querySelectorAll('section[id]');
const tiltCards  = document.querySelectorAll('[data-tilt]');
const cursorGlow = document.querySelector('.cursor-glow');
const statNums   = document.querySelectorAll('.stat-num');
const yearEl     = document.getElementById('year');
const form       = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

if (yearEl) yearEl.textContent = new Date().getFullYear();

// ── SCROLL: header style ──────────────────────────
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ── HAMBURGER ─────────────────────────────────────
toggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('mobile-open');
  document.body.classList.toggle('menu-open', isOpen);
  toggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('mobile-open');
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

// ── REVEAL ON SCROLL ──────────────────────────────
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

reveals.forEach(el => revealObserver.observe(el));

// ── ACTIVE NAV ON SCROLL ──────────────────────────
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.classList.remove('active'));
    const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
    if (active) active.classList.add('active');
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ── CURSOR GLOW ───────────────────────────────────
window.addEventListener('pointermove', e => {
  if (!cursorGlow) return;
  cursorGlow.style.opacity = '1';
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top  = e.clientY + 'px';
}, { passive: true });

window.addEventListener('pointerleave', () => {
  if (cursorGlow) cursorGlow.style.opacity = '0';
});

// ── 3D TILT ON PROJECT CARDS ──────────────────────
tiltCards.forEach(card => {
  card.addEventListener('pointermove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${y * -7}deg) rotateY(${x * 7}deg) translateY(-6px)`;
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)';
    setTimeout(() => { card.style.transition = ''; }, 500);
  });
});

// ── COUNTER ANIMATION ─────────────────────────────
function animateCounter(el) {
  const target  = parseFloat(el.dataset.target);
  const decimal = el.dataset.decimal === 'true';
  const duration = 1800;
  const start    = performance.now();

  function tick(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease     = 1 - Math.pow(1 - progress, 4);
    const value    = target * ease;
    el.textContent = decimal ? value.toFixed(1) : Math.floor(value);
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = decimal ? target.toFixed(1) : target;
  }

  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

statNums.forEach(el => counterObserver.observe(el));

// ── CONTACT FORM ──────────────────────────────────
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending...';
    btn.disabled = true;

    setTimeout(() => {
      formSuccess.classList.add('visible');
      form.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
      setTimeout(() => formSuccess.classList.remove('visible'), 5000);
    }, 1200);
  });
}

// ── SMOOTH SCROLL OFFSET FOR FIXED HEADER ─────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = header.offsetHeight + 20;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});