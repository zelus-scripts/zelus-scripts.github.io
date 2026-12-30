(() => {
  const NATIVE_W = 1360;
  const NATIVE_H = 820;

  const DEMOS = {
    billing: {
      src: "demos/billing/index.html?dev=1",
      fullscreen: "demos/billing/index.html?dev=1",
      label: "Zelus Billing — Paid · €17.99 Escrow / €44.99 Full Source",
      hint: "Click any theme pill & turn sound ON to hear all 4 custom per-theme procedural SFX profiles live in your browser.",
    },
    redtag: {
      src: "demos/redtag/",
      fullscreen: "demos/redtag/",
      label: "Zelus RED TAG Core — Paid · €24.99 Escrow / €74.97 Full Source",
      hint: "Diagnose a fault, apply a red tag, and switch to Maintenance to repair the equipment. Choose the equipment and role in the demo controls.",
      note: "Theme pills live inside the NUI. Fullscreen opens the same preview.",
    },
    scoreboard: {
      src: "demos/scoreboard/index.html?dev=1",
      fullscreen: "demos/scoreboard/index.html?dev=1",
      label: "Zelus Scoreboard — Free · MIT",
      hint: "Switch Sidebar, Bento, Compact, and Festive. Festive includes falling snow. Search players and copy the Discord invite.",
    },
  };

  const navToggle = document.querySelector("[data-nav-toggle]");
  const navLinks = document.querySelector("[data-nav-links]");
  const iframe = document.querySelector("[data-demo-frame]");
  const stage = document.querySelector("[data-demo-stage]");
  const overlay = document.querySelector("[data-demo-overlay]");
  const labelEl = document.querySelector("[data-demo-label]");
  const hintEl = document.querySelector("[data-demo-hint]");
  const noteEl = document.querySelector("[data-demo-note]");
  const defaultNote = noteEl ? noteEl.innerHTML : "";
  const fullscreenLink = document.querySelector("[data-demo-fullscreen]");
  const switchButtons = document.querySelectorAll("[data-demo-switch]");
  const videoSlot = document.querySelector("[data-video-slot]");

  function closeNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });
  }

  function fitDemo() {
    if (!stage || !iframe) return;
    const scale = Math.min(1, stage.clientWidth / NATIVE_W);
    iframe.style.transform = "scale(" + scale + ")";
    stage.style.height = Math.round(NATIVE_H * scale) + "px";
  }

  function setDemo(id) {
    const demo = DEMOS[id] || DEMOS.billing;
    switchButtons.forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.demoSwitch === id));
    });
    if (iframe && iframe.getAttribute("src") !== demo.src) {
      iframe.setAttribute("src", demo.src);
    }
    if (labelEl) labelEl.textContent = demo.label;
    if (hintEl) hintEl.textContent = demo.hint;
    if (noteEl) {
      if (demo.note) noteEl.textContent = demo.note;
      else noteEl.innerHTML = defaultNote;
    }
    if (fullscreenLink) fullscreenLink.setAttribute("href", demo.fullscreen);
    if (overlay) overlay.hidden = false;
    fitDemo();
  }

  switchButtons.forEach((btn) => {
    btn.addEventListener("click", () => setDemo(btn.dataset.demoSwitch));
  });

  document.querySelectorAll("[data-open-demo]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const id = btn.getAttribute("data-open-demo");
      setDemo(id);
      const target = document.getElementById("demos");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      event.preventDefault();
    });
  });

  if (overlay) {
    overlay.addEventListener("click", () => {
      overlay.hidden = true;
      if (iframe) iframe.focus();
    });
  }

  window.addEventListener("resize", fitDemo);
  fitDemo();
  setDemo("billing");

  async function mountPreviewVideo() {
    if (!videoSlot) return;
    try {
      const res = await fetch("assets/videos/config.json", { cache: "no-store" });
      if (!res.ok) return;
      const cfg = await res.json();
      if (!cfg || cfg.billingPreview !== true || !cfg.billingPreviewSrc) return;
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", "Zelus Billing preview video");
      const source = document.createElement("source");
      source.src = cfg.billingPreviewSrc;
      source.type = "video/mp4";
      video.appendChild(source);
      videoSlot.hidden = false;
      videoSlot.appendChild(video);
    } catch (_) {
      /* Keep the player hidden if config cannot be read. */
    }
  }

  mountPreviewVideo();
})();
