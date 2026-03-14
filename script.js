const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
const revealElements = document.querySelectorAll(".reveal");
const electricCursor = document.querySelector(".cursor-electric");
const electricCanvas = document.querySelector(".cursor-electric-canvas");
const electricRing = document.querySelector(".cursor-electric-ring");
const electricCore = document.querySelector(".cursor-electric-core");
const heroGalleryItems = [...document.querySelectorAll("[data-hero-gallery-item]")];
const heroGalleryModal = document.querySelector("[data-hero-gallery]");
const heroGalleryImage = document.querySelector("[data-hero-gallery-image]");
const heroGalleryTitle = document.querySelector("[data-hero-gallery-title]");
const heroGalleryCaption = document.querySelector("[data-hero-gallery-caption]");
const heroGalleryCloseButtons = [...document.querySelectorAll("[data-hero-gallery-close]")];
const quoteForm = document.querySelector("[data-quote-form]");
const quoteFormStatus = document.querySelector("[data-quote-form-status]");

const syncHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 18);
};

const closeMenu = () => {
  if (!navToggle || !siteNav) return;
  navToggle.setAttribute("aria-expanded", "false");
  siteNav.classList.remove("is-open");
};

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    siteNav.classList.toggle("is-open", !isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    if (!isOpen) return;
    if (siteNav.contains(event.target) || navToggle.contains(event.target)) return;
    closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) {
      closeMenu();
    }
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const initElectricCursor = () => {
  if (!electricCursor || !electricCanvas || !electricRing || !electricCore) return;

  const ctx = electricCanvas.getContext("2d");
  const finePointerQuery = window.matchMedia("(pointer: fine)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!ctx) return;

  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    targetX: window.innerWidth / 2,
    targetY: window.innerHeight / 2,
    energy: 0,
  };

  const orbiters = [
    { phase: 0.2, radius: 18, speed: 1.2 },
    { phase: 2.3, radius: 24, speed: 0.92 },
    { phase: 4.5, radius: 16, speed: 1.48 },
  ];

  const state = {
    enabled: false,
    active: false,
    pressed: false,
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
  };

  const canUseElectricCursor = () =>
    finePointerQuery.matches && !reducedMotionQuery.matches && window.innerWidth >= 960;

  const placeCursorPart = (element, x, y, scale) => {
    element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
  };

  const resizeCanvas = () => {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    electricCanvas.width = state.width * state.dpr;
    electricCanvas.height = state.height * state.dpr;
    electricCanvas.style.width = `${state.width}px`;
    electricCanvas.style.height = `${state.height}px`;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  };

  const syncCapability = () => {
    state.enabled = canUseElectricCursor();

    if (!state.enabled) {
      state.active = false;
      state.pressed = false;
      document.body.classList.remove("has-electric-cursor");
      electricCursor.classList.remove("is-ready");
      ctx.clearRect(0, 0, state.width, state.height);
    } else {
      electricCursor.classList.add("is-ready");
    }

    resizeCanvas();
  };

  const drawGlow = (x, y, radius, intensity) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(231, 248, 255, ${0.24 * intensity})`);
    gradient.addColorStop(0.35, `rgba(99, 198, 255, ${0.18 * intensity})`);
    gradient.addColorStop(0.72, `rgba(246, 201, 69, ${0.08 * intensity})`);
    gradient.addColorStop(1, "rgba(99, 198, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const strokeBolt = (points, width, alpha) => {
    if (points.length < 2) return;

    const lastPoint = points[points.length - 1];
    const gradient = ctx.createLinearGradient(points[0].x, points[0].y, lastPoint.x, lastPoint.y);
    gradient.addColorStop(0, `rgba(99, 198, 255, ${0.35 * alpha})`);
    gradient.addColorStop(0.45, `rgba(243, 248, 255, ${0.92 * alpha})`);
    gradient.addColorStop(1, `rgba(246, 201, 69, ${0.4 * alpha})`);

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    points.slice(1).forEach((point) => {
      ctx.lineTo(point.x, point.y);
    });

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = gradient;
    ctx.lineWidth = width;
    ctx.shadowBlur = 18;
    ctx.shadowColor = `rgba(99, 198, 255, ${0.42 * alpha})`;
    ctx.stroke();

    ctx.lineWidth = Math.max(1, width * 0.38);
    ctx.shadowBlur = 8;
    ctx.shadowColor = `rgba(243, 248, 255, ${0.5 * alpha})`;
    ctx.strokeStyle = `rgba(243, 248, 255, ${0.92 * alpha})`;
    ctx.stroke();
  };

  const buildBoltPoints = (from, to, jitter) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    const segments = Math.max(5, Math.ceil(distance / 10));
    const normalX = distance ? -dy / distance : 0;
    const normalY = distance ? dx / distance : 0;
    const points = [{ x: from.x, y: from.y }];

    for (let index = 1; index < segments; index += 1) {
      const progress = index / segments;
      const taper = 1 - Math.abs(progress - 0.5) * 1.7;
      const offset = (Math.random() - 0.5) * jitter * taper;

      points.push({
        x: from.x + dx * progress + normalX * offset,
        y: from.y + dy * progress + normalY * offset,
      });
    }

    points.push({ x: to.x, y: to.y });
    return points;
  };

  const drawBolt = (from, to, options) => {
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    if (distance < 6) return;

    const points = buildBoltPoints(from, to, options.jitter);
    strokeBolt(points, options.width, options.alpha);

    if (distance > 24 && Math.random() > 0.55) {
      const midpoint = points[Math.floor(points.length * 0.58)];
      const branchAngle = Math.atan2(to.y - from.y, to.x - from.x) + (Math.random() - 0.5) * 1.7;
      const branchLength = distance * (0.16 + Math.random() * 0.16);

      drawBolt(
        midpoint,
        {
          x: midpoint.x + Math.cos(branchAngle) * branchLength,
          y: midpoint.y + Math.sin(branchAngle) * branchLength,
        },
        {
          jitter: options.jitter * 0.62,
          width: Math.max(0.8, options.width * 0.52),
          alpha: options.alpha * 0.75,
        }
      );
    }
  };

  const drawSpark = (x, y, radius, alpha) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(231, 248, 255, ${alpha})`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = `rgba(99, 198, 255, ${alpha})`;
    ctx.fill();
  };

  const render = (time) => {
    requestAnimationFrame(render);

    if (!state.enabled) return;

    pointer.x += (pointer.targetX - pointer.x) * 0.24;
    pointer.y += (pointer.targetY - pointer.y) * 0.24;

    const deltaX = pointer.targetX - pointer.x;
    const deltaY = pointer.targetY - pointer.y;
    const speed = Math.hypot(deltaX, deltaY);

    pointer.energy += ((state.active ? 1 : 0) - pointer.energy) * 0.12;
    const intensity = Math.min(
      1.25,
      pointer.energy * (0.62 + Math.min(speed / 26, 0.75) + (state.pressed ? 0.28 : 0))
    );

    ctx.clearRect(0, 0, state.width, state.height);

    electricCore.style.opacity = `${Math.min(1, 0.14 + intensity * 1.25)}`;
    electricRing.style.opacity = `${Math.max(0, intensity * 0.8)}`;
    placeCursorPart(electricCore, pointer.x, pointer.y, 1 + intensity * 0.15);
    placeCursorPart(electricRing, pointer.x, pointer.y, 0.94 + intensity * 0.22);

    if (pointer.energy < 0.03) return;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    drawGlow(pointer.x, pointer.y, 28 + intensity * 22, intensity);

    const travelAngle = Math.atan2(deltaY || 0.001, deltaX || 0.001);
    const tailDistance = 18 + Math.min(speed, 22) * 0.9;
    const tailPoint = {
      x: pointer.x - Math.cos(travelAngle) * tailDistance,
      y: pointer.y - Math.sin(travelAngle) * tailDistance,
    };

    drawBolt(pointer, tailPoint, {
      jitter: 8 + intensity * 8,
      width: 1.4 + intensity * 1.5,
      alpha: 0.7,
    });

    orbiters.forEach((orbiter, index) => {
      const angle = time * 0.0016 * orbiter.speed + orbiter.phase;
      const radius = orbiter.radius + Math.sin(time * 0.0023 + orbiter.phase) * 4 + intensity * 10;
      const orbX = pointer.x + Math.cos(angle) * radius;
      const orbY = pointer.y + Math.sin(angle) * radius;

      drawBolt(pointer, { x: orbX, y: orbY }, {
        jitter: 6 + intensity * 7 + index,
        width: 1 + intensity,
        alpha: 0.82,
      });

      drawSpark(orbX, orbY, 1.8 + intensity * 1.2, 0.42 + intensity * 0.38);
    });

    ctx.restore();
  };

  document.addEventListener(
    "pointermove",
    (event) => {
      if (!state.enabled || event.pointerType === "touch") return;

      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;

      if (!state.active) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }

      state.active = true;
      document.body.classList.add("has-electric-cursor");
    },
    { passive: true }
  );

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!state.enabled || event.pointerType === "touch") return;
      state.pressed = true;
      state.active = true;
      document.body.classList.add("has-electric-cursor");
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
    },
    { passive: true }
  );

  window.addEventListener("pointerup", () => {
    state.pressed = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      state.active = false;
      state.pressed = false;
      document.body.classList.remove("has-electric-cursor");
    }
  });

  window.addEventListener("blur", () => {
    state.active = false;
    state.pressed = false;
    document.body.classList.remove("has-electric-cursor");
  });

  window.addEventListener("mouseout", (event) => {
    if (!event.relatedTarget) {
      state.active = false;
      state.pressed = false;
      document.body.classList.remove("has-electric-cursor");
    }
  });

  window.addEventListener(
    "resize",
    () => {
      syncCapability();
    },
    { passive: true }
  );

  finePointerQuery.addEventListener?.("change", syncCapability);
  reducedMotionQuery.addEventListener?.("change", syncCapability);

  syncCapability();
  requestAnimationFrame(render);
};

const initHeroGallery = () => {
  if (
    !heroGalleryItems.length ||
    !heroGalleryModal ||
    !heroGalleryImage ||
    !heroGalleryTitle ||
    !heroGalleryCaption
  ) {
    return;
  }

  let lastTrigger = null;
  const defaultFallbackImage = "assets/media/project-switchboard.jpg";

  const closeHeroGallery = () => {
    if (heroGalleryModal.hidden) return;

    heroGalleryModal.hidden = true;
    document.body.classList.remove("has-modal-open");

    if (lastTrigger) {
      lastTrigger.focus({ preventScroll: true });
    }
  };

  const openHeroGallery = (trigger) => {
    const image = trigger.dataset.image || "";
    const fallbackImage = trigger.dataset.fallbackImage || defaultFallbackImage;
    const title = trigger.dataset.title || "Aperçu chantier";
    const caption = trigger.dataset.caption || "";

    heroGalleryImage.onerror = null;
    heroGalleryImage.removeAttribute("src");
    heroGalleryImage.src = image || fallbackImage;
    heroGalleryImage.onerror = () => {
      if (heroGalleryImage.getAttribute("src") === fallbackImage) {
        heroGalleryImage.onerror = null;
        return;
      }

      heroGalleryImage.onerror = null;
      heroGalleryImage.src = fallbackImage;
    };
    heroGalleryImage.alt = title;
    heroGalleryTitle.textContent = title;
    heroGalleryCaption.textContent = caption;

    lastTrigger = trigger;
    heroGalleryModal.hidden = false;
    document.body.classList.add("has-modal-open");
    heroGalleryModal.querySelector(".hero-gallery-close")?.focus({ preventScroll: true });
  };

  heroGalleryItems.forEach((item) => {
    const preloadImage = new Image();
    preloadImage.src = item.dataset.image || item.dataset.fallbackImage || defaultFallbackImage;

    item.addEventListener("click", () => {
      openHeroGallery(item);
    });
  });

  heroGalleryCloseButtons.forEach((button) => {
    button.addEventListener("click", closeHeroGallery);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeHeroGallery();
    }
  });
};

const initQuoteForm = () => {
  if (!quoteForm || !quoteFormStatus) return;

  const setStatus = (message, type) => {
    quoteFormStatus.textContent = message;
    quoteFormStatus.classList.remove("is-success", "is-error");

    if (type) {
      quoteFormStatus.classList.add(type === "success" ? "is-success" : "is-error");
    }
  };

  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    setStatus("", null);

    if (!quoteForm.reportValidity()) {
      setStatus("Merci de compléter les champs obligatoires avant l'envoi.", "error");
      return;
    }

    const formData = new FormData(quoteForm);
    const nom = (formData.get("nom") || "").toString().trim();
    const telephone = (formData.get("telephone") || "").toString().trim();
    const email = (formData.get("email") || "").toString().trim();
    const secteur = (formData.get("secteur") || "").toString().trim();
    const besoin = (formData.get("besoin") || "").toString().trim();
    const delai = (formData.get("delai") || "").toString().trim();
    const message = (formData.get("message") || "").toString().trim();
    const rappel = formData.get("rappel") ? "Oui" : "Non";

    const subject = `Demande de devis - ${besoin || "Projet électrique"}`;
    const bodyLines = [
      "Bonjour,",
      "",
      "Je souhaite faire une demande de devis.",
      "",
      `Nom : ${nom}`,
      `Téléphone : ${telephone}`,
      email ? `Email : ${email}` : null,
      secteur ? `Ville / secteur : ${secteur}` : null,
      `Type de besoin : ${besoin || "Non précisé"}`,
      delai ? `Délai souhaité : ${delai}` : "Délai souhaité : Non précisé",
      `Rappel demandé : ${rappel}`,
      "",
      "Détails du projet :",
      message,
      "",
      "Merci.",
    ].filter(Boolean);

    const mailtoUrl = `mailto:contact@tonentreprise.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      bodyLines.join("\n")
    )}`;

    setStatus("Votre demande est prête dans votre messagerie.", "success");
    window.location.href = mailtoUrl;
  });
};

const initHeroArcPanel = () => {
  const heroArcDiagram = document.querySelector(".hero-diagram-arc");
  const stage = heroArcDiagram?.querySelector(".arc-stage");
  const canvas = heroArcDiagram?.querySelector(".hero-arc-canvas");
  const probe = heroArcDiagram?.querySelector(".arc-probe");
  const coreElement = heroArcDiagram?.querySelector(".arc-core");
  const nodeElements = heroArcDiagram ? [...heroArcDiagram.querySelectorAll(".arc-node:not([hidden])")] : [];

  if (!heroArcDiagram || !stage || !canvas || !probe || !coreElement || nodeElements.length === 0) return;

  const ctx = canvas.getContext("2d");
  const finePointerQuery = window.matchMedia("(pointer: fine)");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!ctx) return;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const nodes = nodeElements.map((element, index) => ({
    x: parseFloat(element.style.getPropertyValue("--node-x")) / 100,
    y: parseFloat(element.style.getPropertyValue("--node-y")) / 100,
    phase: 0.5 + index * 1.17,
  }));
  const initialFocusIndex = nodes.length > 1 ? 1 : 0;

  const state = {
    enabled: false,
    hovered: false,
    paused: false,
    width: 0,
    height: 0,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    pointer: {
      x: 0.58,
      y: 0.44,
      targetX: 0.58,
      targetY: 0.44,
    },
    highlight: {
      x: nodes[initialFocusIndex].x,
      y: nodes[initialFocusIndex].y,
      targetX: nodes[initialFocusIndex].x,
      targetY: nodes[initialFocusIndex].y,
    },
    focusIndex: initialFocusIndex,
    tiltX: 0,
    tiltY: 0,
  };

  const core = { x: 0.5, y: 0.53 };

  const canUseInteractiveArc = () =>
    finePointerQuery.matches && !reducedMotionQuery.matches && window.innerWidth >= 820;

  const resizeCanvas = () => {
    state.width = stage.clientWidth;
    state.height = stage.clientHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.round(state.width * state.dpr));
    canvas.height = Math.max(1, Math.round(state.height * state.dpr));
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  };

  const syncCapability = () => {
    state.enabled = canUseInteractiveArc();
    heroArcDiagram.classList.toggle("is-interactive", state.enabled);

    if (!state.enabled) {
      state.hovered = false;
      heroArcDiagram.classList.remove("is-hovered");
      state.pointer.targetX = 0.58;
      state.pointer.targetY = 0.44;
      state.highlight.targetX = nodes[state.focusIndex].x;
      state.highlight.targetY = nodes[state.focusIndex].y;
    }

    resizeCanvas();
  };

  const setProbePosition = () => {
    probe.style.left = `${(state.highlight.x * 100).toFixed(2)}%`;
    probe.style.top = `${(state.highlight.y * 100).toFixed(2)}%`;
  };

  const projectElementCenter = (element, fallbackPoint) => {
    if (!element) return fallbackPoint;

    const canvasBounds = canvas.getBoundingClientRect();
    const elementBounds = element.getBoundingClientRect();

    if (!canvasBounds.width || !canvasBounds.height || !elementBounds.width || !elementBounds.height) {
      return fallbackPoint;
    }

    return {
      x:
        clamp(
          ((elementBounds.left + elementBounds.width / 2) - canvasBounds.left) / canvasBounds.width,
          0,
          1
        ) * state.width,
      y:
        clamp(
          ((elementBounds.top + elementBounds.height / 2) - canvasBounds.top) / canvasBounds.height,
          0,
          1
        ) * state.height,
    };
  };

  const drawGlow = (x, y, radius, intensity) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(236, 248, 255, ${0.24 * intensity})`);
    gradient.addColorStop(0.34, `rgba(99, 198, 255, ${0.18 * intensity})`);
    gradient.addColorStop(0.7, `rgba(246, 201, 69, ${0.08 * intensity})`);
    gradient.addColorStop(1, "rgba(99, 198, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const buildBoltPoints = (from, to, jitter, time, seed) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy);
    const segments = Math.max(6, Math.ceil(distance / 12));
    const normalX = distance ? -dy / distance : 0;
    const normalY = distance ? dx / distance : 0;
    const tangentX = distance ? dx / distance : 0;
    const tangentY = distance ? dy / distance : 0;
    const baseSeed = seed * 9.173;
    const points = [{ x: from.x, y: from.y }];

    for (let index = 1; index < segments; index += 1) {
      const progress = index / segments;
      const taper = 1 - Math.abs(progress - 0.5) * 1.5;
      const wavePrimary = Math.sin(baseSeed + progress * 14.4 + time * 0.0092);
      const waveSecondary = Math.sin(baseSeed * 0.7 + progress * 28.6 - time * 0.0074);
      const waveTertiary = Math.cos(baseSeed * 1.21 + progress * 43.2 + time * 0.0043);
      const offset =
        (wavePrimary * 0.56 + waveSecondary * 0.29 + waveTertiary * 0.15) * jitter * taper;
      const drift = Math.sin(baseSeed * 0.6 + progress * 9.8 - time * 0.0038) * jitter * 0.16 * taper;

      points.push({
        x: from.x + dx * progress + normalX * offset + tangentX * drift,
        y: from.y + dy * progress + normalY * offset + tangentY * drift,
      });
    }

    points.push({ x: to.x, y: to.y });
    return points;
  };

  const strokeBolt = (points, width, alpha) => {
    if (points.length < 2) return;

    const lastPoint = points[points.length - 1];
    const gradient = ctx.createLinearGradient(points[0].x, points[0].y, lastPoint.x, lastPoint.y);
    gradient.addColorStop(0, `rgba(99, 198, 255, ${0.34 * alpha})`);
    gradient.addColorStop(0.42, `rgba(244, 249, 255, ${0.95 * alpha})`);
    gradient.addColorStop(1, `rgba(246, 201, 69, ${0.48 * alpha})`);

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => {
      ctx.lineTo(point.x, point.y);
    });

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = gradient;
    ctx.lineWidth = width;
    ctx.shadowBlur = 18;
    ctx.shadowColor = `rgba(99, 198, 255, ${0.42 * alpha})`;
    ctx.stroke();

    ctx.lineWidth = Math.max(0.9, width * 0.38);
    ctx.shadowBlur = 10;
    ctx.shadowColor = `rgba(244, 249, 255, ${0.52 * alpha})`;
    ctx.strokeStyle = `rgba(244, 249, 255, ${0.9 * alpha})`;
    ctx.stroke();
  };

  const drawBolt = (from, to, options, time) => {
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    if (distance < 8) return;

    const seed = options.seed ?? 1;
    const points = buildBoltPoints(from, to, options.jitter, time, seed);
    strokeBolt(points, options.width, options.alpha);

    const branchNoise = Math.sin(seed * 3.9 + time * 0.0058);

    if (distance > 42 && options.alpha > 0.2 && branchNoise > 1 - (options.branchChance ?? 0.55) * 2) {
      const midpointIndex = Math.max(
        1,
        Math.min(
          points.length - 2,
          Math.floor(points.length * (0.48 + 0.08 * Math.sin(seed * 2.1 + time * 0.0028)))
        )
      );
      const midpoint = points[midpointIndex];
      const branchAngle =
        Math.atan2(to.y - from.y, to.x - from.x) +
        Math.sin(seed * 7.2 + time * 0.0041) * 0.86;
      const branchLength = distance * (0.14 + 0.08 * (0.5 + 0.5 * Math.sin(seed * 5.4 + time * 0.003)));

      drawBolt(
        midpoint,
        {
          x: midpoint.x + Math.cos(branchAngle) * branchLength,
          y: midpoint.y + Math.sin(branchAngle) * branchLength,
        },
        {
          jitter: options.jitter * 0.62,
          width: Math.max(0.7, options.width * 0.5),
          alpha: options.alpha * 0.68,
          branchChance: 0.18,
          seed: seed + 2.37,
        }
        ,
        time
      );
    }
  };

  const drawSpark = (x, y, radius, alpha) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(236, 248, 255, ${alpha})`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = `rgba(99, 198, 255, ${alpha})`;
    ctx.fill();
  };

  const render = (time) => {
    requestAnimationFrame(render);

    if (state.paused || !state.width || !state.height) return;

    const interactive = state.enabled && state.hovered;
    const idleX = 0.58 + Math.cos(time * 0.00048) * 0.08;
    const idleY = 0.44 + Math.sin(time * 0.00072) * 0.06;
    const targetX = interactive ? state.pointer.targetX : idleX;
    const targetY = interactive ? state.pointer.targetY : idleY;

    state.pointer.x += (targetX - state.pointer.x) * 0.08;
    state.pointer.y += (targetY - state.pointer.y) * 0.08;

    const offsetX = state.pointer.x - 0.5;
    const offsetY = state.pointer.y - 0.5;
    const desiredTiltX = interactive ? -offsetY * 14 : Math.sin(time * 0.00036) * 1.8;
    const desiredTiltY = interactive ? offsetX * 16 : Math.cos(time * 0.00028) * 2.4;

    state.tiltX += (desiredTiltX - state.tiltX) * 0.08;
    state.tiltY += (desiredTiltY - state.tiltY) * 0.08;

    const liveNodes = nodeElements.map((element, index) => {
      const fallbackPoint = {
        x: state.width * nodes[index].x,
        y: state.height * nodes[index].y,
      };
      const point = projectElementCenter(element, fallbackPoint);

      return {
        index,
        phase: nodes[index].phase,
        x: point.x / state.width,
        y: point.y / state.height,
        point,
        distance: Math.hypot(state.pointer.x - point.x / state.width, state.pointer.y - point.y / state.height),
      };
    });
    const rankedNodes = [...liveNodes].sort((left, right) => left.distance - right.distance);

    const focusNode = rankedNodes[0];
    const secondaryNode = rankedNodes[1];
    const tertiaryNode = rankedNodes[2];

    state.focusIndex = focusNode.index;
    state.highlight.targetX = focusNode.x;
    state.highlight.targetY = focusNode.y;
    state.highlight.x += (state.highlight.targetX - state.highlight.x) * 0.14;
    state.highlight.y += (state.highlight.targetY - state.highlight.y) * 0.14;

    stage.style.setProperty("--arc-tilt-x", `${state.tiltX.toFixed(2)}deg`);
    stage.style.setProperty("--arc-tilt-y", `${state.tiltY.toFixed(2)}deg`);
    setProbePosition();

    nodeElements.forEach((element, index) => {
      element.classList.toggle("is-target", index === focusNode.index);
      element.classList.toggle("is-secondary", Boolean(secondaryNode && index === secondaryNode.index));
      element.classList.toggle("is-live", Boolean(tertiaryNode && index === tertiaryNode.index));
    });

    const corePoint = projectElementCenter(coreElement, {
      x: state.width * core.x,
      y: state.height * core.y,
    });
    const probePoint = {
      x: state.width * state.highlight.x,
      y: state.height * state.highlight.y,
    };
    const energy = interactive ? 1 : 0.72;

    ctx.clearRect(0, 0, state.width, state.height);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    drawGlow(corePoint.x, corePoint.y, 72 + energy * 18, 0.42 + energy * 0.18);
    drawGlow(probePoint.x, probePoint.y, 34 + energy * 16, 0.28 + energy * 0.2);

    ctx.beginPath();
    ctx.ellipse(
      state.width * 0.5,
      state.height * 0.66,
      state.width * 0.18,
      state.height * 0.08,
      0,
      0,
      Math.PI * 2
    );
    ctx.strokeStyle = `rgba(99, 198, 255, ${0.12 + energy * 0.06})`;
    ctx.lineWidth = 1.2;
    ctx.shadowBlur = 12;
    ctx.shadowColor = "rgba(99, 198, 255, 0.14)";
    ctx.stroke();

    drawBolt(corePoint, probePoint, {
      jitter: 10 + energy * 5,
      width: 1.9 + energy * 1.15,
      alpha: 0.78 + energy * 0.14,
      branchChance: interactive ? 0.56 : 0.28,
      seed: 1.15,
    }, time);

    drawBolt(corePoint, probePoint, {
      jitter: 5.2 + energy * 2.8,
      width: 0.96 + energy * 0.42,
      alpha: 0.42 + energy * 0.12,
      branchChance: 0.12,
      seed: 4.86,
    }, time);

    if (secondaryNode) {
      drawBolt(corePoint, secondaryNode.point, {
        jitter: 7 + energy * 4,
        width: 1.05 + energy * 0.55,
        alpha: 0.34 + energy * 0.16,
        branchChance: 0.16,
        seed: 7.34 + secondaryNode.index,
      }, time);

      drawBolt(probePoint, secondaryNode.point, {
        jitter: 6 + energy * 4,
        width: 0.96 + energy * 0.48,
        alpha: 0.28 + energy * 0.14,
        branchChance: 0.12,
        seed: 10.22 + secondaryNode.index,
      }, time);
    }

    if (interactive && tertiaryNode) {
      drawBolt(probePoint, tertiaryNode.point, {
        jitter: 5.4 + energy * 3.6,
        width: 0.82 + energy * 0.42,
        alpha: 0.18 + energy * 0.12,
        branchChance: 0.08,
        seed: 13.17 + tertiaryNode.index,
      }, time);
    }

    liveNodes.forEach((node, index) => {
      const point = node.point;
      const distanceToFocus = Math.hypot(state.highlight.x - node.x, state.highlight.y - node.y);
      const proximity = 1 - clamp(distanceToFocus / 0.72, 0, 1);
      const isFocus = index === focusNode.index;
      const isSecondary = secondaryNode && index === secondaryNode.index;
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.0032 + node.phase * 3.1);

      drawGlow(
        point.x,
        point.y,
        12 + proximity * 10 + pulse * 4 + (isFocus ? 8 : 0) + (isSecondary ? 4 : 0),
        0.08 + proximity * 0.16 + pulse * 0.05 + (isFocus ? 0.16 : 0)
      );

      if (isFocus) return;

      drawBolt(point, corePoint, {
        jitter: 4.8 + proximity * 4.5,
        width: 0.72 + proximity * 0.4 + (isSecondary ? 0.22 : 0),
        alpha: 0.1 + proximity * 0.12 + (isSecondary ? 0.16 : 0),
        branchChance: 0.08,
        seed: 16.5 + index * 0.9,
      }, time);
    });

    for (let index = 0; index < 4; index += 1) {
      const angle = time * 0.0012 * (0.9 + index * 0.18) + index * 1.72;
      const radius = 18 + index * 11 + energy * 5;
      const sparkX = corePoint.x + Math.cos(angle) * radius;
      const sparkY = corePoint.y + Math.sin(angle) * (radius * 0.55);
      drawSpark(sparkX, sparkY, 1.5 + index * 0.18, 0.28 + energy * 0.16);
    }

    ctx.restore();
  };

  stage.addEventListener(
    "pointerenter",
    (event) => {
      if (!state.enabled || event.pointerType === "touch") return;
      state.hovered = true;
      heroArcDiagram.classList.add("is-hovered");
    },
    { passive: true }
  );

  stage.addEventListener(
    "pointermove",
    (event) => {
      if (!state.enabled || event.pointerType === "touch") return;

      const bounds = stage.getBoundingClientRect();
      state.pointer.targetX = clamp((event.clientX - bounds.left) / bounds.width, 0.12, 0.88);
      state.pointer.targetY = clamp((event.clientY - bounds.top) / bounds.height, 0.12, 0.88);
      state.hovered = true;
      heroArcDiagram.classList.add("is-hovered");
    },
    { passive: true }
  );

  stage.addEventListener("pointerleave", () => {
    state.hovered = false;
    heroArcDiagram.classList.remove("is-hovered");
  });

  document.addEventListener("visibilitychange", () => {
    state.paused = document.hidden;
  });

  window.addEventListener(
    "resize",
    () => {
      syncCapability();
    },
    { passive: true }
  );

  finePointerQuery.addEventListener?.("change", syncCapability);
  reducedMotionQuery.addEventListener?.("change", syncCapability);

  syncCapability();
  setProbePosition();
  requestAnimationFrame(render);
};

initHeroGallery();
initQuoteForm();
initHeroArcPanel();
initElectricCursor();
