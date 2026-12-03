(() => {
  const mainNav = document.getElementById("mainNav");
  const mobileToggle = document.getElementById("mobileMenuToggle");
  const categoriesTrigger = document.getElementById("categoriesTrigger");
  const categoriesParent = categoriesTrigger?.closest(".main-nav__item--has-dropdown");
  const searchForm = document.getElementById("headerSearchForm");
  const searchInput = document.getElementById("headerSearchInput");
  const toastEl = document.getElementById("uiToast");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  // Mobile Menu Toggle
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Categories Dropdown Toggle (Click / Touch)
  if (categoriesTrigger && categoriesParent) {
    categoriesTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      const isOpen = categoriesParent.classList.toggle("is-open");
      categoriesTrigger.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
      if (!categoriesParent.contains(e.target)) {
        categoriesParent.classList.remove("is-open");
        categoriesTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Search Submit Feedback
  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      showToast(q ? `Searching for "${q}" (catalog coming next)...` : "Enter a product, brand, or category to search.");
    });
  }

  // Header & Hero CTA Feedback
  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const actionName = btn.getAttribute("data-action");
      showToast(`${actionName} — ready once remaining sections are approved.`);
    });
  });

  // Hero Slider
  const slider = document.getElementById("heroSlider");
  const slides = Array.from(document.querySelectorAll(".hero__slide"));
  const dots = Array.from(document.querySelectorAll(".hero__dot"));
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");

  if (slides.length > 0) {
    let current = 0;
    let autoplay = null;

    function goToSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    function startAutoplay() {
      stopAutoplay();
      autoplay = setInterval(() => goToSlide(current + 1), 6000);
    }

    function stopAutoplay() {
      if (autoplay) {
        clearInterval(autoplay);
        autoplay = null;
      }
    }

    prevBtn?.addEventListener("click", () => {
      goToSlide(current - 1);
      startAutoplay();
    });

    nextBtn?.addEventListener("click", () => {
      goToSlide(current + 1);
      startAutoplay();
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-slide"));
        if (!Number.isNaN(idx)) {
          goToSlide(idx);
          startAutoplay();
        }
      });
    });

    slider?.addEventListener("mouseenter", stopAutoplay);
    slider?.addEventListener("mouseleave", startAutoplay);
    slider?.addEventListener("focusin", stopAutoplay);
    slider?.addEventListener("focusout", startAutoplay);

    startAutoplay();
  }

  // Independent Floating Hover Layer for Category Marquee Cards (Freeze + 1.08x Zoom)
  const marquee = document.querySelector(".categories-marquee");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (marquee && canHover && !reducedMotion) {
    const hoverLayer = document.createElement("div");
    hoverLayer.className = "category-hover-layer";
    hoverLayer.setAttribute("aria-hidden", "true");
    marquee.appendChild(hoverLayer);

    let activeSource = null;
    let activeClone = null;
    let releaseTimer = null;

    function clearFloat(immediate) {
      clearTimeout(releaseTimer);
      if (activeSource) {
        activeSource.classList.remove("is-ghosted");
        activeSource = null;
      }
      if (activeClone) {
        const cloneToRemove = activeClone;
        activeClone = null;
        if (immediate) {
          cloneToRemove.remove();
        } else {
          cloneToRemove.classList.remove("is-zoomed");
          cloneToRemove.classList.add("is-leaving");
          releaseTimer = setTimeout(() => cloneToRemove.remove(), 350);
        }
      }
    }

    marquee.addEventListener("mouseover", (e) => {
      const card = e.target.closest(".categories-track .category-card");
      if (!card || card === activeSource) return;

      clearFloat(true);

      const marqueeRect = marquee.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const clone = card.cloneNode(true);
      clone.removeAttribute("id");
      clone.classList.add("category-card--floating");
      clone.style.left = `${cardRect.left - marqueeRect.left}px`;
      clone.style.top = `${cardRect.top - marqueeRect.top}px`;
      clone.style.width = `${cardRect.width}px`;
      clone.style.height = `${cardRect.height}px`;

      card.classList.add("is-ghosted");
      hoverLayer.appendChild(clone);

      activeSource = card;
      activeClone = clone;

      requestAnimationFrame(() => {
        if (activeClone === clone) {
          clone.classList.add("is-zoomed");
        }
      });

      clone.addEventListener("click", () => {
        const actionName = clone.getAttribute("data-action");
        if (actionName) {
          showToast(`${actionName} — ready once remaining sections are approved.`);
        }
      });

      clone.addEventListener("mouseleave", () => {
        if (activeClone === clone) {
          clearFloat(false);
        }
      });
    });

    marquee.addEventListener("mouseleave", () => {
      if (activeClone) {
        clearFloat(false);
      }
    });
  }

  // Featured Products Manual Slider, Wishlist & Cart Counter
  const productsViewport = document.getElementById("productsViewport");
  const productsTrack = document.getElementById("productsTrack");
  const productsPrev = document.getElementById("productsPrev");
  const productsNext = document.getElementById("productsNext");
  const productsDots = Array.from(document.querySelectorAll(".products-dot"));
  const cartBadge = document.getElementById("cartBadge");
  let cartCount = 0;

  if (productsViewport && productsTrack) {
    function getStepPx() {
      const card = productsTrack.querySelector(".product-card");
      if (!card) return 260;
      const gap = parseFloat(getComputedStyle(productsTrack).gap) || 18;
      return card.getBoundingClientRect().width + gap;
    }

    function updateProductDots() {
      const maxScroll = Math.max(1, productsViewport.scrollWidth - productsViewport.clientWidth);
      const ratio = productsViewport.scrollLeft / maxScroll;
      const activeIdx = Math.min(productsDots.length - 1, Math.max(0, Math.round(ratio * (productsDots.length - 1))));
      productsDots.forEach((dot, i) => {
        const active = i === activeIdx;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    productsPrev?.addEventListener("click", () => {
      productsViewport.scrollBy({ left: -getStepPx(), behavior: "smooth" });
    });

    productsNext?.addEventListener("click", () => {
      productsViewport.scrollBy({ left: getStepPx(), behavior: "smooth" });
    });

    productsDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const page = Number(dot.getAttribute("data-page")) || 0;
        const maxScroll = Math.max(0, productsViewport.scrollWidth - productsViewport.clientWidth);
        const target = (page / Math.max(1, productsDots.length - 1)) * maxScroll;
        productsViewport.scrollTo({ left: target, behavior: "smooth" });
      });
    });

    productsViewport.addEventListener("scroll", () => {
      requestAnimationFrame(updateProductDots);
    }, { passive: true });
  }

  // Delegated Wishlist & Add to Cart (works for original + cloned marquee cards)
  document.addEventListener("click", (e) => {
    const wishBtn = e.target.closest("[data-wishlist]");
    if (wishBtn) {
      const pressed = wishBtn.getAttribute("aria-pressed") === "true";
      wishBtn.setAttribute("aria-pressed", String(!pressed));
      wishBtn.classList.toggle("is-active", !pressed);
      const item = wishBtn.getAttribute("data-wishlist");
      showToast(!pressed ? `Added "${item}" to Wishlist.` : `Removed "${item}" from Wishlist.`);
      return;
    }

    const cartBtn = e.target.closest("[data-add-cart]");
    if (cartBtn) {
      cartCount += 1;
      if (cartBadge) cartBadge.textContent = String(cartCount);
      const item = cartBtn.getAttribute("data-add-cart");
      showToast(`Added "${item}" to Cart (${cartCount} item${cartCount > 1 ? "s" : ""}).`);
    }
  });

  // New Arrivals Seamless Marquee, Floating Hover Freeze, Arrows & Dots
  const arrivalsMarquee = document.getElementById("arrivalsMarquee");
  const arrivalsTrack = document.getElementById("arrivalsTrack");
  const arrivalsPrimary = document.getElementById("arrivalsGroupPrimary");
  const arrivalsPrev = document.getElementById("arrivalsPrev");
  const arrivalsNext = document.getElementById("arrivalsNext");
  const arrivalsDots = Array.from(document.querySelectorAll("[data-arrival-dot]"));

  if (arrivalsMarquee && arrivalsTrack && arrivalsPrimary) {
    // Duplicate 6 cards once inside primary group (12 cards = 2880px) + mirror group for zero-jump -50% reset
    const baseCards = Array.from(arrivalsPrimary.children);
    baseCards.forEach((card) => {
      const dup = card.cloneNode(true);
      dup.setAttribute("aria-hidden", "true");
      dup.querySelectorAll("a, button").forEach((el) => el.setAttribute("tabindex", "-1"));
      arrivalsPrimary.appendChild(dup);
    });
    const mirrorGroup = arrivalsPrimary.cloneNode(true);
    mirrorGroup.removeAttribute("id");
    mirrorGroup.setAttribute("aria-hidden", "true");
    mirrorGroup.querySelectorAll("a, button").forEach((el) => el.setAttribute("tabindex", "-1"));
    arrivalsTrack.appendChild(mirrorGroup);

    let arrivalStep = 0;
    function setArrivalStep(nextIdx) {
      arrivalStep = ((nextIdx % 6) + 6) % 6;
      arrivalsMarquee.style.transition = "transform 0.45s ease";
      arrivalsTrack.style.marginLeft = `${-arrivalStep * 240}px`;
      arrivalsDots.forEach((dot, i) => {
        const active = i === arrivalStep;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
    }

    arrivalsPrev?.addEventListener("click", () => setArrivalStep(arrivalStep - 1));
    arrivalsNext?.addEventListener("click", () => setArrivalStep(arrivalStep + 1));
    arrivalsDots.forEach((dot) => {
      dot.addEventListener("click", () => setArrivalStep(Number(dot.getAttribute("data-arrival-dot")) || 0));
    });

    if (canHover && !reducedMotion) {
      const arrivalHoverLayer = document.createElement("div");
      arrivalHoverLayer.className = "category-hover-layer";
      arrivalHoverLayer.setAttribute("aria-hidden", "true");
      arrivalsMarquee.appendChild(arrivalHoverLayer);

      let activeArrSource = null;
      let activeArrClone = null;
      let arrTimer = null;

      function clearArrivalFloat(immediate) {
        clearTimeout(arrTimer);
        if (activeArrSource) {
          activeArrSource.classList.remove("is-ghosted");
          activeArrSource = null;
        }
        if (activeArrClone) {
          const toRemove = activeArrClone;
          activeArrClone = null;
          if (immediate) {
            toRemove.remove();
          } else {
            toRemove.classList.remove("is-zoomed");
            toRemove.classList.add("is-leaving");
            arrTimer = setTimeout(() => toRemove.remove(), 350);
          }
        }
      }

      arrivalsMarquee.addEventListener("mouseover", (e) => {
        const card = e.target.closest(".arrivals-track .arrival-card");
        if (!card || card === activeArrSource) return;

        clearArrivalFloat(true);
        const mRect = arrivalsMarquee.getBoundingClientRect();
        const cRect = card.getBoundingClientRect();
        const clone = card.cloneNode(true);
        clone.classList.add("arrival-card--floating");
        clone.style.left = `${cRect.left - mRect.left}px`;
        clone.style.top = `${cRect.top - mRect.top}px`;
        clone.style.width = `${cRect.width}px`;
        clone.style.height = `${cRect.height}px`;

        card.classList.add("is-ghosted");
        arrivalHoverLayer.appendChild(clone);
        activeArrSource = card;
        activeArrClone = clone;

        requestAnimationFrame(() => {
          if (activeArrClone === clone) clone.classList.add("is-zoomed");
        });

        clone.addEventListener("mouseleave", () => {
          if (activeArrClone === clone) clearArrivalFloat(false);
        });
      });

      arrivalsMarquee.addEventListener("mouseleave", () => {
        if (activeArrClone) clearArrivalFloat(false);
      });
    }
  }

  // Dynamic Discount Calculation from Actual Product Prices
  document.querySelectorAll(".deal-card[data-original][data-discounted]").forEach((card) => {
    const orig = Number(card.getAttribute("data-original"));
    const disc = Number(card.getAttribute("data-discounted"));
    if (orig > 0 && disc > 0 && disc < orig) {
      const pct = Math.round(((orig - disc) / orig) * 100);
      const pctEl = card.querySelector(".deal-card__badge-pct");
      const oldEl = card.querySelector(".deal-card__old");
      const newEl = card.querySelector(".deal-card__new");
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (oldEl) oldEl.textContent = `PKR ${orig.toLocaleString("en-PK")}`;
      if (newEl) newEl.textContent = `PKR ${disc.toLocaleString("en-PK")}`;
    }
  });

  // Performance: Pause off-screen animations & defer falling-leaf spawning until visible/idle
  const visibleSections = new Set();
  const animSections = [
    "#categories", "#featured-products", "#deals-offers", "#new-arrivals",
    "#collections", "#why-us", "#reviews", "#social", "#contact", "#newsletter", "#footer"
  ].map((sel) => document.querySelector(sel)).filter(Boolean);

  if ("IntersectionObserver" in window) {
    const perfObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          visibleSections.add(entry.target);
          entry.target.classList.remove("is-offscreen");
        } else {
          visibleSections.delete(entry.target);
          entry.target.classList.add("is-offscreen");
        }
      });
    }, { rootMargin: "40px 0px" });

    animSections.forEach((sec) => {
      sec.classList.add("is-offscreen");
      perfObserver.observe(sec);
    });
  } else {
    animSections.forEach((sec) => visibleSections.add(sec));
  }

  // Realistic 3D Falling Leaves Spawner (Only spawns when section is visible)
  if (!reducedMotion) {
    const leafSections = ["#categories", "#featured-products", "#deals-offers", "#new-arrivals", "#collections", "#why-us", "#reviews", "#social", "#contact", "#newsletter", "#footer"]
      .map((sel) => document.querySelector(sel))
      .filter(Boolean);

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    const startLeaves = () => {
      leafSections.forEach((section) => {
        const layer = document.createElement("div");
        layer.className = "falling-leaves-layer";
        layer.setAttribute("aria-hidden", "true");
        section.appendChild(layer);

        function spawnLeaf() {
          const isMobile = window.innerWidth <= 640;
          const maxLeaves = isMobile ? 2 : 4;

          if (!document.hidden && visibleSections.has(section) && layer.childElementCount < maxLeaves) {
          const leaf = document.createElement("div");
          leaf.className = "falling-leaf";

          const fromRight = Math.random() > 0.5;
          const startX = rand(isMobile ? 8 : 22, isMobile ? 36 : 78);
          const startY = rand(isMobile ? 12 : 22, isMobile ? 34 : 56);
          const dur = rand(5.0, 8.0);
          const fallDist = Math.max(300, section.offsetHeight - 50);
          const dir = fromRight ? -1 : 1;

          if (fromRight) {
            leaf.style.right = `${startX}px`;
          } else {
            leaf.style.left = `${startX}px`;
          }
          leaf.style.top = `${startY}px`;

          leaf.style.setProperty("--fall-dur", `${dur.toFixed(2)}s`);
          leaf.style.setProperty("--fall-y", `${fallDist.toFixed(0)}px`);
          leaf.style.setProperty("--leaf-scale", rand(0.82, 1.15).toFixed(2));
          leaf.style.setProperty("--fall-x1", `${(dir * rand(28, 70)).toFixed(0)}px`);
          leaf.style.setProperty("--fall-x2", `${(dir * rand(-20, 35)).toFixed(0)}px`);
          leaf.style.setProperty("--fall-x3", `${(dir * rand(35, 95)).toFixed(0)}px`);
          leaf.style.setProperty("--fall-x4", `${(dir * rand(10, 65)).toFixed(0)}px`);
          leaf.style.setProperty("--rx1", `${rand(20, 48).toFixed(0)}deg`);
          leaf.style.setProperty("--ry1", `${rand(-55, -20).toFixed(0)}deg`);
          leaf.style.setProperty("--rz1", `${rand(14, 38).toFixed(0)}deg`);
          leaf.style.setProperty("--rx2", `${rand(-46, -18).toFixed(0)}deg`);
          leaf.style.setProperty("--ry2", `${rand(25, 68).toFixed(0)}deg`);
          leaf.style.setProperty("--rz2", `${rand(-42, -16).toFixed(0)}deg`);
          leaf.style.setProperty("--rz3", `${rand(25, 58).toFixed(0)}deg`);
          leaf.style.setProperty("--rz4", `${rand(40, 85).toFixed(0)}deg`);

          leaf.innerHTML =
            '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><linearGradient id="lfG" x1="8" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#8ec63f"/><stop offset="48%" stop-color="#2e7d32"/><stop offset="100%" stop-color="#0b4628"/>' +
            '</linearGradient></defs>' +
            '<path d="M54 8C34 9 18 20 11 40c-2 5-3 10-3 15 5 0 10-1 15-3 20-7 31-23 31-44Z" fill="url(#lfG)"/>' +
            '<path d="M52 10C37 22 25 36 9 54" stroke="#b8e06c" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>' +
            '<path d="M35 23l-9-2M29 31l-10-1M23 39l-8 1M37 25l3 9M30 33l2 9" stroke="#a6d65b" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>' +
            '</svg>';

          const cleanup = () => leaf.remove();
          leaf.addEventListener("animationend", cleanup, { once: true });
          setTimeout(cleanup, dur * 1000 + 300);

          layer.appendChild(leaf);
        }

        setTimeout(spawnLeaf, rand(2000, 4000));
      }

      setTimeout(spawnLeaf, rand(250, 900));
      });
    };

    if ("requestIdleCallback" in window) {
      requestIdleCallback(startLeaves, { timeout: 1400 });
    } else {
      setTimeout(startLeaves, 900);
    }
  }

  // 3D Parallax Tilt + Automatic 5s Infinite Slider for Exclusive Collections
  const colSlider = document.getElementById("collectionsSlider");
  const colViewport = document.getElementById("collectionsViewport");
  const colTrack = document.getElementById("collectionsTrack");
  const colPrev = document.getElementById("collectionsPrev");
  const colNext = document.getElementById("collectionsNext");
  const colDots = Array.from(document.querySelectorAll("[data-collection-dot]"));

  if (colSlider && colViewport && colTrack) {
    const originals = Array.from(colTrack.children);
    const total = originals.length;
    // Clone first 2 banners for seamless infinite wrap
    originals.slice(0, 2).forEach((el) => {
      const clone = el.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
      colTrack.appendChild(clone);
    });

    let colIdx = 0;
    let colTimer = null;

    function isMobileCol() {
      return window.innerWidth <= 960;
    }

    function updateColDots(logicalIdx) {
      const active = ((logicalIdx % total) + total) % total;
      colDots.forEach((dot, i) => {
        const sel = i === active;
        dot.classList.toggle("is-active", sel);
        dot.setAttribute("aria-selected", String(sel));
      });
    }

    function applyColTransform(animate) {
      const card = colTrack.querySelector(".collection-banner");
      if (!card) return;
      const gap = parseFloat(getComputedStyle(colTrack).gap) || 20;
      const stepPx = card.getBoundingClientRect().width + gap;
      colTrack.style.transition = animate && !reducedMotion
        ? "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
        : "none";
      colTrack.style.transform = `translate3d(${-colIdx * stepPx}px, 0, 0)`;
      updateColDots(colIdx);
    }

    function goCollection(nextIdx) {
      if (nextIdx < 0) {
        colIdx = total;
        applyColTransform(false);
        void colTrack.offsetWidth;
        colIdx = isMobileCol() ? total - 1 : total - 2;
        applyColTransform(true);
        return;
      }
      colIdx = nextIdx;
      applyColTransform(true);
    }

    colTrack.addEventListener("transitionend", () => {
      if (colIdx >= total) {
        colIdx = colIdx % total;
        applyColTransform(false);
      }
    });

    function startColAutoplay() {
      stopColAutoplay();
      if (!reducedMotion) {
        const colSec = colSlider.closest("section");
        colTimer = setInterval(() => {
          if (!colSec || visibleSections.has(colSec)) {
            goCollection(colIdx + (isMobileCol() ? 1 : 2));
          }
        }, 5000);
      }
    }

    function stopColAutoplay() {
      if (colTimer) {
        clearInterval(colTimer);
        colTimer = null;
      }
    }

    colPrev?.addEventListener("click", () => {
      goCollection(colIdx - (isMobileCol() ? 1 : 2));
      startColAutoplay();
    });

    colNext?.addEventListener("click", () => {
      goCollection(colIdx + (isMobileCol() ? 1 : 2));
      startColAutoplay();
    });

    colDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.getAttribute("data-collection-dot")) || 0;
        goCollection(target);
        startColAutoplay();
      });
    });

    colSlider.addEventListener("mouseenter", stopColAutoplay);
    colSlider.addEventListener("mouseleave", startColAutoplay);
    colSlider.addEventListener("focusin", stopColAutoplay);
    colSlider.addEventListener("focusout", startColAutoplay);

    // Touch Swipe Support
    let touchStartX = 0;
    colViewport.addEventListener("touchstart", (e) => {
      touchStartX = e.touches[0].clientX;
      stopColAutoplay();
    }, { passive: true });
    colViewport.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goCollection(dx < 0 ? colIdx + 1 : colIdx - 1);
      }
      startColAutoplay();
    }, { passive: true });

    window.addEventListener("resize", () => applyColTransform(false));
    startColAutoplay();
  }

  if (canHover && !reducedMotion) {
    document.querySelectorAll(".collection-banner").forEach((banner) => {
      banner.addEventListener("mousemove", (e) => {
        const rect = banner.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        banner.style.transform = `perspective(900px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg) translateY(-2px)`;
      });
      banner.addEventListener("mouseleave", () => {
        banner.style.transform = "";
      });
    });
  }
  // Original Google Maps Reviews Slider (populated strictly from user-provided Google Maps screenshot)
  const originalGoogleReviews = [
    {
      name: "Syed Ahmed Ali",
      initial: "S",
      avatarBg: "#1b5e20",
      meta: "Local Guide \u00b7 53 reviews \u00b7 59 photos",
      date: "5 years ago",
      stars: 5,
      text: "Owner Shakeel Bhai is good guy and all staff is cooperative.Cosmetics are original."
    },
    {
      name: "Qamar Islam",
      initial: "Q",
      avatarBg: "#c2185b",
      meta: "1 review \u00b7 8 photos",
      date: "Edited 2 years ago",
      stars: 5,
      text: "One of finest shopping store in Tehsil quaidabad."
    },
    {
      name: "Saad Noman",
      initial: "S",
      avatarBg: "#0b4628",
      meta: "1 review \u00b7 12 photos",
      date: "5 years ago",
      stars: 5,
      text: "\ud83d\ude0a\ud83d\ude0a ..."
    }
  ];

  (function initGoogleReviewsSlider() {
    const slider = document.getElementById("reviewsSlider");
    const viewport = document.getElementById("reviewsViewport");
    const track = document.getElementById("reviewsTrack");
    const prevBtn = document.getElementById("reviewsPrev");
    const nextBtn = document.getElementById("reviewsNext");
    const dotsWrap = document.getElementById("reviewsDots");
    if (!slider || !viewport || !track || originalGoogleReviews.length === 0) return;

    const likedSet = new Set(JSON.parse(localStorage.getItem("hs_liked_reviews") || "[]"));

    function makeCard(r, idx) {
      const card = document.createElement("article");
      card.className = "review-card";
      const isLiked = likedSet.has(idx);
      const starsHtml = "&#9733;".repeat(r.stars) + "&#9734;".repeat(Math.max(0, 5 - r.stars));
      card.innerHTML =
        `<div class="review-card__head">` +
          `<div class="review-card__author">` +
            `<span class="review-card__avatar" style="background:${r.avatarBg}">${r.initial}</span>` +
            `<div><div class="review-card__name">${r.name}</div><div class="review-card__meta">${r.meta}</div></div>` +
          `</div>` +
          `<span class="review-card__date">${r.date}</span>` +
        `</div>` +
        `<div class="review-card__stars" aria-label="${r.stars} out of 5 stars">${starsHtml}</div>` +
        `<div class="review-card__body"><span class="review-card__quote" aria-hidden="true">&ldquo;</span><p class="review-card__text">${r.text}</p></div>` +
        `<div class="review-card__footer">` +
          `<button type="button" class="review-card__action${isLiked ? " is-liked" : ""}" data-review-like="${idx}" aria-pressed="${isLiked}">` +
            `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>` +
            `<span>${isLiked ? "Liked" : "Like"}</span>` +
          `</button>` +
          `<button type="button" class="review-card__action" data-review-share="${idx}">` +
            `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>` +
            `<span>Share</span>` +
          `</button>` +
        `</div>`;
      return card;
    }

    const total = originalGoogleReviews.length;
    originalGoogleReviews.forEach((r, i) => track.appendChild(makeCard(r, i)));
    // Clone trailing cards for seamless infinite loop
    for (let i = 0; i < Math.min(3, total); i++) {
      const clone = makeCard(originalGoogleReviews[i], i);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      originalGoogleReviews.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `products-dot${i === 0 ? " is-active" : ""}`;
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
        dot.setAttribute("aria-label", `Review ${i + 1}`);
        dot.addEventListener("click", () => {
          goReview(i);
          startRevAutoplay();
        });
        dotsWrap.appendChild(dot);
      });
    }

    let revIdx = 0;
    let revTimer = null;
    let revPaused = false;

    function getStepPx() {
      const first = track.firstElementChild;
      if (!first) return 0;
      const gap = parseFloat(getComputedStyle(track).gap) || 18;
      return first.getBoundingClientRect().width + gap;
    }

    function updateRevDots(active) {
      if (!dotsWrap) return;
      dotsWrap.querySelectorAll(".products-dot").forEach((d, i) => {
        const on = i === active;
        d.classList.toggle("is-active", on);
        d.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    function applyRevTransform(animate = true) {
      track.style.transition = animate ? "" : "none";
      track.style.transform = `translate3d(-${revIdx * getStepPx()}px, 0, 0)`;
      if (!animate) void track.offsetWidth;
      updateRevDots(revIdx % total);
    }

    function goReview(next) {
      if (next < 0) {
        revIdx = total;
        applyRevTransform(false);
        revIdx = total - 1;
        applyRevTransform(true);
        return;
      }
      revIdx = next;
      applyRevTransform(true);
    }

    track.addEventListener("transitionend", (e) => {
      if (e.target !== track || e.propertyName !== "transform") return;
      if (revIdx >= total) {
        revIdx = revIdx % total;
        applyRevTransform(false);
      }
    });

    function startRevAutoplay() {
      if (revTimer) clearInterval(revTimer);
      if (reducedMotion || revPaused) return;
      const revSec = slider.closest("section");
      revTimer = setInterval(() => {
        if (!revSec || visibleSections.has(revSec)) {
          goReview(revIdx + 1);
        }
      }, 5000);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { goReview(revIdx - 1); startRevAutoplay(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goReview(revIdx + 1); startRevAutoplay(); });

    slider.addEventListener("mouseenter", () => { revPaused = true; if (revTimer) clearInterval(revTimer); });
    slider.addEventListener("mouseleave", () => { revPaused = false; startRevAutoplay(); });

    let revStartX = 0;
    viewport.addEventListener("touchstart", (e) => { revStartX = e.changedTouches[0].clientX; if (revTimer) clearInterval(revTimer); }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - revStartX;
      if (Math.abs(dx) > 40) goReview(dx < 0 ? revIdx + 1 : revIdx - 1);
      startRevAutoplay();
    }, { passive: true });

    track.addEventListener("click", (e) => {
      const likeBtn = e.target.closest("[data-review-like]");
      if (likeBtn) {
        const idx = Number(likeBtn.getAttribute("data-review-like"));
        if (likedSet.has(idx)) likedSet.delete(idx);
        else likedSet.add(idx);
        localStorage.setItem("hs_liked_reviews", JSON.stringify([...likedSet]));
        const liked = likedSet.has(idx);
        track.querySelectorAll(`[data-review-like="${idx}"]`).forEach((btn) => {
          btn.classList.toggle("is-liked", liked);
          btn.setAttribute("aria-pressed", liked ? "true" : "false");
          const lbl = btn.querySelector("span");
          if (lbl) lbl.textContent = liked ? "Liked" : "Like";
        });
        return;
      }
      const shareBtn = e.target.closest("[data-review-share]");
      if (shareBtn) {
        const idx = Number(shareBtn.getAttribute("data-review-share"));
        const rev = originalGoogleReviews[idx];
        const shareText = `"${rev.text}" — ${rev.name} (Habib And Sons Shopping Centre)`;
        if (navigator.share) {
          navigator.share({ title: "Habib And Sons Review", text: shareText, url: location.href }).catch(() => {});
        } else if (navigator.clipboard) {
          navigator.clipboard.writeText(shareText).then(() => showToast("Review copied to clipboard")).catch(() => {});
        }
      }
    });

    window.addEventListener("resize", () => applyRevTransform(false));
    startRevAutoplay();
  })();

  // Newsletter Validation & Consent Handler (no fake backend subscription success)
  const nlForm = document.getElementById("newsletterForm");
  if (nlForm) {
    nlForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailEl = document.getElementById("newsletterEmail");
      const consentEl = document.getElementById("newsletterConsent");
      const statusEl = document.getElementById("newsletterStatus");
      const email = (emailEl?.value || "").trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!validEmail) {
        if (statusEl) statusEl.textContent = "Please enter a valid email address.";
        emailEl?.focus();
        return;
      }
      if (!consentEl?.checked) {
        if (statusEl) statusEl.textContent = "Please check the consent box to continue.";
        consentEl?.focus();
        return;
      }
      if (statusEl) {
        statusEl.textContent = "Email service is not connected yet — tap 'Get Updates on WhatsApp' below for instant store offers.";
      }
      showToast("Use WhatsApp below for instant updates");
    });
  }

  // Footer Privacy Policy & Terms Toast Handler + Smooth Back to Top
  document.querySelectorAll("[data-policy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.getAttribute("data-policy");
      const msg =
        type === "privacy"
          ? "Privacy Policy: We only use your contact details to respond to your inquiries."
          : "Terms & Conditions: All store offers & stock availability are subject to in-store confirmation.";
      showToast(msg);
    });
  });

  const backToTop = document.getElementById("backToTop");
  if (backToTop) {
    backToTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }
})();
