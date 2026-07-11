// ============================================================
// Taste with Nahida — shared interactions
// ============================================================

// Point this at your running backend. During local development with the
// backend on http://localhost:4000, set this to 'http://localhost:4000/api'.
// Once deployed, set it to your live API URL, e.g. 'https://api.tastewithnahida.com/api'.
const API_BASE = '/api';

document.addEventListener('DOMContentLoaded', () => {

  /* Preloader — shows briefly, then fades once the page has actually loaded */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const hidePreloader = () => {
      preloader.classList.add('fade-out');
      setTimeout(() => preloader.remove(), 650);
    };
    const minTime = new Promise(resolve => setTimeout(resolve, 500));
    const pageLoaded = new Promise(resolve => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve);
    });
    Promise.all([minTime, pageLoaded]).then(hidePreloader);
    setTimeout(hidePreloader, 4000); // safety net so it never gets stuck
  }

  /* Navbar scroll state */
  const navbar = document.querySelector('.navbar');
  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile nav toggle */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      document.body.classList.toggle('nav-open');
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open');
      document.body.classList.remove('nav-open');
    }));
  }

  /* Reveal-on-scroll */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* Parallax hero emoji field */
  const field = document.querySelector('.hero-emoji-field');
  if (field) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      field.style.transform = `translateY(${y * 0.25}px)`;
    }, { passive: true });
  }

  /* Filter chips (recipes / reviews) */
  const chipGroups = document.querySelectorAll('[data-filter-group]');
  chipGroups.forEach(group => {
    const chips = group.querySelectorAll('.filter-chip');
    const targetSelector = group.dataset.filterGroup;
    const items = document.querySelectorAll(targetSelector);
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const cat = chip.dataset.cat;
        items.forEach(item => {
          const show = cat === 'all' || item.dataset.cat === cat;
          item.style.display = show ? '' : 'none';
        });
      });
    });
  });

  /* Contact form — posts to the backend API */
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = contactForm.querySelector('.form-msg');
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const payload = {
        name: contactForm.querySelector('input[placeholder="Your name"]').value,
        email: contactForm.querySelector('input[placeholder="Your email"]').value,
        subject: contactForm.querySelector('input[placeholder="Subject"]').value,
        message: contactForm.querySelector('textarea').value
      };
      submitBtn.disabled = true;
      try {
        const res = await fetch(`${API_BASE}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Something went wrong');
        if (msg) {
          msg.textContent = "Thanks! Your message has been sent — Nahida will reply soon.";
          msg.classList.remove('error');
          msg.classList.add('ok');
        }
        contactForm.reset();
      } catch (err) {
        if (msg) {
          msg.textContent = "Couldn't send your message right now. Please try again in a moment.";
          msg.classList.remove('ok');
          msg.classList.add('error');
        }
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* Newsletter form — posts to the backend API */
  const nlForm = document.querySelector('.nl-form');
  if (nlForm) {
    nlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = nlForm.querySelector('button');
      const emailInput = nlForm.querySelector('input[type="email"]');
      const original = btn.textContent;
      btn.disabled = true;
      try {
        const res = await fetch(`${API_BASE}/newsletter`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailInput.value })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Something went wrong');
        btn.textContent = data.alreadySubscribed ? "Already subscribed" : "Subscribed ✓";
        nlForm.reset();
      } catch (err) {
        btn.textContent = "Try again";
      } finally {
        setTimeout(() => { btn.textContent = original; btn.disabled = false; }, 2400);
      }
    });
  }

  /* Gallery lightbox (simple) */
  const gItems = document.querySelectorAll('.g-item');
  if (gItems.length) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(43,29,22,.92);display:none;align-items:center;justify-content:center;z-index:2000;cursor:zoom-out;';
    const box = document.createElement('div');
    box.style.cssText = 'width:min(80vw,520px);height:min(60vh,420px);border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:5rem;color:#fff;';
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    gItems.forEach(item => {
      item.addEventListener('click', () => {
        const fill = item.querySelector('.g-fill');
        box.style.background = fill.style.background || getComputedStyle(fill).backgroundImage;
        box.textContent = fill.textContent;
        overlay.style.display = 'flex';
      });
    });
    overlay.addEventListener('click', () => overlay.style.display = 'none');
  }
});
