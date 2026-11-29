/**
 * Lí Lịch Trực Tuyến - Âu Phước Tiến (71K32CNTT03)
 * UI/UX Pro Max Edition • Pink Ceramic & Obsidian Studio Glassmorphism
 * Copy Toast • Accessible Lightbox Dialog • Interactive Stack Hub • YouTube Music Controller
 */

// ------------------------------------------------------------------
// 1. YouTube Background Music Controller (Vì Anh Quá Đẹp Trai)
// ------------------------------------------------------------------
(() => {
  const YT_PRIMARY_ID = 'cnMX-Z3UkZ4';
  const YT_FALLBACK_IDS = ['1u_HAAnBJiA', '5T54dha6I7A'];
  let fallbackIdx = -1;
  let currentVideoId = YT_PRIMARY_ID;
  let player = null;
  let ready = false;
  let isPlaying = false;
  let isMuted = false;
  let autoMutedForPolicy = false;
  let userPaused = false;
  let pausedByLeave = false;
  let savedPosSec = 0;
  let pendingResumeSeekSec = null;
  let apiReadyFired = false;

  const ui = () => ({
    navBtn: document.getElementById('musicNavBtn'),
    playBtn: document.getElementById('musicPlayPauseBtn'),
    muteBtn: document.getElementById('musicMuteBtn'),
    unmuteHint: document.getElementById('musicUnmuteHint'),
    trackTitle: document.getElementById('musicTrackTitle'),
    eq: document.getElementById('musicEq'),
    dock: document.getElementById('musicDock'),
    dockToggle: document.getElementById('musicDockToggle'),
    menuMusicBtn: document.getElementById('menuMusicBtn'),
  });

  function syncUI() {
    const { navBtn, playBtn, muteBtn, unmuteHint, eq, menuMusicBtn } = ui();
    const soundActive = isPlaying && !isMuted && !autoMutedForPolicy;

    if (navBtn) {
      navBtn.classList.toggle('playing', isPlaying);
      const span = navBtn.querySelector('span');
      if (span) {
        span.textContent = autoMutedForPolicy
          ? 'Bật tiếng'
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
      const muted = isMuted || autoMutedForPolicy;
      if (mic) mic.className = muted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
      muteBtn.classList.toggle('is-alert', autoMutedForPolicy);
      muteBtn.title = muted ? 'Bật âm thanh' : 'Tắt âm thanh';
      muteBtn.setAttribute('aria-label', muted ? 'Bật âm thanh nhạc nền' : 'Tắt âm thanh nhạc nền');
      muteBtn.setAttribute('aria-pressed', String(muted));
    }
    if (unmuteHint) {
      unmuteHint.hidden = !(autoMutedForPolicy && !userPaused);
    }
    if (eq) eq.classList.toggle('playing', isPlaying);
    if (menuMusicBtn) {
      menuMusicBtn.innerHTML = soundActive
        ? '<i class="fa-solid fa-pause" aria-hidden="true"></i> Tạm dừng Nhạc nền'
        : '<i class="fa-solid fa-music" aria-hidden="true"></i> Phát Nhạc nền';
    }
  }

  function unmuteAndPlay() {
    if (!player || !ready) return;
    autoMutedForPolicy = false;
    userPaused = false;
    pausedByLeave = false;
    isMuted = false;
    try {
      player.unMute();
      player.setVolume(82);
      if (typeof player.getPlayerState === 'function' && player.getPlayerState() !== 1) {
        player.playVideo();
      }
    } catch (_) {}
    syncUI();
  }

  function togglePlayback() {
    if (!player || !ready) return;
    if (autoMutedForPolicy || isMuted) {
      unmuteAndPlay();
      return;
    }
    if (isPlaying) {
      userPaused = true;
      pausedByLeave = false;
      try {
        savedPosSec = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
        player.pauseVideo();
      } catch (_) {}
    } else {
      userPaused = false;
      pausedByLeave = false;
      try {
        player.unMute();
        player.setVolume(82);
        player.playVideo();
      } catch (_) {}
    }
    syncUI();
  }

  function toggleMute() {
    if (!player || !ready) return;
    if (isMuted || autoMutedForPolicy) {
      unmuteAndPlay();
    } else {
      isMuted = true;
      try {
        player.mute();
      } catch (_) {}
      syncUI();
    }
  }

  function initYouTubePlayer() {
    const target = document.getElementById('youtube-player');
    if (!target || player || typeof window.YT === 'undefined' || !window.YT.Player) return;

    const playerVars = {
      autoplay: 1,
      mute: 1,
      playsinline: 1,
      rel: 0,
      modestbranding: 1,
      controls: 1,
      enablejsapi: 1,
    };
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      playerVars.origin = window.location.origin;
    }

    player = new window.YT.Player('youtube-player', {
      width: '100%',
      height: '100%',
      videoId: currentVideoId,
      playerVars,
      events: {
        onReady: (event) => {
          ready = true;
          window.__ytMusicPlayer = event.target;

          if (!document.hidden && !userPaused) {
            try {
              event.target.playVideo();
              event.target.unMute();
              event.target.setVolume(82);
            } catch (_) {}

            setTimeout(() => {
              if (!ready || !player || userPaused || document.hidden) return;
              let st = -1;
              let curMuted = true;
              try {
                st = player.getPlayerState();
                curMuted = player.isMuted();
              } catch (_) {}

              if (st !== 1 && st !== 3) {
                autoMutedForPolicy = true;
                isMuted = true;
                try {
                  player.mute();
                  player.playVideo();
                } catch (_) {}
                syncUI();
              } else {
                isPlaying = true;
                isMuted = curMuted;
                autoMutedForPolicy = curMuted;
                syncUI();
              }
            }, 650);
          }
        },
        onError: (event) => {
          // Error 101 / 150: copyright owner disabled embed -> switch seamlessly to Acoustic cover
          if (fallbackIdx + 1 < YT_FALLBACK_IDS.length) {
            fallbackIdx += 1;
            currentVideoId = YT_FALLBACK_IDS[fallbackIdx];
            const { trackTitle } = ui();
            if (trackTitle) {
              trackTitle.textContent = fallbackIdx === 0 ? 'Vì Anh Quá Đẹp Trai (Acoustic)' : 'Vì Anh Quá Đẹp Trai (Inst.)';
            }
            try {
              event.target.loadVideoById(currentVideoId);
              if (!document.hidden && !userPaused) {
                event.target.playVideo();
              }
            } catch (_) {}
          }
        },
        onStateChange: (event) => {
          const YTState = window.YT && window.YT.PlayerState ? window.YT.PlayerState : { ENDED: 0, PLAYING: 1, PAUSED: 2 };
          if (event.data === YTState.PLAYING) {
            isPlaying = true;
            isMuted = typeof event.target.isMuted === 'function' ? event.target.isMuted() : false;
            if (!isMuted) autoMutedForPolicy = false;

            if (pendingResumeSeekSec != null) {
              const targetSec = pendingResumeSeekSec;
              pendingResumeSeekSec = null;
              try {
                const cur = event.target.getCurrentTime();
                if (targetSec > 1 && Math.abs(cur - targetSec) > 1.8) {
                  event.target.seekTo(targetSec, true);
                }
              } catch (_) {}
            }
          } else if (event.data === YTState.PAUSED) {
            isPlaying = false;
          } else if (event.data === YTState.ENDED) {
            savedPosSec = 0;
            pendingResumeSeekSec = null;
            if (!userPaused && !document.hidden) {
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } catch (_) {}
            }
          }
          syncUI();
        },
      },
    });
  }

  window.onYouTubeIframeAPIReady = () => {
    apiReadyFired = true;
    if (document.readyState !== 'loading') {
      initYouTubePlayer();
    }
  };

  const unlockAudioOnFirstGesture = () => {
    if (!ready || !player || userPaused || document.hidden) return;
    if (autoMutedForPolicy || !isPlaying) {
      unmuteAndPlay();
    }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, unlockAudioOnFirstGesture, { capture: true, passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (!player || !ready) return;
    if (document.hidden) {
      if (isPlaying && !userPaused) {
        pausedByLeave = true;
        try {
          savedPosSec = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
          player.pauseVideo();
        } catch (_) {}
      }
    } else {
      if (pausedByLeave && !userPaused) {
        pausedByLeave = false;
        pendingResumeSeekSec = savedPosSec;
        try {
          if (savedPosSec > 0.5) player.seekTo(savedPosSec, true);
          player.playVideo();
        } catch (_) {}
      }
    }
  });

  window.addEventListener('pagehide', () => {
    if (player && ready && isPlaying) {
      pausedByLeave = true;
      try {
        savedPosSec = typeof player.getCurrentTime === 'function' ? player.getCurrentTime() : 0;
        player.pauseVideo();
      } catch (_) {}
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    if ((apiReadyFired || (window.YT && window.YT.Player)) && !player) initYouTubePlayer();

    const { navBtn, playBtn, muteBtn, unmuteHint, dock, dockToggle, menuMusicBtn } = ui();
    if (navBtn) navBtn.addEventListener('click', togglePlayback);
    if (playBtn) playBtn.addEventListener('click', togglePlayback);
    if (muteBtn) muteBtn.addEventListener('click', toggleMute);
    if (unmuteHint) unmuteHint.addEventListener('click', unmuteAndPlay);
    if (menuMusicBtn) menuMusicBtn.addEventListener('click', togglePlayback);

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

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, left: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }
});
