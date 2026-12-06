// JAYNET TECH HUB — Multi-page navigation, cursor interactions, scroll reveal, and form handling

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  // Inject subtle top scroll-progress bar inside the sticky header
  let progressBar = null;
  if (header) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    header.appendChild(progressBar);
  }

  // Mobile navigation toggle
  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('open') &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // Header elevation & scroll-progress indicator
  let scrollTicking = false;
  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 12);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    scrollTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  // Staggered scroll reveal choreography
  const revealElements = document.querySelectorAll('.reveal');
  const staggerContainers = '.overview-grid, .services-grid, .projects-grid, .about-pillars, .countdown-grid';
  document.querySelectorAll(staggerContainers).forEach((container) => {
    const items = container.querySelectorAll(':scope > .reveal');
    items.forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 65}ms`);
    });
  });

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  // Smooth cursor spotlight & subtle radial card sheen (desktop/fine pointer only)
  if (hasFinePointer && !prefersReducedMotion) {
    const attachCursorTracker = (selector, varX, varY) => {
      document.querySelectorAll(selector).forEach((el) => {
        let rafId = null;
        let latestX = 0;
        let latestY = 0;

        el.addEventListener('pointermove', (event) => {
          const rect = el.getBoundingClientRect();
          latestX = event.clientX - rect.left;
          latestY = event.clientY - rect.top;

          if (!rafId) {
            rafId = window.requestAnimationFrame(() => {
              el.style.setProperty(varX, `${latestX}px`);
              el.style.setProperty(varY, `${latestY}px`);
              rafId = null;
            });
          }
        });
      });
    };

    attachCursorTracker('.hero, .page-hero, .launch-card, .cta-banner', '--px', '--py');
    attachCursorTracker(
      '.service-card, .overview-card, .project-card, .pillar-card, .careers-empty-card, .countdown-box, .bus-node',
      '--mx',
      '--my'
    );
  }

  // Pre-select inquiry type on contact.html from URL parameter (?inquiry=...)
  const inquirySelect = document.getElementById('inquiryType');
  if (inquirySelect) {
    const params = new URLSearchParams(window.location.search);
    const requestedInquiry = params.get('inquiry');
    if (requestedInquiry) {
      const matchingOption = Array.from(inquirySelect.options).find(
        (opt) => opt.value === requestedInquiry
      );
      if (matchingOption) {
        inquirySelect.value = requestedInquiry;
      }
    }
  }

  // Contact form validation & submission feedback
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const inquiryType = document.getElementById('inquiryType').value;
      const message = document.getElementById('message').value.trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || !message) {
        formFeedback.textContent = 'Please enter your name, a valid email address, and your message.';
        formFeedback.className = 'form-feedback error';
        formFeedback.hidden = false;
        return;
      }

      formFeedback.textContent = `Thank you, ${name}! Your ${inquiryType.toLowerCase()} message has been prepared. You can also reach us directly at info.jaynet@gmail.com or support.jaynet@gmail.com.`;
      formFeedback.className = 'form-feedback success';
      formFeedback.hidden = false;
      contactForm.reset();
    });
  }

  // Live countdown timer to May 1, 2028 official launch
  const countdownEl = document.getElementById('launchCountdown');
  if (countdownEl) {
    const daysEl = document.getElementById('cdDays');
    const hoursEl = document.getElementById('cdHours');
    const minutesEl = document.getElementById('cdMinutes');
    const secondsEl = document.getElementById('cdSeconds');
    const launchTimestamp = new Date('2028-05-01T00:00:00+05:30').getTime();

    const padTwo = (value) => String(value).padStart(2, '0');

    const updateCountdown = () => {
      const now = Date.now();
      const remainingMs = Math.max(0, launchTimestamp - now);

      const totalSeconds = Math.floor(remainingMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = padTwo(hours);
      if (minutesEl) minutesEl.textContent = padTwo(minutes);
      if (secondsEl) secondsEl.textContent = padTwo(seconds);
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // Interactive 3-dot switcher in the Hero Tech Panel (auto-swipes every 3s, pauses on hover/focus)
  const heroTechPanel = document.getElementById('heroTechPanel');
  if (heroTechPanel) {
    const dots = Array.from(heroTechPanel.querySelectorAll('.panel-dot'));
    const slides = Array.from(heroTechPanel.querySelectorAll('.panel-slide'));
    const panelTitle = document.getElementById('panelTitle');
    const panelStatus = document.getElementById('panelStatus');

    let currentIndex = 0;
    let autoSwipeTimer = null;
    let isHovered = false;

    const activateSlide = (nextIndex) => {
      if (!dots.length || nextIndex === currentIndex) return;

      const isBackward = nextIndex < currentIndex && !(currentIndex === dots.length - 1 && nextIndex === 0);
      currentIndex = nextIndex;

      const activeDot = dots[currentIndex];
      const nextTitle = activeDot.getAttribute('data-title');
      const nextStatus = activeDot.getAttribute('data-status');

      dots.forEach((btn, idx) => {
        const isTarget = idx === currentIndex;
        btn.classList.toggle('active', isTarget);
        btn.setAttribute('aria-selected', String(isTarget));
      });

      slides.forEach((slide, idx) => {
        const isMatch = idx === currentIndex;
        slide.classList.toggle('swipe-prev', isMatch && isBackward);
        slide.classList.toggle('active', isMatch);
        slide.hidden = !isMatch;
      });

      if (panelTitle && nextTitle) panelTitle.textContent = nextTitle;
      if (panelStatus && nextStatus) panelStatus.textContent = nextStatus;
    };

    const stopAutoSwipe = () => {
      if (autoSwipeTimer) {
        clearInterval(autoSwipeTimer);
        autoSwipeTimer = null;
      }
    };

    const startAutoSwipe = () => {
      if (prefersReducedMotion || isHovered || dots.length < 2) return;
      stopAutoSwipe();
      autoSwipeTimer = setInterval(() => {
        const nextIndex = (currentIndex + 1) % dots.length;
        activateSlide(nextIndex);
      }, 3000);
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        activateSlide(idx);
        startAutoSwipe();
      });
    });

    heroTechPanel.addEventListener('mouseenter', () => {
      isHovered = true;
      stopAutoSwipe();
    });

    heroTechPanel.addEventListener('mouseleave', () => {
      isHovered = false;
      startAutoSwipe();
    });

    heroTechPanel.addEventListener('focusin', () => {
      isHovered = true;
      stopAutoSwipe();
    });

    heroTechPanel.addEventListener('focusout', (event) => {
      if (!heroTechPanel.contains(event.relatedTarget)) {
        isHovered = false;
        startAutoSwipe();
      }
    });

    // Touch swipe support for smartphones & tablets
    let touchStartX = 0;
    let touchStartY = 0;

    heroTechPanel.addEventListener(
      'touchstart',
      (event) => {
        if (!event.changedTouches.length) return;
        touchStartX = event.changedTouches[0].clientX;
        touchStartY = event.changedTouches[0].clientY;
        stopAutoSwipe();
      },
      { passive: true }
    );

    heroTechPanel.addEventListener(
      'touchend',
      (event) => {
        if (!event.changedTouches.length) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        const deltaY = event.changedTouches[0].clientY - touchStartY;

        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
          const step = deltaX < 0 ? 1 : -1;
          const nextIndex = (currentIndex + step + dots.length) % dots.length;
          activateSlide(nextIndex);
        }
        startAutoSwipe();
      },
      { passive: true }
    );

    startAutoSwipe();
  }
});
