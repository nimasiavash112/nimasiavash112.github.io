document.addEventListener('DOMContentLoaded', () => {
  /* --- ۱. فیلتر دسته‌بندی آثار (در صفحه portfolio) --- */
  const filterBtns = document.querySelectorAll('.portfolio-menu button');
  const projectItems = document.querySelectorAll('.project-item');

  if (filterBtns.length && projectItems.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active-filter'));
        btn.classList.add('active-filter');

        const filter = btn.getAttribute('data-filter');
        projectItems.forEach(item => {
          const match = filter === 'all' || item.getAttribute('data-category') === filter;
          item.style.display = match ? 'block' : 'none';
        });
      });
    });
  }

  /* --- ۲. لایت‌باکس و بزرگ‌نمایی تصاویر (در صفحه portfolio) --- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const closeBtn = document.getElementById('close-lightbox');
  const lbStage = document.getElementById('lb-stage');
  const zoomBtn = document.getElementById('lb-zoom-btn');

  if (lightbox && lightboxImg && projectItems.length) {
    projectItems.forEach(item => {
      item.addEventListener('click', () => {
        const imgEl = item.querySelector('img');
        if (!imgEl) return;

        lightboxImg.src = imgEl.getAttribute('src');
        lightboxImg.alt = imgEl.getAttribute('alt') || '';
        lightboxTitle.textContent = item.getAttribute('data-title') || '';
        lightboxDesc.textContent = item.getAttribute('data-desc') || '';

        if (lbStage) lbStage.classList.remove('is-zoomed');
        if (zoomBtn) zoomBtn.textContent = 'Zoom +';

        lightbox.style.display = 'flex';
        requestAnimationFrame(() => lightbox.classList.add('active'));
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('active');
      setTimeout(() => {
        lightbox.style.display = 'none';
      }, 250);
    };

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
      }
    });

    const toggleZoom = () => {
      if (!lbStage || !zoomBtn) return;
      lbStage.classList.toggle('is-zoomed');
      zoomBtn.textContent = lbStage.classList.contains('is-zoomed') ? 'Zoom -' : 'Zoom +';
    };

    if (zoomBtn) zoomBtn.addEventListener('click', toggleZoom);
    lightboxImg.addEventListener('click', toggleZoom);
  }

  /* --- ۳. بوم ذرات تعاملی (Interactive Dot Canvas) --- */
  const canvas = document.getElementById('dotCanvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let width, height, dots = [];
    const mouse = { x: -1000, y: -1000 };
    const spacing = 42;

    const initCanvas = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      dots = [];
      for (let x = spacing / 2; x < width; x += spacing) {
        for (let y = spacing / 2; y < height; y += spacing) {
          dots.push({ baseX: x, baseY: y, x, y });
        }
      }
    };

    window.addEventListener('resize', initCanvas);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    const animateDots = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = mouse.x - d.baseX;
        const dy = mouse.y - d.baseY;
        const dist = Math.hypot(dx, dy);
        const maxDist = 140;

        if (dist < maxDist) {
          const force = (maxDist - dist) / maxDist;
          d.x = d.baseX - (dx / dist) * force * 16;
          d.y = d.baseY - (dy / dist) * force * 16;
        } else {
          d.x += (d.baseX - d.x) * 0.1;
          d.y += (d.baseY - d.y) * 0.1;
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(animateDots);
    };

    initCanvas();
    animateDots();
  }

  /* --- ۴. تعامل عنوان اصلی صفحه (NIMA SIAVASH) --- */
  const heroName = document.getElementById('heroName');
  if (heroName) {
    if (window.matchMedia('(hover: hover)').matches) {
      heroName.addEventListener('mousemove', (e) => {
        const rect = heroName.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        heroName.style.setProperty('--tx', `${(nx * 18).toFixed(1)}px`);
        heroName.style.setProperty('--ty', `${(ny * 10).toFixed(1)}px`);
        heroName.style.setProperty('--rot', `${(nx * 1.6).toFixed(2)}deg`);
      });

      heroName.addEventListener('mouseleave', () => {
        heroName.style.setProperty('--tx', '0px');
        heroName.style.setProperty('--ty', '0px');
        heroName.style.setProperty('--rot', '0deg');
      });
    }

    heroName.addEventListener('click', () => {
      heroName.classList.remove('is-pulsed');
      void heroName.offsetWidth;
      heroName.classList.add('is-pulsed');
      setTimeout(() => heroName.classList.remove('is-pulsed'), 260);
    });
  }

  /* --- ۵. کنترل صدای ویدیوی پس‌زمینه --- */
  const soundBtn = document.getElementById('soundToggleBtn');
  const bgVideo = document.getElementById('bgVideo');

  if (soundBtn && bgVideo) {
    bgVideo.muted = true;

    soundBtn.addEventListener('click', async () => {
      if (bgVideo.muted) {
        try {
          bgVideo.muted = false;
          bgVideo.volume = 0.5;
          await bgVideo.play();
          soundBtn.textContent = 'Sound: On';
          soundBtn.classList.add('is-playing');
          soundBtn.setAttribute('aria-pressed', 'true');
        } catch (err) {
          bgVideo.muted = true;
          soundBtn.textContent = 'Audio Error';
        }
      } else {
        bgVideo.muted = true;
        soundBtn.textContent = 'Sound: Off';
        soundBtn.classList.remove('is-playing');
        soundBtn.setAttribute('aria-pressed', 'false');
      }
    });
  }
});
