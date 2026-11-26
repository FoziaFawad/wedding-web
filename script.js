/* ==========================================================================
   OSAMA & YUSRA Wedding Invitation - Interactive Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const nasheedAudio = document.getElementById('nasheed-audio');
  const envelopeModal = document.getElementById('envelope-modal');
  const openInviteBtn = document.getElementById('open-invite-btn');
  const scratchCanvas = document.getElementById('scratch-canvas');
  const scratchInstruction = document.getElementById('scratch-instruction');
  const calendarMarkText = document.getElementById('calendar-mark-text');
  
  // Audio state
  let isAudioPlaying = false;

  // --------------------------------------------------------------------------
  // 1. Audio Manager
  // --------------------------------------------------------------------------
  function playAudio() {
    if (!nasheedAudio) return;
    nasheedAudio.play().then(() => {
      isAudioPlaying = true;
      audioToggleBtn.classList.add('playing');
    }).catch(err => {
      console.log('Autoplay prevented:', err);
    });
  }

  function pauseAudio() {
    if (!nasheedAudio) return;
    nasheedAudio.pause();
    isAudioPlaying = false;
    audioToggleBtn.classList.remove('playing');
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isAudioPlaying) {
        pauseAudio();
      } else {
        playAudio();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 2. Opening Envelope Modal Transition
  // --------------------------------------------------------------------------
  if (openInviteBtn) {
    openInviteBtn.addEventListener('click', () => {
      envelopeModal.classList.add('hidden-modal');
      playAudio();
      initParticles();
    });
  }

  // Also unlock on scrolling if modal is active
  window.addEventListener('wheel', handleFirstScroll, { passive: true });
  window.addEventListener('touchmove', handleFirstScroll, { passive: true });

  function handleFirstScroll() {
    if (envelopeModal && !envelopeModal.classList.contains('hidden-modal')) {
      envelopeModal.classList.add('hidden-modal');
      playAudio();
      initParticles();
      window.removeEventListener('wheel', handleFirstScroll);
      window.removeEventListener('touchmove', handleFirstScroll);
    }
  }

  // --------------------------------------------------------------------------
  // 3. Floating Ambient Particles Generator
  // --------------------------------------------------------------------------
  function initParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    for (let i = 0; i < 25; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      
      const size = Math.random() * 6 + 3;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.animationDuration = `${Math.random() * 8 + 7}s`;
      particle.style.animationDelay = `${Math.random() * 5}s`;
      
      container.appendChild(particle);
    }
  }

  // --------------------------------------------------------------------------
  // 4. HTML5 Canvas Scratch-Off Foil Logic
  // --------------------------------------------------------------------------
  if (scratchCanvas) {
    const ctx = scratchCanvas.getContext('2d');
    let isScratching = false;
    let scratchedPixels = 0;
    let isRevealed = false;

    function resizeCanvas() {
      const rect = scratchCanvas.getBoundingClientRect();
      scratchCanvas.width = rect.width;
      scratchCanvas.height = rect.height;
      drawFoil();
    }

    function drawFoil() {
      if (isRevealed) return;
      const w = scratchCanvas.width;
      const h = scratchCanvas.height;

      // Gold Foil Gradient background
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#E8CFA0');
      grad.addColorStop(0.3, '#C9A96E');
      grad.addColorStop(0.7, '#D4B896');
      grad.addColorStop(1, '#9A7B3E');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Shimmer texture noise lines
      ctx.strokeStyle = 'rgba(255, 248, 240, 0.25)';
      ctx.lineWidth = 2;
      for (let i = -h; i < w + h; i += 12) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h, h);
        ctx.stroke();
      }

      // Border frame on foil
      ctx.strokeStyle = 'rgba(122, 32, 32, 0.3)';
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      // Text on Foil
      ctx.fillStyle = '#4D1212';
      ctx.font = '600 13px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✦ SCRATCH TO REVEAL ✦', w / 2, h / 2);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    function getScratchPos(e) {
      const rect = scratchCanvas.getBoundingClientRect();
      let clientX = e.clientX;
      let clientY = e.clientY;

      if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }

      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    }

    function scratch(e) {
      if (!isScratching || isRevealed) return;
      e.preventDefault();

      const pos = getScratchPos(e);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();

      scratchedPixels++;
      if (scratchedPixels % 10 === 0) {
        checkScratchPercentage();
      }
    }

    function checkScratchPercentage() {
      const w = scratchCanvas.width;
      const h = scratchCanvas.height;
      const imgData = ctx.getImageData(0, 0, w, h);
      const pixels = imgData.data;
      let transparentCount = 0;

      for (let i = 3; i < pixels.length; i += 16) {
        if (pixels[i] === 0) {
          transparentCount++;
        }
      }

      const totalChecked = pixels.length / 16;
      const percentage = (transparentCount / totalChecked) * 100;

      if (percentage > 35 && !isRevealed) {
        isRevealed = true;
        scratchCanvas.style.opacity = '0';
        setTimeout(() => {
          scratchCanvas.style.display = 'none';
        }, 800);

        if (scratchInstruction) scratchInstruction.classList.add('hidden');
        if (calendarMarkText) calendarMarkText.classList.remove('hidden');

        triggerConfetti();
      }
    }

    // Touch & Mouse Events
    scratchCanvas.addEventListener('mousedown', (e) => { isScratching = true; scratch(e); });
    scratchCanvas.addEventListener('mousemove', scratch);
    scratchCanvas.addEventListener('mouseup', () => { isScratching = false; });
    scratchCanvas.addEventListener('mouseleave', () => { isScratching = false; });

    scratchCanvas.addEventListener('touchstart', (e) => { isScratching = true; scratch(e); });
    scratchCanvas.addEventListener('touchmove', scratch);
    scratchCanvas.addEventListener('touchend', () => { isScratching = false; });
  }

  // --------------------------------------------------------------------------
  // 5. Confetti Particle Generator
  // --------------------------------------------------------------------------
  function triggerConfetti() {
    const confettiCount = 70;
    const colors = ['#C9A96E', '#7A2020', '#E8CFA0', '#FFF8F0', '#E8D5C4'];

    for (let i = 0; i < confettiCount; i++) {
      const particle = document.createElement('div');
      particle.style.position = 'fixed';
      particle.style.zIndex = '9995';
      particle.style.width = `${Math.random() * 8 + 5}px`;
      particle.style.height = `${Math.random() * 10 + 6}px`;
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      particle.style.left = `${Math.random() * 100}vw`;
      particle.style.top = `-20px`;
      particle.style.opacity = `${Math.random() * 0.8 + 0.2}`;
      particle.style.transform = `rotate(${Math.random() * 360}deg)`;
      particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      particle.style.pointerEvents = 'none';
      
      document.body.appendChild(particle);

      const speedY = Math.random() * 3 + 2;
      const speedX = (Math.random() - 0.5) * 2;
      let top = -20;
      let left = parseFloat(particle.style.left);
      let opacity = 1;

      const anim = setInterval(() => {
        top += speedY;
        left += speedX;
        opacity -= 0.008;

        particle.style.top = `${top}px`;
        particle.style.left = `${left}vw`;
        particle.style.opacity = `${opacity}`;

        if (opacity <= 0 || top > window.innerHeight) {
          clearInterval(anim);
          particle.remove();
        }
      }, 16);
    }
  }

  // --------------------------------------------------------------------------
  // 6. Live Countdown Timer to DECEMBER 29, 2026 4 MONTHS:00:00
  // --------------------------------------------------------------------------
  const targetDate = new Date('2026-12-29T04:00:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      document.getElementById('count-days').innerText = '00';
      document.getElementById('count-hours').innerText = '00';
      document.getElementById('count-minutes').innerText = '00';
      document.getElementById('count-seconds').innerText = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const pad = (num) => (num < 10 ? `0${num}` : `${num}`);

    const daysEl = document.getElementById('count-days');
    const hoursEl = document.getElementById('count-hours');
    const minsEl = document.getElementById('count-minutes');
    const secsEl = document.getElementById('count-seconds');

    if (daysEl) daysEl.innerText = pad(days);
    if (hoursEl) hoursEl.innerText = pad(hours);
    if (minsEl) minsEl.innerText = pad(minutes);
    if (secsEl) secsEl.innerText = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // 7. Scroll Reveal Observer
  // --------------------------------------------------------------------------
  const revealElements = document.querySelectorAll('.scroll-reveal');

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => revealObserver.observe(el));
});
  