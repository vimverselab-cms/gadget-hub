/* ==========================================================================
   VOLTEDGE — landing page logic
   Hero parallax · flash countdown · shop filters · compare tray · FAQ
   Depends on config.js, products.js and cart.js.
   ========================================================================== */

(function () {
  "use strict";

  const $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };
  const $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    category: "All",
    query: "",
    sort: "popular",
    maxPrice: 0,
    rating: 0,
    inStock: false,
    dealsOnly: false,
    shown: 8,
    pageSize: 8,
    compare: []
  };

  const SPEC_LABELS = {
    display: "Display",
    chipset: "Chipset",
    camera: "Camera",
    battery: "Battery",
    charging: "Charging",
    connectivity: "Connectivity",
    waterResistance: "Water resistance",
    sensors: "Sensors",
    compatibility: "Compatibility",
    warranty: "Warranty",
    weight: "Weight",
    driver: "Driver",
    anc: "Noise cancelling",
    output: "Output",
    input: "Input",
    ports: "Ports",
    capacity: "Capacity",
    features: "Features",
    material: "Material",
    drop: "Drop protection",
    thickness: "Thickness",
    length: "Length",
    data: "Data speed",
    build: "Build",
    connectors: "Connectors",
    brightness: "Brightness",
    colors: "Light colours",
    lifespan: "Lifespan",
    resolution: "Resolution",
    nightVision: "Night vision",
    storage: "Storage",
    speaker: "Speaker",
    assistant: "Voice assistant",
    power: "Power",
    app: "App control"
  };

  /* ---------------------------------------------------------- hero 3D ----- */
  function initHero() {
    const rotator = $("#hero-rotator");
    const words = ["Yours.", "Faster.", "Smarter.", "Louder.", "Yours."];
    if (rotator && !reduceMotion) {
      let index = 0;
      window.setInterval(function () {
        rotator.classList.add("is-out");
        window.setTimeout(function () {
          index = (index + 1) % words.length;
          rotator.textContent = words[index];
          rotator.classList.remove("is-out");
        }, 320);
      }, 2800);
    }

    const stage = $("#hero-stage");
    const stage3d = $("#stage-3d");
    if (!stage || !stage3d) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer || reduceMotion) return;

    let frame = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    function loop() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      stage3d.style.setProperty("--ry", currentX.toFixed(2) + "deg");
      stage3d.style.setProperty("--rx", currentY.toFixed(2) + "deg");
      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        frame = requestAnimationFrame(loop);
      } else {
        frame = null;
      }
    }

    stage.addEventListener("pointermove", function (event) {
      const rect = stage.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      targetX = (px - 0.5) * 16;
      targetY = (0.5 - py) * 12;
      if (!frame) frame = requestAnimationFrame(loop);
    });

    stage.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(loop);
    });
  }

  /* --------------------------------------------------------- countdown --- */
  function initCountdown() {
    const countdown = $("#countdown");
    if (!countdown) return;
    const end = new Date(CONFIG.flashDealEndsAt).getTime();
    const nodes = {
      days: $('[data-unit="days"]', countdown),
      hours: $('[data-unit="hours"]', countdown),
      minutes: $('[data-unit="minutes"]', countdown),
      seconds: $('[data-unit="seconds"]', countdown)
    };
    let timer = null;

    function setDigit(node, value) {
      if (!node || node.textContent === value) return;
      node.textContent = value;
      node.classList.remove("flip");
      void node.offsetWidth;
      node.classList.add("flip");
    }

    function tick() {
      const diff = end - Date.now();
      if (isNaN(end) || diff <= 0) {
        countdown.classList.add("is-expired");
        $$(".time-num", countdown).forEach(function (node) {
          node.textContent = "00";
        });
        if (timer) window.clearInterval(timer);
        return;
      }
      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const pad = function (n) {
        return String(n).padStart(2, "0");
      };
      setDigit(nodes.days, pad(days));
      setDigit(nodes.hours, pad(hours));
      setDigit(nodes.minutes, pad(minutes));
      setDigit(nodes.seconds, pad(seconds));
    }

    tick();
    timer = window.setInterval(tick, 1000);
  }

  /* -------------------------------------------------------- deal cards --- */
  function renderDeals() {
    const scroller = $("#deal-scroller");
    if (!scroller) return;
    const deals = PRODUCTS.filter(function (p) {
      return p.deal;
    }).sort(function (a, b) {
      return discountPercent(b.price, b.oldPrice) - discountPercent(a.price, a.oldPrice);
    });

    scroller.innerHTML = deals
      .map(function (p) {
        const off = discountPercent(p.price, p.oldPrice);
        return (
          '<a class="deal-card" href="/product?id=' +
          encodeURIComponent(p.id) +
          '">' +
          '<span class="deal-card-media"><img src="' +
          p.images[0] +
          '" alt="' +
          escapeHTML(p.name) +
          '" width="340" height="260" loading="lazy" data-fallback="' +
          fallbackFor(p.category) +
          '"></span>' +
          '<span class="deal-card-body">' +
          '<span><span class="badge badge-deal">-' +
          off +
          "%</span></span>" +
          '<span class="deal-card-name mt-1.5">' +
          escapeHTML(p.name) +
          "</span>" +
          '<span class="deal-price-row"><span class="now">' +
          formatMoney(p.price) +
          '</span><span class="was">' +
          formatMoney(p.oldPrice) +
          "</span></span>" +
          '<span class="deal-cta">View deal <i data-lucide="arrow-right"></i></span>' +
          "</span>" +
          "</a>"
        );
      })
      .join("");

    UI.refreshIcons(scroller);
    UI.bindImages(scroller);
  }

  /* ---------------------------------------------------------- shop ------- */
  function categoryCount(category) {
    if (category === "All") return PRODUCTS.length;
    return PRODUCTS.filter(function (p) {
      return p.category === category;
    }).length;
  }

  function syncCounts() {
    $$("[data-tab-count]").forEach(function (el) {
      el.textContent = categoryCount(el.dataset.tabCount);
    });
    $$("[data-cat-count]").forEach(function (el) {
      const n = categoryCount(el.dataset.catCount);
      el.textContent = n + (n === 1 ? " product" : " products");
    });
  }

  function setCategory(category, options) {
    const opts = options || {};
    state.category = category;
    state.shown = state.pageSize;
    $$(".filter-tab").forEach(function (tab) {
      const active = tab.dataset.cat === category;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderGrid();
    if (opts.scroll) {
      const shop = $("#shop");
      if (shop) {
        shop.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    }
  }

  function filteredProducts() {
    const q = state.query.trim().toLowerCase();
    return PRODUCTS.filter(function (p) {
      if (state.category !== "All" && p.category !== state.category) return false;
      if (p.price > state.maxPrice) return false;
      if (p.rating < state.rating) return false;
      if (state.inStock && p.stock <= 0) return false;
      if (state.dealsOnly && !p.deal) return false;
      if (q) {
        const haystack = [
          p.name,
          p.category,
          p.highlights.join(" "),
          Object.values(p.specs).join(" "),
          p.description
        ]
          .join(" ")
          .toLowerCase();
        if (haystack.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) {
      if (state.sort === "price-asc") return a.price - b.price;
      if (state.sort === "price-desc") return b.price - a.price;
      if (state.sort === "newest") {
        const aNew = a.badge === "New" ? 1 : 0;
        const bNew = b.badge === "New" ? 1 : 0;
        if (aNew !== bNew) return bNew - aNew;
        return b.rating - a.rating;
      }
      return b.rating * Math.log10(b.reviews + 10) - a.rating * Math.log10(a.reviews + 10);
    });
  }

  function productCard(p) {
    const off = discountPercent(p.price, p.oldPrice);
    const badgeClass = p.badge === "Hot" ? "badge-hot" : p.badge === "New" ? "badge-new" : "badge-deal";
    const compareChecked = state.compare.indexOf(p.id) !== -1;
    const low = p.stock > 0 && p.stock <= 5;
    const stockText = p.stock <= 0 ? "Sold out" : low ? "Only " + p.stock + " left" : "In stock";
    return (
      '<article class="pcard" data-id="' +
      p.id +
      '" style="--glow:rgba(34,211,238,.28)">' +
      '<div class="pcard-media">' +
      '<a href="/product?id=' +
      encodeURIComponent(p.id) +
      '" aria-label="View ' +
      escapeHTML(p.name) +
      '">' +
      '<img src="' +
      p.images[0] +
      '" alt="' +
      escapeHTML(p.name) +
      " — " +
      escapeHTML(p.category) +
      '" width="800" height="600" loading="lazy" data-fallback="' +
      fallbackFor(p.category) +
      '">' +
      "</a>" +
      '<div class="pcard-badges">' +
      (p.badge ? '<span class="badge ' + badgeClass + '">' + escapeHTML(p.badge) + "</span>" : "") +
      (off ? '<span class="pcard-discount">-' + off + "%</span>" : "") +
      "</div>" +
      '<label class="compare-toggle' +
      (compareChecked ? " is-checked" : "") +
      '">' +
      '<input type="checkbox" class="compare-input" data-compare="' +
      p.id +
      '"' +
      (compareChecked ? " checked" : "") +
      ' aria-label="Compare ' +
      escapeHTML(p.name) +
      '">' +
      '<span class="compare-box"><i data-lucide="check"></i></span>' +
      "<span>Compare</span>" +
      "</label>" +
      '<button type="button" class="quick-add" data-quick-add="' +
      p.id +
      '" aria-label="Add ' +
      escapeHTML(p.name) +
      ' to bag"><i data-lucide="shopping-bag"></i></button>' +
      "</div>" +
      '<div class="pcard-body">' +
      '<span class="pcard-cat">' +
      escapeHTML(p.category) +
      "</span>" +
      '<a class="pcard-name" href="/product?id=' +
      encodeURIComponent(p.id) +
      '">' +
      escapeHTML(p.name) +
      "</a>" +
      '<div class="pcard-meta">' +
      '<span class="rating"><i data-lucide="star"></i> ' +
      p.rating.toFixed(1) +
      ' <span class="count">(' +
      p.reviews +
      ")</span></span>" +
      '<span class="swatches" aria-hidden="true">' +
      p.variants.colors
        .slice(0, 3)
        .map(function (c) {
          return (
            '<span class="swatch-dot" style="background:' +
            c.hex +
            '" title="' +
            escapeHTML(c.name) +
            '"></span>'
          );
        })
        .join("") +
      "</span>" +
      "</div>" +
      '<div class="pcard-price"><span class="now">' +
      formatMoney(p.price) +
      "</span>" +
      (p.oldPrice ? '<span class="was">' + formatMoney(p.oldPrice) + "</span>" : "") +
      "</div>" +
      '<div class="mt-1.5"><span class="stock-note' +
      (low ? " low" : "") +
      '">' +
      stockText +
      "</span></div>" +
      "</div>" +
      '<div class="pcard-glare" aria-hidden="true"></div>' +
      "</article>"
    );
  }

  function attachTilt(root) {
    if (reduceMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    $$(".pcard", root).forEach(function (card) {
      let frame = null;
      let latest = null;
      card.addEventListener("pointermove", function (event) {
        latest = event;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          if (!latest) return;
          const rect = card.getBoundingClientRect();
          const px = (latest.clientX - rect.left) / rect.width;
          const py = (latest.clientY - rect.top) / rect.height;
          card.style.transform =
            "perspective(900px) rotateX(" +
            ((0.5 - py) * 6).toFixed(2) +
            "deg) rotateY(" +
            ((px - 0.5) * 7).toFixed(2) +
            "deg) translateY(-3px)";
          card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        });
      });
      card.addEventListener("pointerleave", function () {
        latest = null;
        if (frame) cancelAnimationFrame(frame);
        frame = null;
        card.style.transform = "";
      });
    });
  }

  function renderGrid() {
    const grid = $("#product-grid");
    if (!grid) return;
    const products = filteredProducts();
    const visible = products.slice(0, state.shown);

    grid.innerHTML = visible.map(productCard).join("");
    UI.refreshIcons(grid);
    UI.bindImages(grid);
    attachTilt(grid);

    const empty = $("#product-empty");
    empty.classList.toggle("hidden", products.length > 0);
    const emptyCopy = $("#empty-copy");
    if (emptyCopy && state.query) {
      emptyCopy.textContent =
        'No gadget matches “' +
        state.query +
        '”. Try “watch”, “audio” or ask us directly on WhatsApp.';
    } else if (emptyCopy) {
      emptyCopy.textContent =
        "Try a different category, raise the price cap, or clear the filters and start again.";
    }

    const count = $("#result-count");
    if (count) {
      count.textContent = products.length + (products.length === 1 ? " product" : " products");
    }
    const progress = $("#product-count");
    if (progress) {
      progress.textContent =
        products.length === 0
          ? "0 results"
          : "Showing " +
            visible.length +
            " of " +
            products.length +
            " · Prices in BDT";
    }
    const loadMore = $("#load-more");
    if (loadMore) loadMore.hidden = visible.length >= products.length || products.length === 0;

    syncCompareInputs();
  }

  function resetShop() {
    state.category = "All";
    state.query = "";
    state.sort = "popular";
    state.rating = 0;
    state.inStock = false;
    state.dealsOnly = false;
    state.maxPrice = Number($("#price-range").max);
    state.shown = state.pageSize;

    const search = $("#shop-search");
    if (search) search.value = "";
    const clearSearch = $("#clear-shop-search");
    if (clearSearch) clearSearch.classList.add("hidden");
    const sort = $("#sort-select");
    if (sort) sort.value = "popular";
    const price = $("#price-range");
    if (price) price.value = price.max;
    const priceValue = $("#price-value");
    if (priceValue) priceValue.textContent = formatMoney(state.maxPrice);
    const inStock = $("#in-stock-only");
    if (inStock) inStock.checked = false;
    const dealsOnly = $("#deals-only");
    if (dealsOnly) dealsOnly.checked = false;

    $$(".rating-chip").forEach(function (chip) {
      chip.classList.toggle("is-active", chip.dataset.rating === "0");
    });
    $$(".filter-tab").forEach(function (tab) {
      const active = tab.dataset.cat === "All";
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderGrid();
  }

  function initShop() {
    const maxProductPrice = Math.max.apply(
      null,
      PRODUCTS.map(function (p) {
        return p.price;
      })
    );
    const sliderMax = Math.ceil(maxProductPrice / 5000) * 5000;
    state.maxPrice = sliderMax;

    const slider = $("#price-range");
    if (slider) {
      slider.max = String(sliderMax);
      slider.value = String(sliderMax);
    }
    const priceValue = $("#price-value");
    const priceMaxLabel = $("#price-max-label");
    if (priceValue) priceValue.textContent = formatMoney(sliderMax);
    if (priceMaxLabel) priceMaxLabel.textContent = formatMoney(sliderMax);

    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("category");
    if (fromUrl && ["Smartphone", "Smartwatch", "Audio", "Power", "Accessories", "Smart Home"].indexOf(fromUrl) !== -1) {
      state.category = fromUrl;
    }
    const queryFromUrl = params.get("q");
    if (queryFromUrl) state.query = queryFromUrl;

    $$(".filter-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        setCategory(tab.dataset.cat);
      });
    });

    $$("[data-cat-filter]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        setCategory(link.dataset.catFilter, { scroll: true });
      });
    });

    const search = $("#shop-search");
    const clearSearch = $("#clear-shop-search");
    if (search) {
      if (state.query) {
        search.value = state.query;
        if (clearSearch) clearSearch.classList.remove("hidden");
      }
      let timer = null;
      search.addEventListener("input", function () {
        if (clearSearch) clearSearch.classList.toggle("hidden", !search.value);
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          state.query = search.value;
          state.shown = state.pageSize;
          renderGrid();
        }, 110);
      });
    }
    if (clearSearch) {
      clearSearch.addEventListener("click", function () {
        if (search) search.value = "";
        state.query = "";
        state.shown = state.pageSize;
        clearSearch.classList.add("hidden");
        renderGrid();
        if (search) search.focus();
      });
    }

    const sort = $("#sort-select");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        state.shown = state.pageSize;
        renderGrid();
      });
    }

    if (slider) {
      slider.addEventListener("input", function () {
        state.maxPrice = Number(slider.value);
        if (priceValue) priceValue.textContent = formatMoney(state.maxPrice);
        state.shown = state.pageSize;
        renderGrid();
      });
    }

    $$(".rating-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.rating = Number(chip.dataset.rating);
        $$(".rating-chip").forEach(function (other) {
          other.classList.toggle("is-active", other === chip);
        });
        state.shown = state.pageSize;
        renderGrid();
      });
    });

    const inStock = $("#in-stock-only");
    if (inStock) {
      inStock.addEventListener("change", function () {
        state.inStock = inStock.checked;
        state.shown = state.pageSize;
        renderGrid();
      });
    }
    const dealsOnly = $("#deals-only");
    if (dealsOnly) {
      dealsOnly.addEventListener("change", function () {
        state.dealsOnly = dealsOnly.checked;
        state.shown = state.pageSize;
        renderGrid();
      });
    }

    const clearFilters = $("#clear-filters");
    if (clearFilters) clearFilters.addEventListener("click", resetShop);
    const resetFilters = $("#reset-filters");
    if (resetFilters) resetFilters.addEventListener("click", resetShop);

    const filterToggle = $("#filter-toggle");
    const filterPanel = $("#filter-panel");
    if (filterToggle && filterPanel) {
      filterToggle.addEventListener("click", function () {
        const open = filterPanel.classList.toggle("is-open");
        filterToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    const loadMore = $("#load-more");
    if (loadMore) {
      loadMore.addEventListener("click", function () {
        state.shown += state.pageSize;
        renderGrid();
      });
    }

    const askCompare = $("#ask-compare");
    if (askCompare) {
      askCompare.addEventListener("click", function () {
        UI.toast("Tick “Compare” on two or three cards to open the spec table.", "info");
        const grid = $("#product-grid");
        if (grid) grid.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      });
    }

    // quick add (delegated, survives re-renders)
    const grid = $("#product-grid");
    if (grid) {
      grid.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-quick-add]");
        if (!btn) return;
        event.preventDefault();
        const id = btn.dataset.quickAdd;
        const added = Cart.add(id);
        if (added) {
          UI.flyToBag(btn.closest(".pcard").querySelector("img"));
        }
      });
      grid.addEventListener("change", function (event) {
        const input = event.target.closest("[data-compare]");
        if (input) toggleCompare(input.dataset.compare, input.checked, input);
      });
    }

    // scroll CTA that asks for sub-20k gear
    $$("[data-max-price]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.maxPrice = Number(btn.dataset.maxPrice);
        if (slider) slider.value = String(state.maxPrice);
        if (priceValue) priceValue.textContent = formatMoney(state.maxPrice);
        state.shown = state.pageSize;
        renderGrid();
        $("#shop").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });

    syncCounts();
    setCategory(state.category);
    if (queryFromUrl) {
      const shop = $("#shop");
      if (shop) {
        window.setTimeout(function () {
          shop.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        }, 180);
      }
    }
  }

  /* ------------------------------------------------------- new arrivals -- */
  function renderNewArrivals() {
    const scroller = $("#new-arrivals");
    if (!scroller) return;
    const items = PRODUCTS.filter(function (p) {
      return p.featured;
    }).slice(0, 8);

    scroller.innerHTML = items
      .map(function (p) {
        return (
          '<a class="new-card" href="/product?id=' +
          encodeURIComponent(p.id) +
          '">' +
          '<img src="' +
          p.images[0] +
          '" alt="' +
          escapeHTML(p.name) +
          '" width="600" height="412" loading="lazy" data-fallback="' +
          fallbackFor(p.category) +
          '">' +
          '<div class="new-card-body">' +
          '<span class="pcard-cat">' +
          escapeHTML(p.category) +
          "</span>" +
          '<p class="pcard-name mt-1">' +
          escapeHTML(p.name) +
          "</p>" +
          '<div class="mt-2 flex items-center justify-between gap-2">' +
          '<span class="pcard-price"><span class="now">' +
          formatMoney(p.price) +
          "</span></span>" +
          '<span class="rating"><i data-lucide="star"></i> ' +
          p.rating.toFixed(1) +
          "</span>" +
          "</div>" +
          "</div>" +
          "</a>"
        );
      })
      .join("");

    UI.refreshIcons(scroller);
    UI.bindImages(scroller);

    const prev = $("#new-prev");
    const next = $("#new-next");
    const step = 300;
    if (prev) {
      prev.addEventListener("click", function () {
        scroller.scrollBy({ left: -step, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        scroller.scrollBy({ left: step, behavior: reduceMotion ? "auto" : "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------ compare -- */
  let compareTrap = null;

  function loadCompare() {
    try {
      const stored = JSON.parse(localStorage.getItem(CONFIG.storageKeys.compare) || "[]");
      if (Array.isArray(stored)) {
        state.compare = stored
          .filter(function (id) {
            return PRODUCTS.some(function (p) {
              return p.id === id;
            });
          })
          .slice(0, 3);
      }
    } catch (error) {
      state.compare = [];
    }
  }

  function persistCompare() {
    try {
      localStorage.setItem(CONFIG.storageKeys.compare, JSON.stringify(state.compare));
    } catch (error) {
      /* ignore storage failures */
    }
  }

  function toggleCompare(id, checked, input) {
    if (checked) {
      if (state.compare.indexOf(id) === -1) {
        if (state.compare.length >= 3) {
          if (input) input.checked = false;
          UI.toast("Compare takes three at a time. Remove one to add another.", "error");
          return;
        }
        state.compare.push(id);
      }
    } else {
      state.compare = state.compare.filter(function (item) {
        return item !== id;
      });
    }
    persistCompare();
    updateCompareUI();
  }

  function syncCompareInputs() {
    $$("[data-compare]").forEach(function (input) {
      const checked = state.compare.indexOf(input.dataset.compare) !== -1;
      input.checked = checked;
      input.closest(".compare-toggle").classList.toggle("is-checked", checked);
    });
  }

  function updateCompareUI() {
    syncCompareInputs();
    const tray = $("#compare-tray");
    const thumbs = $("#compare-thumbs");
    const label = $("#compare-label");
    const openBtn = $("#compare-open");
    if (!tray || !thumbs) return;

    tray.classList.toggle("is-open", state.compare.length > 0);
    thumbs.innerHTML = state.compare
      .map(function (id) {
        const p = Cart.product(id);
        if (!p) return "";
        return (
          '<span class="compare-thumb">' +
          '<img src="' +
          p.images[0] +
          '" alt="' +
          escapeHTML(p.name) +
          '" width="46" height="46" data-fallback="' +
          fallbackFor(p.category) +
          '">' +
          '<button type="button" data-compare-remove="' +
          p.id +
          '" aria-label="Remove ' +
          escapeHTML(p.name) +
          ' from comparison"><i data-lucide="x"></i></button>' +
          "</span>"
        );
      })
      .join("");
    UI.refreshIcons(thumbs);
    UI.bindImages(thumbs);

    if (label) {
      label.textContent =
        state.compare.length === 0
          ? "Select 2–3 gadgets"
          : state.compare.length === 1
          ? "1 selected · add one more"
          : state.compare.length === 2
          ? "2 selected · compare or add one"
          : "3 selected · ready";
    }
    if (openBtn) openBtn.disabled = state.compare.length < 2;
  }

  function openCompare() {
    if (state.compare.length < 2) {
      UI.toast("Pick at least two gadgets to compare.", "error");
      return;
    }
    const items = state.compare
      .map(function (id) {
        return Cart.product(id);
      })
      .filter(Boolean);

    const specKeys = [];
    items.forEach(function (p) {
      Object.keys(p.specs).forEach(function (key) {
        if (specKeys.indexOf(key) === -1) specKeys.push(key);
      });
    });

    let html =
      '<div style="overflow-x:auto"><table class="compare-table"><thead><tr><th scope="col">Gadget</th>';
    items.forEach(function (p) {
      html +=
        "<th scope=\"col\"><div class=\"compare-product\">" +
        '<img src="' +
        p.images[0] +
        '" alt="' +
        escapeHTML(p.name) +
        '" width="140" height="105" data-fallback="' +
        fallbackFor(p.category) +
        '">' +
        "<strong>" +
        escapeHTML(p.name) +
        "</strong>" +
        '<span class="text-[10px] uppercase tracking-[0.14em] text-mist">' +
        escapeHTML(p.category) +
        "</span>" +
        '<button type="button" data-compare-remove="' +
        p.id +
        '">Remove</button>' +
        "</div></th>";
    });
    html += "</tr></thead><tbody>";

    html +=
      '<tr><th scope="row">Price</th>' +
      items
        .map(function (p) {
          return '<td class="font-display text-cyan" style="font-size:0.95rem">' + formatMoney(p.price) + "</td>";
        })
        .join("") +
      "</tr>";
    html +=
      '<tr><th scope="row">Rating</th>' +
      items
        .map(function (p) {
          return "<td>★ " + p.rating.toFixed(1) + " · " + p.reviews + " reviews</td>";
        })
        .join("") +
      "</tr>";
    html +=
      '<tr><th scope="row">Stock</th>' +
      items
        .map(function (p) {
          return "<td>" + (p.stock <= 0 ? "Sold out" : p.stock + " units") + "</td>";
        })
        .join("") +
      "</tr>";
    html +=
      '<tr><th scope="row">Colours</th>' +
      items
        .map(function (p) {
          return "<td>" + escapeHTML(p.variants.colors.map(function (c) { return c.name; }).join(", ")) + "</td>";
        })
        .join("") +
      "</tr>";

    specKeys.forEach(function (key) {
      const has = items.some(function (p) {
        return p.specs[key];
      });
      if (!has) return;
      html +=
        '<tr><th scope="row">' +
        escapeHTML(SPEC_LABELS[key] || key) +
        "</th>" +
        items
          .map(function (p) {
            return "<td>" + escapeHTML(p.specs[key] || "—") + "</td>";
          })
          .join("") +
        "</tr>";
    });

    html += "</tbody></table></div>";
    const body = $("#compare-body");
    body.innerHTML = html;
    UI.refreshIcons(body);
    UI.bindImages(body);

    const modal = $("#compare-modal");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    compareTrap = UI.trap(modal.querySelector(".modal-panel"), document.activeElement);
  }

  function closeCompare() {
    const modal = $("#compare-modal");
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (compareTrap) {
      compareTrap();
      compareTrap = null;
    }
  }

  function initCompare() {
    loadCompare();
    updateCompareUI();

    const tray = $("#compare-tray");
    if (tray) {
      tray.addEventListener("click", function (event) {
        const remove = event.target.closest("[data-compare-remove]");
        if (!remove) return;
        state.compare = state.compare.filter(function (id) {
          return id !== remove.dataset.compareRemove;
        });
        persistCompare();
        updateCompareUI();
      });
    }

    const openBtn = $("#compare-open");
    if (openBtn) openBtn.addEventListener("click", openCompare);

    const clearBtn = $("#compare-clear");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.compare = [];
        persistCompare();
        updateCompareUI();
      });
    }

    document.addEventListener("click", function (event) {
      if (event.target.closest("[data-close-compare]")) {
        closeCompare();
        return;
      }
      if (event.target.closest("#compare-body [data-compare-remove]")) {
        const id = event.target.closest("[data-compare-remove]").dataset.compareRemove;
        state.compare = state.compare.filter(function (item) {
          return item !== id;
        });
        persistCompare();
        updateCompareUI();
        closeCompare();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeCompare();
    });
  }

  /* ---------------------------------------------------------------- faq -- */
  function initFaq() {
    const items = $$(".faq-item");
    function openItem(item) {
      items.forEach(function (other) {
        const panel = $(".faq-panel", other);
        const button = $(".faq-q", other);
        if (!panel || !button) return;
        const active = other === item;
        other.classList.toggle("is-open", active);
        button.setAttribute("aria-expanded", active ? "true" : "false");
        panel.setAttribute("aria-hidden", active ? "false" : "true");
        panel.style.maxHeight = active ? panel.scrollHeight + "px" : "0px";
      });
    }

    items.forEach(function (item) {
      const button = $(".faq-q", item);
      if (!button) return;
      button.addEventListener("click", function () {
        if (item.classList.contains("is-open")) {
          item.classList.remove("is-open");
          button.setAttribute("aria-expanded", "false");
          const panel = $(".faq-panel", item);
          if (panel) panel.style.maxHeight = "0px";
        } else {
          openItem(item);
        }
      });
    });

    const initiallyOpen = items.find(function (item) {
      return item.classList.contains("is-open");
    });
    items.forEach(function (item) {
      const panel = $(".faq-panel", item);
      if (panel) {
        panel.setAttribute("aria-hidden", item.classList.contains("is-open") ? "false" : "true");
      }
    });
    if (initiallyOpen) {
      const panel = $(".faq-panel", initiallyOpen);
      if (panel) panel.style.maxHeight = panel.scrollHeight + "px";
    }

    let resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        const open = $(".faq-item.is-open .faq-panel");
        if (open) open.style.maxHeight = open.scrollHeight + "px";
      }, 150);
    });
  }

  /* --------------------------------------------------------------- boot -- */
  function init() {
    initHero();
    initCountdown();
    renderDeals();
    initShop();
    renderNewArrivals();
    initCompare();
    initFaq();
    UI.refreshIcons();
    UI.bindImages(document);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
