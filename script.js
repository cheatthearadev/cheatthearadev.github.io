"use strict";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme toggle (saved in localStorage) ---------- */
const root = document.documentElement;
document.getElementById("themeToggle").addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

/* ---------- Mobile menu ---------- */
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
function setMenu(open) {
  navLinks.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

/* ---------- Navbar shadow + active link ---------- */
const nav = document.getElementById("nav");
window.addEventListener("scroll", () => nav.classList.toggle("is-scrolled", window.scrollY > 10), { passive: true });

const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll('.nav__links a[href^="#"]');
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const active = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((section) => spy.observe(section));
}

/* ---------- Scroll reveal ---------- */
const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const reveal = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element, index) => {
    element.style.transitionDelay = Math.min(index % 4, 3) * 70 + "ms";
    reveal.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

/* ---------- Typing effect ---------- */
const roles = ["Full-Stack Developer", "Frontend Builder", "Database Enthusiast", "Lifelong Learner"];
const typingEl = document.getElementById("typing");
if (reduceMotion) {
  typingEl.textContent = roles[0];
} else {
  let r = 0, c = 0, deleting = false;
  (function tick() {
    const word = roles[r];
    typingEl.textContent = word.slice(0, c);
    let delay = deleting ? 40 : 85;
    if (!deleting && c === word.length) { deleting = true; delay = 1600; }
    else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
    c += deleting ? -1 : 1;
    setTimeout(tick, delay);
  })();
}

/* ---------- Live clock (Phnom Penh time) ---------- */
const clock = document.getElementById("clock");
function updateClock() {
  clock.textContent = new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Phnom_Penh",
  });
}
updateClock();
setInterval(updateClock, 30000);

/* ---------- Count-up stats ---------- */
const counters = document.querySelectorAll("[data-count]");
function countUp(el) {
  const target = Number(el.dataset.count);
  if (reduceMotion) { el.textContent = target; return; }
  el.textContent = "0";
  const start = performance.now();
  const duration = 1400;
  (function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(step);
  })(start);
}
if ("IntersectionObserver" in window) {
  const countObs = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach((counter) => countObs.observe(counter));
} else {
  counters.forEach(countUp);
}

/* ---------- Project filters ---------- */
const chips = document.querySelectorAll(".chip");
const projects = document.querySelectorAll(".project");
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    projects.forEach((p) => {
      const show = f === "all" || p.dataset.cat.split(" ").includes(f);
      p.classList.toggle("is-hidden", !show);
      if (show) p.classList.add("is-visible");
    });
  });
});

/* ---------- Contact form (Formspree) ---------- */
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const submitButton = form.querySelector('button[type="submit"]');
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.className = "form__status";
  let valid = true;
  form.querySelectorAll("input, textarea").forEach((f) => {
    const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
    f.classList.toggle("is-invalid", bad);
    f.setAttribute("aria-invalid", String(bad));
    if (bad) valid = false;
  });
  if (!valid) {
    statusEl.textContent = "Please fill in all fields with a valid email.";
    statusEl.classList.add("err");
    form.querySelector(".is-invalid").focus();
    return;
  }
  statusEl.textContent = "Sending…";
  submitButton.disabled = true;
  form.setAttribute("aria-busy", "true");
  try {
    const res = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Request failed");
    form.reset();
    statusEl.textContent = "Thanks! Your message was sent.";
    statusEl.classList.add("ok");
  } catch (err) {
    statusEl.textContent = "Something went wrong. Please try again or contact me through GitHub.";
    statusEl.classList.add("err");
  } finally {
    submitButton.disabled = false;
    form.removeAttribute("aria-busy");
  }
});

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();