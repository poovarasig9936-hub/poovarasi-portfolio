/**
 * Poovarasi G — Personal Portfolio Scripts
 * Handles mobile menu, smooth scrolling, theme toggle,
 * button interactions, scroll reveal, and contact form validation.
 */

(function () {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navLinksContainer = document.getElementById("nav-links");
  const navLinks = document.querySelectorAll(".nav__link");
  const themeToggle = document.getElementById("theme-toggle");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const toastEl = document.getElementById("toast");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const emailLink = document.getElementById("email-link");
  const contactForm = document.getElementById("contact-form");
  const currentYearEl = document.getElementById("current-year");

  let toastTimer = null;

  /* -------------------- Footer Year -------------------- */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------- Toast Helper -------------------- */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3200);
  }

  /* -------------------- Theme Toggle -------------------- */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      const nextLabel =
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
      themeToggle.setAttribute("aria-label", nextLabel);
    }
  }

  function loadSavedTheme() {
    try {
      const saved = window.localStorage.getItem("portfolio-theme");
      if (saved === "light" || saved === "dark") {
        applyTheme(saved);
      }
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  loadSavedTheme();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        window.localStorage.setItem("portfolio-theme", next);
      } catch {
        // Ignore storage errors
      }
      showToast(`Switched to ${next === "dark" ? "Dark Navy" : "Light"} theme`);
    });
  }

  /* -------------------- Mobile Navigation -------------------- */
  function setMenuOpen(isOpen) {
    if (!navToggle || !navLinksContainer) return;
    navLinksContainer.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (navToggle && navLinksContainer) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinksContainer.classList.contains("is-open");
      setMenuOpen(!isOpen);
    });

    document.addEventListener("click", (event) => {
      if (
        navLinksContainer.classList.contains("is-open") &&
        !navLinksContainer.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinksContainer.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  /* -------------------- Smooth Scrolling -------------------- */
  function scrollToTarget(targetId) {
    const target = document.querySelector(targetId);
    if (!target) return;

    const headerOffset = header ? header.offsetHeight : 0;
    const targetTop =
      target.getBoundingClientRect().top + window.scrollY - headerOffset + 2;

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    // Skip placeholder external links handled separately
    if (anchor.dataset.placeholderLink === "true") return;

    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      setMenuOpen(false);
      scrollToTarget(href);
    });
  });

  /* -------------------- Active Nav Highlight & Scroll Effects -------------------- */
  const sections = document.querySelectorAll("main section[id]");

  function updateActiveNavLink(activeId) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", isMatch);
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  function handleScrollUI() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 12);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("is-visible", y > 420);
    }
  }

  window.addEventListener("scroll", handleScrollUI, { passive: true });
  handleScrollUI();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* -------------------- Scroll Reveal Animations -------------------- */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-revealed"));
  }

  /* -------------------- Placeholder Link Interactions -------------------- */
  document.querySelectorAll('[data-placeholder-link="true"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href") || "";
      // Only intercept if the href is still an unedited placeholder anchor
      if (href.startsWith("#placeholder")) {
        event.preventDefault();
        const label = link.dataset.projectName || "this link";
        showToast(
          `Placeholder link for ${label}. Update its href in index.html with your real URL.`
        );
      }
    });
  });

  /* -------------------- Copy Email Interaction -------------------- */
  if (copyEmailBtn && emailLink) {
    copyEmailBtn.addEventListener("click", async () => {
      const rawText = emailLink.textContent.trim().replace(/^\[|\]$/g, "");
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(rawText);
        } else {
          const tempInput = document.createElement("input");
          tempInput.value = rawText;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }
        copyEmailBtn.textContent = "Copied!";
        showToast(`Copied: ${rawText}`);
        window.setTimeout(() => {
          copyEmailBtn.textContent = "Copy";
        }, 2000);
      } catch {
        showToast("Unable to copy automatically. Please copy the email manually.");
      }
    });
  }

  /* -------------------- Contact Form Validation -------------------- */
  if (contactForm) {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");

    const nameError = document.getElementById("name-error");
    const emailError = document.getElementById("email-error");
    const messageError = document.getElementById("message-error");
    const formStatus = document.getElementById("form-status");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(input, errorEl, message) {
      if (!input || !errorEl) return;
      errorEl.textContent = message;
      input.classList.toggle("is-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validateName() {
      const val = nameInput.value.trim();
      if (!val) {
        setFieldError(nameInput, nameError, "Please enter your name.");
        return false;
      }
      if (val.length < 2) {
        setFieldError(
          nameInput,
          nameError,
          "Name must be at least 2 characters long."
        );
        return false;
      }
      setFieldError(nameInput, nameError, "");
      return true;
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      if (!val) {
        setFieldError(emailInput, emailError, "Please enter your email address.");
        return false;
      }
      if (!emailPattern.test(val)) {
        setFieldError(
          emailInput,
          emailError,
          "Please enter a valid email address (e.g., name@example.com)."
        );
        return false;
      }
      setFieldError(emailInput, emailError, "");
      return true;
    }

    function validateMessage() {
      const val = messageInput.value.trim();
      if (!val) {
        setFieldError(messageInput, messageError, "Please write a message.");
        return false;
      }
      if (val.length < 10) {
        setFieldError(
          messageInput,
          messageError,
          "Message should be at least 10 characters long."
        );
        return false;
      }
      setFieldError(messageInput, messageError, "");
      return true;
    }

    nameInput.addEventListener("input", () => {
      if (nameInput.classList.contains("is-invalid")) validateName();
    });
    emailInput.addEventListener("input", () => {
      if (emailInput.classList.contains("is-invalid")) validateEmail();
    });
    messageInput.addEventListener("input", () => {
      if (messageInput.classList.contains("is-invalid")) validateMessage();
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isMessageValid = validateMessage();

      if (!isNameValid || !isEmailValid || !isMessageValid) {
        if (formStatus) {
          formStatus.textContent = "Please fix the highlighted fields above.";
          formStatus.className = "form-status is-error";
        }
        if (!isNameValid) nameInput.focus();
        else if (!isEmailValid) emailInput.focus();
        else messageInput.focus();
        return;
      }

      const senderName = nameInput.value.trim();
      contactForm.reset();
      [nameInput, emailInput, messageInput].forEach((el) =>
        el.setAttribute("aria-invalid", "false")
      );

      if (formStatus) {
        formStatus.textContent = `Thank you, ${senderName}! Your message has been validated (frontend demo).`;
        formStatus.className = "form-status is-success";
      }
      showToast("Message validated! Connect a form backend to receive emails.");
    });
  }
})();
