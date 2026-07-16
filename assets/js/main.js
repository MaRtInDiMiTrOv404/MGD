/* =========================================================
   Martin Gennadiev Dimitrov — main.js
   Pure vanilla JS interactivity
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ---------- Loader ---------- */
  window.addEventListener("load", () => {
    const loader = $(".loader");
    if (loader) setTimeout(() => loader.classList.add("hide"), 350);
  });

  /* ---------- Header scroll + progress + back-to-top ---------- */
  const header = $(".site-header");
  const progress = $(".scroll-progress");
  const toTop = $(".to-top");

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (toTop) toTop.classList.toggle("show", y > 600);
    if (progress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" })
    );
  }

  /* ---------- Mobile menu ---------- */
  const burger = $(".hamburger");
  const menu = $(".mobile-menu");
  function closeMenu() {
    if (!burger || !menu) return;
    burger.classList.remove("open");
    menu.classList.remove("open");
    document.body.style.overflow = "";
  }
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const open = burger.classList.toggle("open");
      menu.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- Active nav link ---------- */
  const path = location.pathname.split("/").pop() || "index.html";
  $$(".nav-links a, .mobile-menu a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (path === "index.html" && (href === "index.html" || href === "./"))) {
      a.classList.add("active");
    }
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.decimals && parseInt(el.dataset.decimals)) || 0;
    const dur = 1600;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(tick);
  }
  const counters = $$("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              animateCount(e.target);
              cio.unobserve(e.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach((c) => cio.observe(c));
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------- Typing effect ---------- */
  const typeEl = $(".type-line");
  if (typeEl && !prefersReduced) {
    const phrases = JSON.parse(typeEl.dataset.phrases || "[]");
    let pi = 0, ci = 0, deleting = false;
    function type() {
      const word = phrases[pi] || "";
      if (!deleting) {
        typeEl.textContent = word.slice(0, ++ci);
        if (ci === word.length) {
          deleting = true;
          return setTimeout(type, 1600);
        }
      } else {
        typeEl.textContent = word.slice(0, --ci);
        if (ci === 0) {
          deleting = false;
          pi = (pi + 1) % phrases.length;
        }
      }
      setTimeout(type, deleting ? 45 : 85);
    }
    type();
  }

  /* ---------- Skill bars ---------- */
  const bars = $$(".skill-bar > i");
  if (bars.length && "IntersectionObserver" in window) {
    const sio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.style.width = e.target.dataset.value + "%";
            sio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    bars.forEach((b) => sio.observe(b));
  } else {
    bars.forEach((b) => (b.style.width = b.dataset.value + "%"));
  }

  /* ---------- Portfolio filter ---------- */
  const filterBtns = $$(".filter-btn");
  const works = $$(".work");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      works.forEach((w) => {
        const match = f === "all" || w.dataset.cat.includes(f);
        w.classList.toggle("hide", !match);
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  $$(".faq-item").forEach((item) => {
    const q = $(".faq-q", item);
    const a = $(".faq-a", item);
    q.addEventListener("click", () => {
      const open = item.classList.contains("open");
      $$(".faq-item").forEach((other) => {
        if (other !== item) {
          other.classList.remove("open");
          const oa = $(".faq-a", other);
          if (oa) oa.style.maxHeight = null;
        }
      });
      item.classList.toggle("open", !open);
      a.style.maxHeight = open ? null : a.scrollHeight + "px";
    });
  });

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  if (form) {
    const requiredFields = ["name", "email", "message"];

    function getFieldError(field) {
      const value = (field.value || "").trim();
      if (field.name === "name") {
        return value ? "" : "Моля, въведи име.";
      }
      if (field.name === "email") {
        if (!value) return "Моля, въведи имейл.";
        const mailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return mailRegex.test(value) ? "" : "Моля, въведи валиден имейл.";
      }
      if (field.name === "message") {
        return value ? "" : "Моля, напиши съобщение.";
      }
      return "";
    }

    function setFieldState(field) {
      const error = getFieldError(field);
      const group = field.closest(".form-group");
      const errorEl = group ? $(".field-error", group) : null;
      field.classList.toggle("is-invalid", Boolean(error));
      field.classList.toggle("is-valid", !error && field.value.trim() !== "");
      if (errorEl) errorEl.textContent = error;
      return !error;
    }

    function validateForm() {
      return requiredFields.every((name) => {
        const field = $(`[name="${name}"]`, form);
        return setFieldState(field);
      });
    }

    requiredFields.forEach((name) => {
      const field = $(`[name="${name}"]`, form);
      if (field) {
        field.addEventListener("input", () => setFieldState(field));
        field.addEventListener("change", () => setFieldState(field));
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const success = $(".form-success", form);
      const btn = $("button[type=submit]", form);
      const isValid = validateForm();

      if (!isValid) {
        const firstInvalid = $(".is-invalid", form);
        if (firstInvalid) firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      const name = $("[name='name']", form).value.trim();
      const email = $("[name='email']", form).value.trim();
      const subject = $("[name='subject']", form).value;
      const budgetInput = $("input[name='budget']:checked", form);
      const budget = budgetInput ? budgetInput.value : "Не е избран";
      const message = $("[name='message']", form).value.trim();

      if (btn) {
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = "Изпращане…";
        setTimeout(() => {
          form.reset();
          $$(".form-control", form).forEach((field) => {
            field.classList.remove("is-valid", "is-invalid");
          });
          $$(".field-error", form).forEach((err) => {
            err.textContent = "";
          });
          btn.disabled = false;
          btn.innerHTML = orig;
          if (success) {
            success.classList.add("show");
            success.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => success.classList.remove("show"), 6000);
          }

          const mailtoLink = `mailto:hello@martindimitrov.dev?subject=${encodeURIComponent(`Нов контакт: ${subject}`)}&body=${encodeURIComponent(`Име: ${name}\nИмейл: ${email}\nОтносно: ${subject}\nБюджет: ${budget}\n\n${message}`)}`;
          window.location.href = mailtoLink;
        }, 1100);
      }
    });
  }

  /* ---------- Custom cursor (desktop, non-touch) ---------- */
  const isContactPage = /contact\.html$/i.test(location.pathname);
  if (!isContactPage && !isTouch && !prefersReduced) {
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    if (dot && ring) {
      let rx = 0, ry = 0, dx = 0, dy = 0;
      window.addEventListener("mousemove", (e) => {
        dx = e.clientX; dy = e.clientY;
        dot.style.transform = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
      });
      function loop() {
        rx += (dx - rx) * 0.18;
        ry += (dy - ry) * 0.18;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
      }
      loop();
      $$("a, button, .work, .card, .filter-btn, .faq-q, input, textarea, .to-top").forEach((el) => {
        el.addEventListener("mouseenter", () => ring.classList.add("hover"));
        el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
      });
    }
  } else {
    $$(".cursor-dot, .cursor-ring").forEach((el) => el.remove());
  }

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !prefersReduced) {
    $$("[data-magnetic]").forEach((el) => {
      const strength = 0.32;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Particles canvas ---------- */
  const canvas = $("#particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w, h, particles, raf;
    const COUNT = window.innerWidth < 768 ? 26 : 55;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    function init() {
      resize();
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.4
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(167,139,250,0.7)";
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(34,211,238,${0.16 * (1 - d / 130)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }
    init();
    draw();
    window.addEventListener("resize", () => {
      cancelAnimationFrame(raf);
      init();
      draw();
    });
  }

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Tilt on cards (desktop) ---------- */
  if (!isTouch && !prefersReduced) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 6}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }
})();
