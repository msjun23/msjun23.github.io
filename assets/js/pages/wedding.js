document.addEventListener('DOMContentLoaded', () => {
  const bgmToggle = document.querySelector('[data-bgm-toggle]');
  const bgmAudio = document.getElementById('bgm-audio');

  const setBgmState = (playing) => {
    if (!bgmToggle) return;
    bgmToggle.textContent = playing ? '음악 끄기' : '음악 켜기';
    bgmToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
  };

  if (bgmToggle && bgmAudio) {
    setBgmState(false);
    bgmToggle.addEventListener('click', async () => {
      if (bgmAudio.paused) {
        try {
          await bgmAudio.play();
          setBgmState(true);
        } catch {
          setBgmState(false);
        }
      } else {
        bgmAudio.pause();
        setBgmState(false);
      }
    });

    let started = false;
    const tryPlay = async () => {
      if (started) return;
      started = true;
      try {
        await bgmAudio.play();
        setBgmState(true);
      } catch {
        setBgmState(false);
      }
    };
    document.addEventListener('pointerdown', tryPlay, { once: true, passive: true, capture: true });
    document.addEventListener('pointermove', tryPlay, { once: true, passive: true, capture: true });
    document.addEventListener('touchstart', tryPlay, { once: true, passive: true, capture: true });
    document.addEventListener('touchmove', tryPlay, { once: true, passive: true, capture: true });
    window.addEventListener('scroll', tryPlay, { once: true, passive: true });
  }

  const scrollCue = document.querySelector('.hero-scroll-cue');
  if (scrollCue) {
    const toggleScrollCue = () => {
      if (window.scrollY > 10) scrollCue.classList.add('is-hidden');
      else scrollCue.classList.remove('is-hidden');
    };
    window.addEventListener('scroll', toggleScrollCue, { passive: true });
    toggleScrollCue();
  }

  if (document.body.classList.contains('wedding-page')) {
    const updateWeddingHeroMode = () => {
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth || 0;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
      const isWide = viewportWidth > viewportHeight;
      document.body.classList.toggle('is-wide', isWide);
    };

    updateWeddingHeroMode();
    window.addEventListener('resize', updateWeddingHeroMode, { passive: true });

    const toggleHeaderOnScroll = () => {
      if (window.scrollY > 10) document.body.classList.add('has-scrolled');
      else document.body.classList.remove('has-scrolled');
    };
    window.addEventListener('scroll', toggleHeaderOnScroll, { passive: true });
    toggleHeaderOnScroll();
  }

  const fitOneLineTexts = Array.from(document.querySelectorAll('[data-fit-oneline]'));
  if (fitOneLineTexts.length) {
    const maxSize = 32;
    const minSize = 11;
    const applyFit = () => {
      let size = maxSize;
      fitOneLineTexts.forEach((el) => {
        el.style.fontSize = `${maxSize}px`;
      });
      const allFit = () => fitOneLineTexts.every((el) => el.scrollWidth <= el.clientWidth);
      while (!allFit() && size > minSize) {
        size -= 0.5;
        fitOneLineTexts.forEach((el) => {
          el.style.fontSize = `${size}px`;
        });
      }
    };
    window.addEventListener('resize', applyFit, { passive: true });
    applyFit();
  }

  const revealTargets = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  if (revealTargets.length) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
          else entry.target.classList.remove('is-visible');
        });
      }, {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12,
      });
      revealTargets.forEach((target) => observer.observe(target));
    } else {
      revealTargets.forEach((target) => target.classList.add('is-visible'));
    }
  }

  const buttons = document.querySelectorAll('.copy-btn');

  const legacyCopy = (text) => {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(temp);
    return ok;
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      return legacyCopy(text);
    } catch {
      return legacyCopy(text);
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      if (!text) return;
      const ok = await copyText(text);
      const original = btn.textContent;
      btn.textContent = ok ? '복사됨' : '실패';
      setTimeout(() => {
        btn.textContent = original;
      }, 1200);
    });
  });

  const calendar = document.getElementById('wedding-calendar');
  if (calendar) {
    const dateStr = calendar.getAttribute('data-date');
    const timeStr = calendar.getAttribute('data-time');
    const target = new Date(dateStr || Date.now());
    const year = target.getFullYear();
    const month = target.getMonth();
    const day = target.getDate();

    const title = calendar.querySelector('.calendar-title');
    if (title) title.textContent = `${year}년 ${month + 1}월`;

    const grid = calendar.querySelector('.calendar-grid');
    if (grid) {
      const start = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const labels = ['일', '월', '화', '수', '목', '금', '토'];

      grid.innerHTML = '';
      labels.forEach((label, index) => {
        const el = document.createElement('div');
        el.className = 'calendar-cell calendar-label';
        if (index === 0) el.classList.add('is-sunday');
        if (index === 6) el.classList.add('is-saturday');
        el.textContent = label;
        grid.appendChild(el);
      });

      for (let i = 0; i < start; i += 1) {
        const empty = document.createElement('div');
        empty.className = 'calendar-cell is-empty';
        grid.appendChild(empty);
      }

      for (let d = 1; d <= daysInMonth; d += 1) {
        const cell = document.createElement('div');
        cell.className = 'calendar-cell';
        const weekday = (start + d - 1) % 7;
        if (weekday === 0) cell.classList.add('is-sunday');
        if (weekday === 6) cell.classList.add('is-saturday');
        cell.textContent = String(d);
        if (d === day) {
          cell.classList.add('is-highlight');
          if (timeStr) {
            const t = document.createElement('div');
            t.className = 'calendar-time-inline';
            t.textContent = timeStr;
            cell.appendChild(t);
          }
        }
        grid.appendChild(cell);
      }
    }
  }

  const petals = document.querySelector('.petals');
  if (petals) {
    const count = 30;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.left = `${Math.random() * 100}vw`;
      petal.style.animationDelay = `${Math.random() * 0.8}s`;
      petal.style.animationDuration = `${2.6 + Math.random() * 1.6}s`;
      petal.style.transform = `translateY(0) rotate(${Math.random() * 180}deg)`;
      petal.style.opacity = String(0.6 + Math.random() * 0.4);
      petals.appendChild(petal);
    }
    setTimeout(() => {
      petals.innerHTML = '';
    }, 4200);
  }

  const photoButtons = Array.from(document.querySelectorAll('[data-wedding-photo]'));
  const photoGrid = document.querySelector('.photo-grid');
  const photoGridMoreBtn = document.querySelector('[data-photo-grid-more]');
  const viewer = document.querySelector('[data-wedding-viewer]');
  const viewerImage = document.querySelector('[data-wedding-viewer-image]');
  const prevBtn = document.querySelector('[data-wedding-prev]');
  const nextBtn = document.querySelector('[data-wedding-next]');
  const closeBtn = document.querySelector('[data-wedding-close]');
  let photoIndex = -1;
  let swipeStartX = null;
  let swipeStartY = null;

  if (photoGrid && photoGridMoreBtn && photoButtons.length) {
    let expanded = false;
    let collapsedHeight = 0;
    const previewPeek = 22;

    const calcCollapsedHeight = () => {
      const firstThumb = photoGrid.querySelector('.photo-thumb');
      if (!firstThumb) return 0;
      const thumbWidth = firstThumb.getBoundingClientRect().width;
      const gridStyles = window.getComputedStyle(photoGrid);
      const gap = parseFloat(gridStyles.rowGap || gridStyles.gap || '0') || 0;
      return (thumbWidth * 2) + gap + previewPeek;
    };

    const applyCollapsed = (animate = true) => {
      expanded = false;
      collapsedHeight = calcCollapsedHeight();
      if (!collapsedHeight) return;
      photoGrid.classList.add('is-collapsed');
      photoGridMoreBtn.hidden = false;
      photoGridMoreBtn.textContent = '더보기';
      if (!animate) {
        photoGrid.style.maxHeight = `${collapsedHeight}px`;
        return;
      }
      photoGrid.style.maxHeight = `${photoGrid.scrollHeight}px`;
      requestAnimationFrame(() => {
        photoGrid.style.maxHeight = `${collapsedHeight}px`;
      });
    };

    const applyExpanded = (animate = true) => {
      expanded = true;
      photoGrid.classList.remove('is-collapsed');
      photoGridMoreBtn.hidden = false;
      photoGridMoreBtn.textContent = '간략히 보기';
      if (!animate) {
        photoGrid.style.maxHeight = 'none';
        return;
      }
      const startHeight = photoGrid.getBoundingClientRect().height;
      photoGrid.style.maxHeight = `${startHeight}px`;
      requestAnimationFrame(() => {
        photoGrid.style.maxHeight = `${photoGrid.scrollHeight}px`;
      });
    };

    const updateCollapsedRows = () => {
      const firstThumb = photoGrid.querySelector('.photo-thumb');
      if (!firstThumb) return;
      const thumbWidth = firstThumb.getBoundingClientRect().width;
      const gridStyles = window.getComputedStyle(photoGrid);
      const gap = parseFloat(gridStyles.rowGap || gridStyles.gap || '0') || 0;
      const columns = Math.max(1, Math.floor((photoGrid.clientWidth + gap) / (thumbWidth + gap)));
      const visibleCount = columns * 2;

      if (photoButtons.length <= visibleCount) {
        photoGrid.classList.remove('is-collapsed');
        photoGrid.style.maxHeight = 'none';
        photoGridMoreBtn.hidden = true;
        return;
      }

      if (expanded) {
        applyExpanded(false);
      } else {
        applyCollapsed(false);
      }
    };

    photoGrid.addEventListener('transitionend', (e) => {
      if (e.propertyName !== 'max-height') return;
      if (expanded) photoGrid.style.maxHeight = 'none';
    });

    photoGridMoreBtn.addEventListener('click', () => {
      if (expanded) {
        applyCollapsed(true);
      } else {
        applyExpanded(true);
      }
    });

    window.addEventListener('resize', updateCollapsedRows, { passive: true });
    updateCollapsedRows();
  }

  const setPhoto = (index) => {
    if (!viewerImage || !photoButtons.length) return;
    if (index < 0 || index >= photoButtons.length) return;
    photoIndex = index;
    const img = photoButtons[photoIndex].querySelector('img');
    if (!img) return;
    const src = img.getAttribute('data-src') || img.getAttribute('src') || '';
    viewerImage.src = src;
    if (prevBtn) prevBtn.disabled = photoIndex <= 0;
    if (nextBtn) nextBtn.disabled = photoIndex >= photoButtons.length - 1;
  };

  const openViewer = (index) => {
    if (!viewer) return;
    setPhoto(index);
    viewer.classList.add('is-open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeViewer = () => {
    if (!viewer) return;
    viewer.classList.remove('is-open');
    viewer.setAttribute('aria-hidden', 'true');
    if (viewerImage) viewerImage.src = '';
    photoIndex = -1;
    document.body.classList.remove('no-scroll');
  };

  photoButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => openViewer(index));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => setPhoto(photoIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setPhoto(photoIndex + 1));
  if (closeBtn) closeBtn.addEventListener('click', closeViewer);

  if (viewer) {
    viewer.addEventListener('click', (e) => {
      if (e.target !== viewer) return;
      closeViewer();
    });
  }

  if (viewerImage) {
    viewerImage.addEventListener('touchstart', (e) => {
      if (!viewer || !viewer.classList.contains('is-open')) return;
      if (!e.touches || e.touches.length !== 1) return;
      swipeStartX = e.touches[0].clientX;
      swipeStartY = e.touches[0].clientY;
    }, { passive: true });

    viewerImage.addEventListener('touchend', (e) => {
      if (swipeStartX === null || swipeStartY === null) return;
      if (!e.changedTouches || e.changedTouches.length !== 1) return;
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const dx = endX - swipeStartX;
      const dy = endY - swipeStartY;
      swipeStartX = null;
      swipeStartY = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
      if (dx < 0) setPhoto(photoIndex + 1);
      else setPhoto(photoIndex - 1);
    }, { passive: true });

    viewerImage.addEventListener('touchcancel', () => {
      swipeStartX = null;
      swipeStartY = null;
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (!viewer || !viewer.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') setPhoto(photoIndex - 1);
    if (e.key === 'ArrowRight') setPhoto(photoIndex + 1);
  });
});
