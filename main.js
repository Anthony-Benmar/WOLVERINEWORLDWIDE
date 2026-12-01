(() => {
  const pages = [...document.querySelectorAll("[data-page]")];
  const header = document.querySelector("[data-site-header]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const mobileClose = document.querySelector("[data-mobile-close]");
  const desktopMenuToggle = document.querySelector("[data-menu-toggle]");
  const responsibilityMenu = document.querySelector("#responsibility-menu");
  const mobileResponsibilityToggle = document.querySelector("[data-mobile-responsibility]");
  const mobileSubnav = document.querySelector("[data-mobile-subnav]");
  const cookieDialog = document.querySelector("[data-cookie-dialog]");
  const galaxy = document.querySelector(".brand-galaxy");
  const galaxyImages = [...galaxy.querySelectorAll(".galaxy-image")].map((element, index) => ({
    element,
    phase: (index * 0.618) % 1,
    speed: 90 + (index % 4) * 20
  }));
  const gsap = window.gsap;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pageTitles = {
    home: "Home",
    "about-us": "About",
    brands: "Brands",
    careers: "Careers",
    responsibility: "Responsibility"
  };
  let lenis;
  let scrollFrame = 0;
  let previousScrollY = window.scrollY;
  let galaxyFrame = 0;
  let galaxyTime = 0;
  let galaxyScrollY = window.scrollY;
  let galaxyDirection = 1;

  // Keep the original route structure available as local hash-based pages.
  function readRoute() {
    const routeParts = window.location.hash.replace(/^#\/?/, "").split("/");
    const candidate = routeParts.shift() || "home";
    return {
      name: pageTitles[candidate] ? candidate : "home",
      anchor: routeParts.join("/")
    };
  }

  function closeMobileMenu(returnFocus) {
    if (!mobileMenu || !mobileToggle) return;
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    if (returnFocus) mobileToggle.focus();
  }

  function closeResponsibilityMenus() {
    if (desktopMenuToggle && responsibilityMenu) {
      desktopMenuToggle.setAttribute("aria-expanded", "false");
      responsibilityMenu.hidden = true;
    }
    if (mobileResponsibilityToggle && mobileSubnav) {
      mobileResponsibilityToggle.setAttribute("aria-expanded", "false");
      mobileSubnav.hidden = true;
    }
  }

  function scrollToRouteAnchor(anchor) {
    if (!anchor) {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }

    window.setTimeout(() => {
      const target = document.getElementById(anchor);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { offset: -95, duration: reducedMotion ? 0 : 1 });
      else {
        const top = target.getBoundingClientRect().top + window.scrollY - 95;
        window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
      }
    }, 60);
  }

  function observeReveals(page) {
    const elements = page.querySelectorAll(".reveal:not(.is-visible)");
    if (reducedMotion || !revealObserver) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    elements.forEach((element) => revealObserver.observe(element));
  }

  const revealObserver = "IntersectionObserver" in window ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      element.classList.add("is-visible");
      observer.unobserve(element);
      if (gsap && !reducedMotion) {
        gsap.fromTo(element, { y: 24, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: .8,
          ease: "power3.out",
          overwrite: true
        });
      }
    });
  }, { threshold: .12, rootMargin: "0px 0px -5% 0px" }) : null;

  function renderRoute() {
    const route = readRoute();
    const activePage = pages.find((page) => page.dataset.page === route.name);
    if (!activePage) return;

    pages.forEach((page) => { page.hidden = page !== activePage; });
    document.body.classList.toggle("is-home", route.name === "home");
    document.title = `${pageTitles[route.name]} | Wolverine Worldwide`;
    closeMobileMenu(false);
    closeResponsibilityMenus();

    if (gsap && !reducedMotion) {
      gsap.fromTo(activePage, { opacity: 0 }, {
        opacity: 1,
        duration: .35,
        ease: "power2.out",
        clearProps: "opacity"
      });
    }

    observeReveals(activePage);
    scrollToRouteAnchor(route.anchor);
    updateHeader();
  }

  function updateHeader() {
    const currentY = window.scrollY;
    const isHomeAtTop = document.body.classList.contains("is-home") && currentY < 70;
    const isScrolled = !isHomeAtTop;
    const scrollDelta = currentY - previousScrollY;
    const homeHero = document.querySelector(".page-home:not([hidden]) .home-hero");
    const hideAfter = homeHero
      ? homeHero.getBoundingClientRect().bottom + currentY
      : 110;
    const canHide = isScrolled && currentY > hideAfter;

    header.classList.toggle("is-scrolled", isScrolled);
    if (!canHide || scrollDelta < -1) {
      header.classList.remove("is-hidden");
    } else if (scrollDelta > 1) {
      header.classList.add("is-hidden");
    }

    previousScrollY = currentY;
  }

  function updateScrollEffects() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      const scrollDelta = window.scrollY - previousScrollY;
      updateHeader();
      if (!reducedMotion && !galaxyFrame && !galaxy.closest("[hidden]")) {
        const bounds = galaxy.getBoundingClientRect();
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
          if (scrollDelta > 0) galaxyDirection = -1;
          else if (scrollDelta < 0) galaxyDirection = 1;
          galaxyTime = 0;
          galaxyScrollY = window.scrollY;
          galaxy.classList.add("is-animating");
          galaxyFrame = window.requestAnimationFrame(animateGalaxy);
        }
      }

      const cta = document.querySelector(".page-home:not([hidden]) .full-bleed-cta");
      if (cta && !reducedMotion) {
        const bounds = cta.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
        const background = cta.querySelector(":scope > img");
        background.style.transform = `scale(${(1.08 - progress * .08).toFixed(3)}) translateY(${((1 - progress) * 2).toFixed(1)}%)`;
      }

      const footerImage = document.querySelector(".site-footer .footer-image");
      if (footerImage) {
        const bounds = footerImage.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / bounds.height));
        const scale = reducedMotion ? 1 : 1.3 - progress * .3;
        footerImage.querySelector("img").style.setProperty("--footer-image-scale", scale.toFixed(3));
      }
    });
  }

  function animateGalaxy(time) {
    const bounds = galaxy.getBoundingClientRect();
    if (galaxy.closest("[hidden]") || bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
      galaxyFrame = 0;
      return;
    }

    const elapsed = galaxyTime ? Math.min((time - galaxyTime) / 1000, .05) : 0;
    const scrollDelta = window.scrollY - galaxyScrollY;
    if (scrollDelta > 0) galaxyDirection = -1;
    else if (scrollDelta < 0) galaxyDirection = 1;
    galaxyTime = time;
    galaxyScrollY = window.scrollY;

    const sizes = galaxyImages.map(({ element }) => element.offsetHeight);
    galaxyImages.forEach((image, index) => {
      const size = sizes[index];
      if (!size) return;
      const distance = bounds.height + size;
      const movement = galaxyDirection * image.speed * elapsed - scrollDelta * .25;
      image.phase = ((image.phase + movement / distance) % 1 + 1) % 1;
      image.element.style.setProperty("--parallax-y", `${(image.phase * distance - size).toFixed(1)}px`);
    });
    galaxyFrame = window.requestAnimationFrame(animateGalaxy);
  }

  // Use Lenis when available and drive its animation frame explicitly.
  if (typeof window.Lenis === "function" && !reducedMotion) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    const raf = (time) => {
      lenis.raf(time);
      window.requestAnimationFrame(raf);
    };
    window.requestAnimationFrame(raf);
  }

  mobileToggle?.addEventListener("click", () => {
    const opening = mobileToggle.getAttribute("aria-expanded") !== "true";
    mobileToggle.setAttribute("aria-expanded", String(opening));
    mobileMenu.classList.toggle("is-open", opening);
    mobileMenu.setAttribute("aria-hidden", String(!opening));
    document.body.classList.toggle("menu-open", opening);
    if (opening) closeResponsibilityMenus();
  });

  mobileClose?.addEventListener("click", () => closeMobileMenu(true));

  desktopMenuToggle?.addEventListener("click", () => {
    const opening = desktopMenuToggle.getAttribute("aria-expanded") !== "true";
    desktopMenuToggle.setAttribute("aria-expanded", String(opening));
    responsibilityMenu.hidden = !opening;
    if (opening && gsap && !reducedMotion) {
      gsap.fromTo(responsibilityMenu, { opacity: 0, y: -8 }, {
        opacity: 1,
        y: 0,
        duration: .25,
        ease: "power2.out",
        clearProps: "transform"
      });
    }
  });

  mobileResponsibilityToggle?.addEventListener("click", () => {
    const opening = mobileResponsibilityToggle.getAttribute("aria-expanded") !== "true";
    mobileResponsibilityToggle.setAttribute("aria-expanded", String(opening));
    mobileSubnav.hidden = !opening;
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (header && !header.contains(target) && responsibilityMenu && !responsibilityMenu.hidden) {
      closeResponsibilityMenus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu(false);
      closeResponsibilityMenus();
    }
  });

  // Local links that still contain the original absolute domain are routed in this document.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-route-link]");
    if (!link) return;
    closeMobileMenu(false);
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#/")) return;
    const destination = new URL(href, window.location.href);
    if (destination.hostname !== "wolverineworldwide.com") return;
    const path = destination.pathname.replace(/^\/|\/$/g, "") || "home";
    if (pageTitles[path]) {
      event.preventDefault();
      window.location.hash = `/${path}${destination.hash ? `/${destination.hash.slice(1)}` : ""}`;
    }
  });

  document.querySelectorAll("[data-carousel-prev], [data-carousel-next]").forEach((button) => {
    button.addEventListener("click", () => {
      const track = document.querySelector("[data-carousel-track]");
      if (!track) return;
      const direction = button.hasAttribute("data-carousel-next") ? 1 : -1;
      track.scrollBy({ left: direction * track.clientWidth * .78, behavior: reducedMotion ? "auto" : "smooth" });
    });
  });

  document.querySelectorAll("[data-carousel-track]").forEach((track) => {
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    track.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add("is-dragging");
      track.setPointerCapture(event.pointerId);
    });
    track.addEventListener("pointermove", (event) => {
      if (dragging) track.scrollLeft = startScroll - (event.clientX - startX);
    });
    const stopDragging = () => {
      dragging = false;
      track.classList.remove("is-dragging");
    };
    track.addEventListener("pointerup", stopDragging);
    track.addEventListener("pointercancel", stopDragging);
  });

  document.querySelectorAll("[data-cookie-settings]").forEach((button) => {
    button.addEventListener("click", () => cookieDialog.showModal());
  });
  document.querySelectorAll("[data-cookie-close]").forEach((button) => {
    button.addEventListener("click", () => cookieDialog.close());
  });

  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener("resize", updateScrollEffects, { passive: true });

  renderRoute();
  updateScrollEffects();
})();
