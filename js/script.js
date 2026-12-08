/* ==========================================================================
   DJ EUDES · PORTFÓLIO · script.js (Vanilla JS)
   --------------------------------------------------------------------------
   Índice
   00. Configuração (edite aqui)
   01. Utilitários
   02. Preloader + animações de entrada
   03. Navegação, menu mobile e progresso de scroll
   04. Scroll reveal (Intersection Observer) + contadores
   05. Hero: parallax, profundidade e onda sonora
   06. Cursor personalizado, botões magnéticos e tilt
   07. Vídeos: prévia no hover + modal
   08. Galeria: lightbox com teclado e swipe
   09. Formulário de booking
   10. Player musical (Web Audio) com visualizador
   11. Rodapé (ano automático + equalizador)
   ========================================================================== */

(() => {
  "use strict";

  /* 00. CONFIGURAÇÃO ------------------------------------------------------ */
  const CONFIG = {
    // Faixa do player. Deixe vazio ("") para usar a prévia sintetizada
    // (groove retrô anos 80 gerado no navegador). Para usar uma música real:
    // audioSrc: "assets/audio/meu-set.mp3"
    audioSrc: "assets/audio/Michael Jackson - Baby Be Mine.mp3",
    audioTitle: "Baby Be Mine · Michael Jackson",

    // Número que recebe os pedidos de orçamento do formulário (somente dígitos, com DDI + DDD)
    whatsapp: "5584991315374",

    // Endpoint opcional do formulário (ex.: Formspree: https://formspree.io/f/xxxx).
    // Se preenchido, o formulário envia para lá em vez de abrir o WhatsApp.
    formEndpoint: "",

    // Tempo mínimo do preloader (ms)
    preloaderMin: 1300,
  };

  /* 01. UTILITÁRIOS ------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isMobile = () => window.innerWidth <= 768;

  /* 02. PRELOADER + ENTRADA ---------------------------------------------- */

  // Divide textos .split em letras para a animação de entrada
  $$(".split").forEach((el) => {
    const text = el.textContent.trim();
    el.textContent = "";
    [...text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "char";
      span.style.setProperty("--i", i);
      span.textContent = ch;
      el.appendChild(span);
    });
  });

  const preloader = $("#preloader");
  const countEl = $("#preloaderCount");
  const barEl = $("#preloaderBar");
  const startTime = performance.now();
  let loadProgress = 0;
  let pageLoaded = false;

  function tickPreloader() {
    const elapsed = performance.now() - startTime;
    const target = pageLoaded ? 100 : Math.min(90, (elapsed / CONFIG.preloaderMin) * 90);
    loadProgress = lerp(loadProgress, target, 0.12);
    const shown = Math.round(loadProgress);
    countEl.textContent = String(shown).padStart(3, "0");
    barEl.style.width = shown + "%";

    if (pageLoaded && shown >= 99 && elapsed >= CONFIG.preloaderMin) {
      countEl.textContent = "100";
      barEl.style.width = "100%";
      setTimeout(finishLoading, 200);
      return;
    }
    requestAnimationFrame(tickPreloader);
  }

  function finishLoading() {
    preloader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");
  }

  window.addEventListener("load", () => { pageLoaded = true; });
  // Garantia: nunca prender o usuário no preloader
  setTimeout(() => { pageLoaded = true; }, 4500);
  if (reduceMotion) { pageLoaded = true; }
  requestAnimationFrame(tickPreloader);

  /* 03. NAVEGAÇÃO --------------------------------------------------------- */
  const nav = $("#nav");
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");
  const progressBar = $("#scrollProgress");
  let lastScrollY = window.scrollY;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    nav.classList.toggle("is-scrolled", y > 40);
    document.body.classList.toggle("past-hero", y > window.innerHeight * 0.6);
    // Esconde ao rolar para baixo, mostra ao rolar para cima
    if (!document.body.classList.contains("menu-open")) {
      nav.classList.toggle("is-hidden", y > lastScrollY && y > window.innerHeight * 0.6);
    }
    lastScrollY = y;
    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function toggleMenu(force) {
    const open = typeof force === "boolean" ? force : !document.body.classList.contains("menu-open");
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    if (open) nav.classList.remove("is-hidden");
  }
  burger.addEventListener("click", () => toggleMenu());
  $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
  window.addEventListener("resize", () => { if (window.innerWidth > 900) toggleMenu(false); });

  // Link ativo conforme a seção visível
  const navLinks = $$(".nav__links a");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* 04. SCROLL REVEAL + CONTADORES --------------------------------------- */

  // Escalonamento automático: irmãos .reveal ganham atraso progressivo
  const groups = new Map();
  $$(".reveal").forEach((el) => {
    const parent = el.parentElement;
    const idx = groups.get(parent) || 0;
    el.style.setProperty("--d", `${Math.min(idx * 0.09, 0.45)}s`);
    groups.set(parent, idx + 1);
  });

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      $$("[data-count]", entry.target).forEach(runCounter);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const end = parseFloat(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    const duration = reduceMotion ? 1 : 1800;
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* 05. HERO: PARALLAX + ONDA -------------------------------------------- */
  const hero = $(".hero");
  const heroPhoto = $("#heroPhoto");
  const depthEls = $$("[data-depth]", hero);
  const wavePath = $("#heroWave");

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let heroVisible = true;

  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe(hero);

  if (finePointer && !reduceMotion) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width - 0.5;
      mouse.ty = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener("mouseleave", () => { mouse.tx = 0; mouse.ty = 0; });
  }

  // Movimento por giroscópio em celulares (quando permitido pelo navegador)
  if (!finePointer && !reduceMotion && "DeviceOrientationEvent" in window) {
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      mouse.tx = clamp(e.gamma / 45, -0.5, 0.5);
      mouse.ty = clamp((e.beta - 45) / 90, -0.5, 0.5);
    }, { passive: true });
  }

  function heroLoop(time) {
    if (heroVisible && !reduceMotion) {
      mouse.x = lerp(mouse.x, mouse.tx, 0.06);
      mouse.y = lerp(mouse.y, mouse.ty, 0.06);
      const sy = window.scrollY;

      depthEls.forEach((el) => {
        const d = parseFloat(el.dataset.depth);
        const mx = mouse.x * d * -60;
        const my = mouse.y * d * -40;
        if (el === heroPhoto) {
          // Foto sobe mais devagar que o scroll (parallax) e ganha leve zoom
          const scale = 1 + Math.min(sy / 4000, 0.08);
          el.style.transform = `translate3d(calc(-50% + ${mx}px), ${my + sy * 0.18}px, 0) scale(${scale})`;
        } else {
          el.style.transform = `translate3d(${mx}px, ${my + sy * -0.12 * (1 + d)}px, 0)`;
        }
      });

      drawWave(time);
    }
    requestAnimationFrame(heroLoop);
  }

  // Onda sonora: soma de senos que reage ao mouse e ao player
  let audioLevel = 0;
  function drawWave(t) {
    const w = 1440, h = 120, mid = h / 2;
    const amp = 10 + Math.abs(mouse.x) * 30 + audioLevel * 40;
    let d = `M0 ${mid}`;
    for (let x = 0; x <= w; x += 16) {
      const env = Math.sin((x / w) * Math.PI);
      const y = mid +
        Math.sin(x * 0.012 + t * 0.002) * amp * env +
        Math.sin(x * 0.031 - t * 0.0035) * amp * 0.45 * env +
        Math.sin(x * 0.07 + t * 0.006) * amp * 0.15 * env;
      d += ` L${x} ${y.toFixed(1)}`;
    }
    wavePath.setAttribute("d", d);
  }
  requestAnimationFrame(heroLoop);


  /* 06. CURSOR, MAGNÉTICOS E TILT ---------------------------------------- */
  if (finePointer && !reduceMotion) {
    document.body.classList.add("has-cursor");
    const cursor = $(".cursor");
    const dot = $(".cursor__dot");
    const ring = $(".cursor__ring");
    const label = $(".cursor__label");
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { x: pos.x, y: pos.y };

    window.addEventListener("mousemove", (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    });
    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));
    window.addEventListener("mousedown", () => cursor.classList.add("is-down"));
    window.addEventListener("mouseup", () => cursor.classList.remove("is-down"));

    (function ringLoop() {
      ringPos.x = lerp(ringPos.x, pos.x, 0.18);
      ringPos.y = lerp(ringPos.y, pos.y, 0.18);
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      requestAnimationFrame(ringLoop);
    })();

    // Estados do cursor
    document.addEventListener("mouseover", (e) => {
      const labeled = e.target.closest("[data-cursor]");
      const interactive = e.target.closest("a, button, [role='button'], input, select, textarea, .tags li");
      if (labeled) {
        label.textContent = labeled.dataset.cursor;
        cursor.classList.add("has-label");
        cursor.classList.remove("is-hover");
      } else {
        cursor.classList.remove("has-label");
        cursor.classList.toggle("is-hover", !!interactive);
      }
    });

    // Botões magnéticos
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.22}px, ${y * 0.3}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    // Tilt 3D + luz que segue o mouse
    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", px * 100 + "%");
        el.style.setProperty("--my", py * 100 + "%");
        el.style.transform = `perspective(1000px) rotateY(${(px - 0.5) * 6}deg) rotateX(${(0.5 - py) * 6}deg)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  // Rótulos do cursor
  $$(".video-card").forEach((el) => (el.dataset.cursor = "PLAY"));
  $$("[data-lightbox]").forEach((el) => (el.dataset.cursor = "VIEW"));

  /* 07. VÍDEOS ------------------------------------------------------------ */
  const modal = $("#videoModal");
  const stage = $("#modalStage");
  const modalTitle = $("#modalTitle");
  let lastFocus = null;

  // Prévia silenciosa no hover (somente desktop e cards com MP4)
  if (finePointer) {
    $$(".video-card").forEach((card) => {
      const preview = $(".video-card__preview", card);
      if (!preview) return;
      card.addEventListener("mouseenter", () => {
        if (!preview.src) preview.src = preview.dataset.src;
        preview.currentTime = 0;
        const p = preview.play();
        if (p) p.then(() => card.classList.add("is-previewing")).catch(() => {});
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-previewing");
        preview.pause();
      });
    });
  }

  function openVideo(card) {
    const src = (card.dataset.video || "").trim();
    const embed = (card.dataset.embed || "").trim();
    const vertical = card.dataset.orientation === "vertical";
    lastFocus = document.activeElement;

    stage.className = "modal__stage " + (vertical ? "is-vertical" : "is-horizontal");
    stage.innerHTML = "";
    modalTitle.textContent = card.dataset.title || "";

    if (embed) {
      const iframe = document.createElement("iframe");
      iframe.src = embed + (embed.includes("?") ? "&" : "?") + "autoplay=1";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      iframe.title = card.dataset.title || "Vídeo";
      stage.appendChild(iframe);
    } else if (src) {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      const poster = $("img", card);
      if (poster) video.poster = poster.getAttribute("src");
      stage.appendChild(video);
      video.play().catch(() => {});
    } else {
      // Espaço reservado: instrui como adicionar o vídeo
      stage.innerHTML = `
        <div class="modal__placeholder">
          <div class="mini-eq" style="color:var(--violet);height:28px"><i></i><i></i><i></i><i></i><i></i></div>
          <strong>Vídeo em breve</strong>
          <p>Este espaço está pronto para receber um novo vídeo. No HTML, preencha
          <code>data-video="assets/videos/arquivo.mp4"</code> ou
          <code>data-embed="https://www.youtube.com/embed/ID"</code>.</p>
        </div>`;
    }

    if (player.playing) player.toggle(); // pausa a música para o vídeo
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $(".modal__close", modal).focus({ preventScroll: true });
  }

  function closeVideo() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    setTimeout(() => { stage.innerHTML = ""; }, 500);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  $$(".video-card").forEach((card) => {
    card.addEventListener("click", () => openVideo(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openVideo(card); }
    });
  });
  $$("[data-close]", modal).forEach((el) => el.addEventListener("click", closeVideo));

  /* 08. GALERIA / LIGHTBOX ----------------------------------------------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbCaption = $("#lbCaption");
  const lbCounter = $("#lbCounter");
  const lbFigure = $(".lightbox__figure", lightbox);
  // Qualquer foto com o atributo data-lightbox abre ampliada (legenda: data-caption)
  const galleryItems = $$("[data-lightbox]");
  let lbIndex = 0;

  function showImage(i, animate = true) {
    lbIndex = (i + galleryItems.length) % galleryItems.length;
    const img = $("img", galleryItems[lbIndex]);
    const cap = galleryItems[lbIndex].dataset.caption || img.alt;
    const apply = () => {
      lbImg.src = img.getAttribute("src");
      lbImg.alt = img.alt;
      lbCaption.textContent = cap;
      lbCounter.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
      lbFigure.classList.remove("is-switching");
    };
    if (animate) {
      lbFigure.classList.add("is-switching");
      setTimeout(apply, 180);
    } else apply();
  }

  function openLightbox(i) {
    lastFocus = document.activeElement;
    showImage(i, false);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    $(".lightbox__close", lightbox).focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  galleryItems.forEach((item, i) => {
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.addEventListener("click", () => openLightbox(i));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i); }
    });
  });
  $("#lbPrev").addEventListener("click", () => showImage(lbIndex - 1));
  $("#lbNext").addEventListener("click", () => showImage(lbIndex + 1));
  $$("[data-close]", lightbox).forEach((el) => el.addEventListener("click", closeLightbox));

  // Gestos de swipe no celular
  let touchX = null;
  lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showImage(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  // Teclado global
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeVideo(); closeLightbox(); toggleMenu(false); }
    if (lightbox.classList.contains("is-open")) {
      if (e.key === "ArrowRight") showImage(lbIndex + 1);
      if (e.key === "ArrowLeft") showImage(lbIndex - 1);
    }
  });

  /* 09. FORMULÁRIO -------------------------------------------------------- */
  const form = $("#bookingForm");
  const status = $("#formStatus");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    $$("[required]", form).forEach((input) => {
      const ok = input.checkValidity() && input.value.trim() !== "";
      input.closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });

    status.className = "form-status";
    if (!valid) {
      status.textContent = "Preencha os campos destacados.";
      status.classList.add("is-error");
      return;
    }

    const btnText = $(".btn__text", form);
    const original = btnText.textContent;
    const data = new FormData(form);

    // Sem endpoint: monta a mensagem e abre a conversa no WhatsApp do DJ
    if (!CONFIG.formEndpoint) {
      const date = data.get("data") ? data.get("data").split("-").reverse().join("/") : "a definir";
      const lines = [
        "Olá, DJ Eudes! Gostaria de um orçamento.",
        "",
        `*Nome:* ${data.get("nome")}`,
        data.get("telefone") ? `*Contato:* ${data.get("telefone")}` : null,
        `*Evento:* ${data.get("tipo")}`,
        `*Data:* ${date}`,
        data.get("cidade") ? `*Local:* ${data.get("cidade")}` : null,
        "",
        `${data.get("mensagem")}`,
      ].filter((l) => l !== null);
      const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener");
      status.textContent = "";
      status.classList.add("is-ok");
      // Link sempre disponível (caso o navegador bloqueie a nova aba)
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Não abriu? Toque aqui.";
      link.style.textDecoration = "underline";
      status.append("✦ Mensagem pronta! ", link);
      return;
    }

    btnText.textContent = "Enviando...";
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!res.ok) throw new Error("Falha no envio");
      status.textContent = "✦ Solicitação enviada! Retornaremos em breve.";
      status.classList.add("is-ok");
      form.reset();
    } catch (err) {
      status.textContent = "Não foi possível enviar agora. Tente pelo WhatsApp.";
      status.classList.add("is-error");
    } finally {
      btnText.textContent = original;
    }
  });
  $$("input, textarea, select", form).forEach((el) =>
    el.addEventListener("input", () => el.closest(".field").classList.remove("is-invalid"))
  );

  // Botão "Solicitar orçamento": rola até o formulário e foca o primeiro campo
  const quoteBtn = $("#quoteBtn");
  if (quoteBtn) {
    quoteBtn.addEventListener("click", (e) => {
      e.preventDefault();
      form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      setTimeout(() => $("#fName").focus({ preventScroll: true }), 700);
    });
  }

  /* 10. PLAYER MUSICAL ---------------------------------------------------- */
  // Começa desligado. Só cria o áudio após o clique do usuário.
  const playerEl = $("#player");
  const playerBtn = $("#playerBtn");
  const playerTrack = $("#playerTrack");
  const vizCanvas = $("#playerViz");
  const vizCtx = vizCanvas.getContext("2d");

  const player = {
    ctx: null, master: null, analyser: null, audioEl: null,
    playing: false, nextNote: 0, step: 0, timer: null, bpm: 118,

    init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      const comp = this.ctx.createDynamicsCompressor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.master.connect(comp).connect(this.analyser).connect(this.ctx.destination);

      if (CONFIG.audioSrc) {
        this.audioEl = new Audio(CONFIG.audioSrc);
        this.audioEl.loop = true;
        this.audioEl.crossOrigin = "anonymous";
        this.ctx.createMediaElementSource(this.audioEl).connect(this.master);
      } else {
        // Buffer de ruído para hi-hat e clap
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
    },

    toggle() {
      if (!this.ctx) this.init();
      this.playing ? this.stop() : this.start();
    },

    start() {
      this.ctx.resume();
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(0.55, now, 0.4);
      if (this.audioEl) {
        this.audioEl.play().catch(() => {});
      } else {
        this.nextNote = now + 0.05;
        this.timer = setInterval(() => this.schedule(), 25);
      }
      this.playing = true;
      playerEl.classList.add("is-playing");
      playerBtn.setAttribute("aria-pressed", "true");
      playerBtn.setAttribute("aria-label", "Pausar prévia");
      playerTrack.textContent = CONFIG.audioTitle;
      drawViz();
    },

    stop() {
      const now = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(0, now, 0.15);
      setTimeout(() => {
        if (this.playing) return;
        clearInterval(this.timer);
        if (this.audioEl) this.audioEl.pause();
        this.ctx.suspend();
      }, 600);
      this.playing = false;
      playerEl.classList.remove("is-playing");
      playerBtn.setAttribute("aria-pressed", "false");
      playerBtn.setAttribute("aria-label", "Tocar prévia");
      playerTrack.textContent = "Preview · Paused";
    },

    // Sequenciador simples em semicolcheias
    schedule() {
      const sixteenth = 60 / this.bpm / 4;
      while (this.nextNote < this.ctx.currentTime + 0.12) {
        this.playStep(this.step, this.nextNote);
        this.nextNote += sixteenth;
        this.step = (this.step + 1) % 64;
      }
    },

    // Groove synth-pop anos 80: bateria eletrônica, baixo em oitavas e arpejo
    playStep(s, t) {
      const beat = s % 16;
      const bar = Math.floor(s / 16);
      if (beat === 0 || beat === 8 || beat === 10) this.kick(t);
      if (beat === 4 || beat === 12) this.clap(t);
      if (beat % 2 === 0) this.hat(t, beat % 4 === 2 ? 0.12 : 0.06);
      // Progressão Am - F - C - G (clássica dos anos 80)
      const root = [55, 43.65, 65.41, 49][bar];
      const third = bar === 0 ? 1.2 : 1.26; // menor em Am, maior nos outros
      if (beat % 2 === 0) this.bass(t, root * (beat % 4 === 2 ? 2 : 1));
      const arp = [1, third, 1.5, 2][(beat / 2) % 4 | 0];
      if (beat % 2 === 0) this.lead(t, root * 8 * arp);
      if (beat === 0) this.pad(t, root * 4, third);
    },

    lead(t, freq) {
      const o = this.ctx.createOscillator();
      o.type = "square";
      o.frequency.value = freq;
      const f = this.ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 2600;
      const g = this.ctx.createGain();
      this.env(g, t, 0.045, 0.004, 0.16);
      o.connect(f).connect(g).connect(this.master);
      o.start(t); o.stop(t + 0.2);
    },

    env(node, t, peak, attack, decay) {
      node.gain.setValueAtTime(0.0001, t);
      node.gain.exponentialRampToValueAtTime(peak, t + attack);
      node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    },

    kick(t) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      this.env(g, t, 1, 0.002, 0.38);
      o.connect(g).connect(this.master);
      o.start(t); o.stop(t + 0.45);
    },

    hat(t, vol) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noise;
      const f = this.ctx.createBiquadFilter();
      f.type = "highpass"; f.frequency.value = 8000;
      const g = this.ctx.createGain();
      this.env(g, t, vol, 0.001, 0.05);
      src.connect(f).connect(g).connect(this.master);
      src.start(t, Math.random() * 0.5); src.stop(t + 0.08);
    },

    clap(t) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noise;
      const f = this.ctx.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.7;
      const g = this.ctx.createGain();
      this.env(g, t, 0.45, 0.003, 0.28); // caixa "gated" dos anos 80
      src.connect(f).connect(g).connect(this.master);
      src.start(t, Math.random() * 0.5); src.stop(t + 0.25);
    },

    bass(t, freq) {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      const f = this.ctx.createBiquadFilter();
      f.type = "lowpass"; f.Q.value = 4;
      f.frequency.setValueAtTime(1200, t);
      f.frequency.exponentialRampToValueAtTime(260, t + 0.14);
      const g = this.ctx.createGain();
      this.env(g, t, 0.22, 0.005, 0.12);
      o.connect(f).connect(g).connect(this.master);
      o.start(t); o.stop(t + 0.2);
    },

    pad(t, freq, third = 1.2) {
      const len = (60 / this.bpm) * 4;
      [1, third, 1.5].forEach((ratio, i) => {
        const o = this.ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = freq * ratio;
        o.detune.value = (i - 1) * 7;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.035, t + len * 0.3);
        g.gain.linearRampToValueAtTime(0.0001, t + len);
        o.connect(g).connect(this.master);
        o.start(t); o.stop(t + len + 0.05);
      });
    },
  };

  playerBtn.addEventListener("click", () => player.toggle());

  // Visualizador de barras do player (também alimenta a onda do hero)
  const vizData = new Uint8Array(32);
  function drawViz() {
    const w = vizCanvas.width, h = vizCanvas.height;
    vizCtx.clearRect(0, 0, w, h);
    const bars = 16, gap = 2, bw = (w - gap * (bars - 1)) / bars;
    const grad = vizCtx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#9b5cff");
    grad.addColorStop(1, "#2de2ff");
    vizCtx.fillStyle = grad;

    let sum = 0;
    if (player.analyser && player.playing) player.analyser.getByteFrequencyData(vizData);
    for (let i = 0; i < bars; i++) {
      const v = player.playing ? vizData[i] / 255 : 0.08;
      sum += v;
      const bh = Math.max(2, v * h);
      vizCtx.fillRect(i * (bw + gap), h - bh, bw, bh);
    }
    audioLevel = player.playing ? lerp(audioLevel, sum / bars, 0.3) : lerp(audioLevel, 0, 0.1);
    if (player.playing || audioLevel > 0.01) requestAnimationFrame(drawViz);
  }
  drawViz();

  /* 11. RODAPÉ ------------------------------------------------------------ */
  $("#year").textContent = new Date().getFullYear();

  const footerEq = $("#footerEq");
  const barsCount = isMobile() ? 36 : 72;
  for (let i = 0; i < barsCount; i++) {
    const bar = document.createElement("i");
    bar.style.animationDelay = `${-Math.random() * 1.2}s`;
    bar.style.animationDuration = `${0.8 + Math.random() * 0.9}s`;
    bar.style.opacity = (0.3 + Math.sin((i / barsCount) * Math.PI) * 0.7).toFixed(2);
    footerEq.appendChild(bar);
  }
})();
