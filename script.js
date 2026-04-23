document.addEventListener('DOMContentLoaded', () => {

  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
      backToTop.classList.add('show');
    } else {
      header.classList.remove('scrolled');
      backToTop.classList.remove('show');
    }

    highlightNav();

    revealElements();

    triggerCounters();
  });

  const hamburger = document.getElementById('hamburger');
  const nav       = document.getElementById('nav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    nav.classList.toggle('open');
  });

  document.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      nav.classList.remove('open');
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerH = header.offsetHeight;
      const top     = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const sections = document.querySelectorAll('section[id]');

  function highlightNav() {
    const scrollPos = window.scrollY + header.offsetHeight + 10;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector(`.nav__link[href="#${id}"]`);
      if (!link) return;
      if (scrollPos >= top && scrollPos < bottom) {
        document.querySelectorAll('.nav__link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }

  const fadeEls = document.querySelectorAll('.fade-in');

  function revealElements() {
    const windowH = window.innerHeight;
    fadeEls.forEach((el, i) => {
      const top = el.getBoundingClientRect().top;
      if (top < windowH - 80) {
        
        const delay = el.parentElement.querySelectorAll('.fade-in').length > 1
          ? Array.from(el.parentElement.children).indexOf(el) * 80
          : 0;
        setTimeout(() => el.classList.add('visible'), Math.min(delay, 400));
      }
    });
  }

  revealElements();

  const counterEls  = document.querySelectorAll('.counter__num');
  let countersStarted = false;

  function animateCounter(el) {
    const target   = +el.dataset.target;
    const duration = 1800; 
    const step     = target / (duration / 16);
    let current    = 0;

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target.toLocaleString();
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current).toLocaleString();
      }
    }, 16);
  }

  function triggerCounters() {
    if (countersStarted) return;
    const countersSection = document.querySelector('.counters');
    if (!countersSection) return;
    const rect = countersSection.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) {
      countersStarted = true;
      counterEls.forEach(el => animateCounter(el));
    }
  }

  const track    = document.getElementById('sliderTrack');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');
  const dotsWrap = document.getElementById('sliderDots');

  if (track) {
    const slides    = Array.from(track.children);
    let current     = 0;
    let autoplay;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'slider__dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      document.querySelectorAll('.slider__dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    prevBtn.addEventListener('click', () => {
      goTo(current - 1);
      resetAutoplay();
    });

    nextBtn.addEventListener('click', () => {
      goTo(current + 1);
      resetAutoplay();
    });

    function startAutoplay() {
      autoplay = setInterval(() => goTo(current + 1), 5000);
    }

    function resetAutoplay() {
      clearInterval(autoplay);
      startAutoplay();
    }

    let touchStartX = 0;
    track.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) {
        goTo(diff > 0 ? current + 1 : current - 1);
        resetAutoplay();
      }
    }, { passive: true });

    startAutoplay();
  }

  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      function setError(inputId, errId, msg) {
        const input = document.getElementById(inputId);
        const err   = document.getElementById(errId);
        if (!input.value.trim()) {
          err.textContent = msg;
          input.classList.add('invalid');
          valid = false;
        } else {
          err.textContent = '';
          input.classList.remove('invalid');
        }
      }

      setError('fname',   'fnameErr',   'First name is required.');
      setError('lname',   'lnameErr',   'Last name is required.');
      setError('message', 'msgErr',     'Please enter your message.');

      const emailInput = document.getElementById('email');
      const emailErr   = document.getElementById('emailErr');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput.value.trim()) {
        emailErr.textContent = 'Email is required.';
        emailInput.classList.add('invalid');
        valid = false;
      } else if (!emailRegex.test(emailInput.value.trim())) {
        emailErr.textContent = 'Please enter a valid email address.';
        emailInput.classList.add('invalid');
        valid = false;
      } else {
        emailErr.textContent = '';
        emailInput.classList.remove('invalid');
      }

      if (valid) {
        
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Sending…';
        submitBtn.disabled = true;

        setTimeout(() => {
          contactForm.reset();
          formSuccess.classList.add('show');
          submitBtn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>';
          submitBtn.disabled = false;

          setTimeout(() => formSuccess.classList.remove('show'), 6000);
        }, 1200);
      }
    });

    contactForm.querySelectorAll('input, textarea').forEach(el => {
      el.addEventListener('input', () => {
        el.classList.remove('invalid');
        const errEl = document.getElementById(el.id + 'Err');
        if (errEl) errEl.textContent = '';
      });
    });
  }

});