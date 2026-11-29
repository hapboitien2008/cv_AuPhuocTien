/**
 * Lí Lịch Trực Tuyến - Âu Phước Tiến (71K32CNTT03)
 * UI/UX Pro Max Edition • Pink Ceramic & Obsidian Studio Glassmorphism
 * Instant Local MP3 Music Player • In-Card Zoom & QR • Accessible Interactive UI
 */

// ------------------------------------------------------------------
// 1. Instant Local HTML5 Background Music Controller (Vì Anh Quá Đẹp Trai)
// ------------------------------------------------------------------
(() => {
  let userPaused = false;
  let pausedByLeave = false;
  let autoBlockedForPolicy = false;
  let savedTime = 0;

  const ui = () => ({
    audio: document.getElementById('bgAudio'),
    navBtn: document.getElementById('musicNavBtn'),
    playBtn: document.getElementById('musicPlayPauseBtn'),
    muteBtn: document.getElementById('musicMuteBtn'),
    unmuteHint: document.getElementById('musicUnmuteHint'),
    eq: document.getElementById('musicEq'),
    dock: document.getElementById('musicDock'),
    dockToggle: document.getElementById('musicDockToggle'),
    menuMusicBtn: document.getElementById('menuMusicBtn'),
    seekRange: document.getElementById('musicSeekRange'),
    volRange: document.getElementById('musicVolumeRange'),
    curTimeEl: document.getElementById('musicCurTime'),
    durTimeEl: document.getElementById('musicDurTime'),
  });

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  function syncUI() {
    const { audio, navBtn, playBtn, muteBtn, unmuteHint, eq, menuMusicBtn, seekRange, curTimeEl, durTimeEl } = ui();
    const isPlaying = !!(audio && !audio.paused && !audio.ended);
    const isMuted = !!(audio && (audio.muted || audio.volume === 0));

    if (navBtn) {
      navBtn.classList.toggle('playing', isPlaying);
      const span = navBtn.querySelector('span');
      if (span) {
        span.textContent = autoBlockedForPolicy && !isPlaying
          ? 'Bật nhạc'
          : isPlaying
          ? 'Đang phát'
          : 'Nhạc nền';
      }
      navBtn.setAttribute('aria-pressed', String(isPlaying));
    }
    if (playBtn) {
      const ic = playBtn.querySelector('i');
      if (ic) ic.className = isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play';
      playBtn.setAttribute('aria-label', isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền');
      playBtn.setAttribute('aria-pressed', String(isPlaying));
    }
    if (muteBtn) {
      const mic = muteBtn.querySelector('i');
      if (mic) mic.className = isMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
      muteBtn.classList.toggle('is-alert', autoBlockedForPolicy && !isPlaying);
      muteBtn.title = isMuted ? 'Bật âm thanh' : 'Tắt âm thanh';
      muteBtn.setAttribute('aria-label', isMuted ? 'Bật âm thanh nhạc nền' : 'Tắt âm thanh nhạc nền');
      muteBtn.setAttribute('aria-pressed', String(isMuted));
    }
    if (unmuteHint) {
      unmuteHint.hidden = !(autoBlockedForPolicy && !isPlaying && !userPaused);
    }
    if (eq) eq.classList.toggle('playing', isPlaying && !isMuted);
    if (menuMusicBtn) {
      menuMusicBtn.innerHTML = isPlaying
        ? '<i class="fa-solid fa-pause" aria-hidden="true"></i> Tạm dừng Nhạc nền'
        : '<i class="fa-solid fa-music" aria-hidden="true"></i> Phát Nhạc nền';
    }
    if (audio) {
      if (curTimeEl) curTimeEl.textContent = formatTime(audio.currentTime);
      if (durTimeEl && Number.isFinite(audio.duration) && audio.duration > 0) {
        durTimeEl.textContent = formatTime(audio.duration);
      }
      if (seekRange && Number.isFinite(audio.duration) && audio.duration > 0) {
        seekRange.value = String((audio.currentTime / audio.duration) * 100);
      }
    }
  }

  async function attemptPlay(fromGesture = false) {
    const { audio, volRange } = ui();
    if (!audio) return;
    if (audio.volume === 0 && volRange && Number(volRange.value) > 0) {
      audio.volume = Number(volRange.value) / 100;
    } else if (audio.volume === 0) {
      audio.volume = 0.82;
    }
    audio.muted = false;
    try {
      await audio.play();
      autoBlockedForPolicy = false;
      userPaused = false;
      pausedByLeave = false;
    } catch (_) {
      autoBlockedForPolicy = true;
    }
    syncUI();
  }

  function togglePlayback() {
    const { audio } = ui();
    if (!audio) return;
    if (audio.paused || autoBlockedForPolicy) {
      attemptPlay(true);
    } else {
      userPaused = true;
      pausedByLeave = false;
      savedTime = audio.currentTime;
      audio.pause();
      syncUI();
    }
  }

  function toggleMute() {
    const { audio, volRange } = ui();
    if (!audio) return;
    if (audio.paused || autoBlockedForPolicy) {
      audio.muted = false;
      if (audio.volume === 0) {
        audio.volume = 0.82;
        if (volRange) volRange.value = '82';
      }
      attemptPlay(true);
      return;
    }
    audio.muted = !audio.muted;
    syncUI();
  }

  const unlockOnFirstGesture = (e) => {
    const { audio } = ui();
    if (!audio || userPaused || document.hidden) return;
    if (e.target && e.target.closest && e.target.closest('#musicNavBtn, #musicPlayPauseBtn, #musicMuteBtn, #menuMusicBtn')) {
      return;
    }
    if (autoBlockedForPolicy || audio.paused) {
      attemptPlay(true);
    }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, unlockOnFirstGesture, { capture: true, passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    const { audio } = ui();
    if (!audio) return;
    if (document.hidden) {
      if (!audio.paused && !userPaused) {
        pausedByLeave = true;
        savedTime = audio.currentTime;
        audio.pause();
      }
    } else if (pausedByLeave && !userPaused) {
      pausedByLeave = false;
      if (savedTime > 0 && Math.abs(audio.currentTime - savedTime) > 1) {
        audio.currentTime = savedTime;
      }
      attemptPlay(false);
    }
  });

  window.addEventListener('pagehide', () => {
    const { audio } = ui();
    if (audio && !audio.paused) {
      pausedByLeave = true;
      savedTime = audio.currentTime;
      audio.pause();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const { audio, navBtn, playBtn, muteBtn, unmuteHint, dock, dockToggle, menuMusicBtn, seekRange, volRange } = ui();

    if (audio) {
      audio.volume = 0.82;
      audio.addEventListener('play', syncUI);
      audio.addEventListener('pause', syncUI);
      audio.addEventListener('timeupdate', syncUI);
      audio.addEventListener('loadedmetadata', syncUI);
      audio.addEventListener('volumechange', syncUI);
      if (!document.hidden && !userPaused) {
        attemptPlay(false);
      }
    }

    if (navBtn) navBtn.addEventListener('click', togglePlayback);
    if (playBtn) playBtn.addEventListener('click', togglePlayback);
    if (muteBtn) muteBtn.addEventListener('click', toggleMute);
    if (unmuteHint) unmuteHint.addEventListener('click', () => attemptPlay(true));
    if (menuMusicBtn) menuMusicBtn.addEventListener('click', togglePlayback);

    if (seekRange && audio) {
      seekRange.addEventListener('input', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (Number(seekRange.value) / 100) * audio.duration;
          syncUI();
        }
      });
    }

    if (volRange && audio) {
      volRange.addEventListener('input', () => {
        audio.volume = Number(volRange.value) / 100;
        if (audio.volume > 0 && audio.muted) audio.muted = false;
        syncUI();
      });
    }

    if (dock && dockToggle) {
      dockToggle.addEventListener('click', () => {
        const collapsed = dock.classList.toggle('collapsed');
        const ic = dockToggle.querySelector('i');
        if (ic) ic.className = collapsed ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
        dockToggle.setAttribute('aria-expanded', String(!collapsed));
        dockToggle.setAttribute('aria-label', collapsed ? 'Mở rộng trình phát nhạc' : 'Thu gọn trình phát nhạc');
      });
    }
    syncUI();
  });
})();

// ------------------------------------------------------------------
// 2. UI/UX Pro Max Interactions: Toast, Copy, Tabs, Lightbox, Scroll
// ------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Accessible Toast Helper
  const toastEl = document.getElementById('toastNotification');
  const toastTextEl = document.getElementById('toastText');
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  };

  // Safe Clipboard Helper (works on https, localhost, and file fallback)
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
    document.body.removeChild(ta);
    return ok;
  };

  // Click-to-Copy Spec Tiles, Email, MSSV & Zalo
  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', async () => {
      const value = el.getAttribute('data-copy');
      const label = el.getAttribute('data-copy-label') || value;
      if (!value) return;
      const ok = await copyText(value);
      showToast(ok ? `Đã sao chép ${label}` : `Không thể tự sao chép: ${value}`);
    });
  });

  // Quick Menu Dropdown
  const menuBtn = document.getElementById('menuToggleBtn');
  const menuDropdown = document.getElementById('quickMenuDropdown');

  const closeMenu = () => {
    if (!menuBtn || !menuDropdown) return;
    menuDropdown.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  if (menuBtn && menuDropdown) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menuDropdown.hidden;
      menuDropdown.hidden = !willOpen;
      menuBtn.setAttribute('aria-expanded', String(willOpen));
    });

    menuDropdown.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      if (!menuDropdown.hidden && !menuDropdown.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menuDropdown.hidden) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // Interactive Bento Live Code Tabs + Code Copy
  const codeTabBtns = document.querySelectorAll('.code-tab-btn');
  const codeViews = document.querySelectorAll('.code-view');
  const codeHintText = document.getElementById('codeHintText');
  const copyCodeBtn = document.getElementById('copyCodeBtn');

  codeTabBtns.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const targetId = tabBtn.getAttribute('data-code-target');
      const hintMsg = tabBtn.getAttribute('data-code-hint');

      codeTabBtns.forEach((b) => {
        b.classList.remove('is-on');
        b.setAttribute('aria-selected', 'false');
      });
      tabBtn.classList.add('is-on');
      tabBtn.setAttribute('aria-selected', 'true');

      codeViews.forEach((v) => {
        v.classList.toggle('is-on', v.id === targetId);
      });

      if (codeHintText && hintMsg) {
        codeHintText.textContent = hintMsg;
      }
    });
  });

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', async () => {
      const activeView = document.querySelector('.code-view.is-on');
      if (!activeView) return;
      const lines = Array.from(activeView.querySelectorAll('.code-ln')).map((row) => {
        const clone = row.cloneNode(true);
        const num = clone.querySelector('.code-num');
        if (num) num.remove();
        return clone.textContent;
      });
      const codeStr = lines.join('\n');
      const ok = await copyText(codeStr);
      const labelSpan = copyCodeBtn.querySelector('span');
      const iconEl = copyCodeBtn.querySelector('i');
      if (ok) {
        if (labelSpan) labelSpan.textContent = 'Copied';
        if (iconEl) iconEl.className = 'fa-solid fa-check';
        showToast('Đã sao chép đoạn mã mẫu');
        setTimeout(() => {
          if (labelSpan) labelSpan.textContent = 'Copy';
          if (iconEl) iconEl.className = 'fa-regular fa-copy';
        }, 1600);
      }
    });
  }

  // Interactive 12-Tile Stack Hub Inspector
  const stackTiles = document.querySelectorAll('.stack-tile[data-stack-note]');
  const stackDetailCaption = document.getElementById('stackDetailCaption');

  stackTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      stackTiles.forEach((t) => {
        t.classList.remove('is-selected');
        t.setAttribute('aria-pressed', 'false');
      });
      tile.classList.add('is-selected');
      tile.setAttribute('aria-pressed', 'true');
      const note = tile.getAttribute('data-stack-note');
      if (stackDetailCaption && note) {
        stackDetailCaption.textContent = note;
      }
    });
  });

  // Swarm Cursors Trigger Buttons
  const triggerSwarm = () => {
    if (window.__swarmRebuild) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      if (window.__swarmRebuild.app) {
        window.__swarmRebuild.restart();
      } else {
        window.__swarmRebuild.start();
      }
    }
  };

  ['swarmTriggerBtn', 'heroSwarmBtn', 'menuSwarmBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', triggerSwarm);
  });

  // Course Filter Controls with aria-pressed + live status
  const filterBtns = document.querySelectorAll('.filter-btn');
  const courseCards = document.querySelectorAll('.course-card');
  const filterStatusEl = document.getElementById('courseFilterStatus');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filterVal = btn.getAttribute('data-filter');
      let shown = 0;

      courseCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filterVal === 'all' || category === filterVal) {
          card.style.display = 'flex';
          if (!reducedMotion) card.style.animation = 'fadeIn 0.3s ease';
          shown += 1;
        } else {
          card.style.display = 'none';
        }
      });

      if (filterStatusEl) {
        filterStatusEl.textContent = `Đang hiển thị ${shown} học phần.`;
      }
    });
  });

  // In-Card Spring Zoom Controller (Scoped inside Profile Window Card for Avatar & QR)
  const profileCardEl = document.querySelector('.profile-card');
  const cardStageEl = document.getElementById('profileCardStage');
  const cardStageBody = document.getElementById('cardStageBody');
  const cardStageBackdrop = document.getElementById('cardStageBackdrop');
  const cardStageCloseBtn = document.getElementById('cardStageCloseBtn');
  const cardStageMediaBtn = document.getElementById('cardStageMediaBtn');
  const cardStageImg = document.getElementById('cardStageImg');
  const cardStageTitle = document.getElementById('cardStageTitle');
  const cardStageSub = document.getElementById('cardStageSub');
  const cardStageActions = document.getElementById('cardStageActions');
  const cardStageCopyBtn = document.getElementById('cardStageCopyBtn');
  let lastCardOpener = null;

  const CARD_STAGE_DATA = {
    avatar: {
      src: 'assets/avatar_tien.jpg?v=2026112502',
      alt: 'Ảnh đại diện Âu Phước Tiến',
      title: 'Âu Phước Tiến • VLU K32',
      sub: 'Sinh viên Khoa Công nghệ Thông tin (71K32CNTT03)',
      origin: '50% 22%',
      showActions: false,
    },
    qr: {
      src: 'assets/qr_donate.jpg?v=2026112903',
      alt: 'Mã QR MB Bank — Âu Phước Tiến (STK: 0779770946)',
      title: 'QR Ủng hộ • MB Bank',
      sub: 'Quét mã hoặc sao chép nhanh STK: 0779770946',
      origin: '50% 80%',
      showActions: true,
    },
  };

  const openCardStage = (mode, openerEl) => {
    const data = CARD_STAGE_DATA[mode];
    if (!cardStageEl || !cardStageImg || !data) return;
    lastCardOpener = openerEl || document.activeElement;
    cardStageEl.setAttribute('data-mode', mode);
    if (cardStageBody) cardStageBody.style.transformOrigin = data.origin;
    cardStageImg.src = data.src;
    cardStageImg.alt = data.alt;
    if (cardStageTitle) cardStageTitle.textContent = data.title;
    if (cardStageSub) cardStageSub.textContent = data.sub;
    if (cardStageActions) cardStageActions.hidden = !data.showActions;

    document.querySelectorAll('[data-card-zoom]').forEach((b) => {
      b.setAttribute('aria-expanded', String(b === openerEl));
    });
    if (profileCardEl) profileCardEl.classList.add('is-stage-open');
    cardStageEl.classList.add('is-open');
    cardStageEl.setAttribute('aria-hidden', 'false');
    if (cardStageCloseBtn) {
      requestAnimationFrame(() => cardStageCloseBtn.focus());
    }
  };

  const closeCardStage = () => {
    if (!cardStageEl || !cardStageEl.classList.contains('is-open')) return;
    cardStageEl.classList.remove('is-open');
    cardStageEl.setAttribute('aria-hidden', 'true');
    if (profileCardEl) profileCardEl.classList.remove('is-stage-open');
    document.querySelectorAll('[data-card-zoom]').forEach((b) => {
      b.setAttribute('aria-expanded', 'false');
    });
    if (lastCardOpener && typeof lastCardOpener.focus === 'function') {
      lastCardOpener.focus();
      lastCardOpener = null;
    }
  };

  document.querySelectorAll('[data-card-zoom]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const mode = trigger.getAttribute('data-card-zoom');
      const isAlreadySame =
        cardStageEl &&
        cardStageEl.classList.contains('is-open') &&
        cardStageEl.getAttribute('data-mode') === mode;
      if (isAlreadySame) {
        closeCardStage();
      } else {
        openCardStage(mode, trigger);
      }
    });
  });

  if (cardStageCloseBtn) cardStageCloseBtn.addEventListener('click', closeCardStage);
  if (cardStageMediaBtn) cardStageMediaBtn.addEventListener('click', closeCardStage);
  if (cardStageBackdrop) cardStageBackdrop.addEventListener('click', closeCardStage);

  document.addEventListener('keydown', (e) => {
    if (!cardStageEl || !cardStageEl.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeCardStage();
    } else if (e.key === 'Tab') {
      const focusables = [cardStageCloseBtn, cardStageMediaBtn, !cardStageActions?.hidden ? cardStageCopyBtn : null].filter(Boolean);
      if (!focusables.length) return;
      const idx = focusables.indexOf(document.activeElement);
      e.preventDefault();
      const next = e.shiftKey
        ? focusables[(idx - 1 + focusables.length) % focusables.length]
        : focusables[(idx + 1) % focusables.length];
      next.focus();
    }
  });

  // Accessible Frosted Lightbox Modal Dialog (Education Photos)
  const lightbox = document.getElementById('imageLightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  let lastLightboxOpener = null;

  window.openLightbox = function (src, caption, openerEl) {
    if (!lightbox || !lightboxImg) return;
    lastLightboxOpener = openerEl || document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Ảnh phóng to';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxCloseBtn) {
      requestAnimationFrame(() => lightboxCloseBtn.focus());
    }
  };

  window.closeLightbox = function () {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastLightboxOpener && typeof lastLightboxOpener.focus === 'function') {
      lastLightboxOpener.focus();
      lastLightboxOpener = null;
    }
  };

  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', window.closeLightbox);
  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', window.closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      window.closeLightbox();
    } else if (e.key === 'Tab' && lightboxCloseBtn) {
      // Single focusable control in dialog: trap Tab smoothly on Close button
      e.preventDefault();
      lightboxCloseBtn.focus();
    }
  });

  // Print / Save PDF CV Button
  const printCvBtn = document.getElementById('printCvBtn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => window.print());
  }

  // GPU Scroll Progress Bar, Active Nav State & Back-to-Top Floating Button
  const progressBar = document.getElementById('navScrollProgress');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.nav-menu a');
  let scrollTick = false;

  const updateScrollChrome = () => {
    scrollTick = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
    }

    if (scrollTopBtn) {
      scrollTopBtn.hidden = window.scrollY < 420;
    }

    let current = '';
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 140) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTick) {
        scrollTick = true;
        requestAnimationFrame(updateScrollChrome);
      }
    },
    { passive: true }
  );
  updateScrollChrome();

  // Stop Swarm Auto-Scroll smoothly if the user manually clicks a section anchor link
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', () => {
      const app = window.__swarmRebuild && window.__swarmRebuild.app;
      if (app && !app.complete) {
        window.__swarmRebuild.stop(true);
      }
    });
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      const app = window.__swarmRebuild && window.__swarmRebuild.app;
      if (app && !app.complete) {
        window.__swarmRebuild.stop(true);
      }
      window.scrollTo({ top: 0, left: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }
});
