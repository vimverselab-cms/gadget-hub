/* ==========================================================================
   VOLTEDGE — product detail page
   Reads ?id=... from products.js, handles variants, pricing, gallery,
   lightbox, tabs, reviews, related products and the invalid-id state.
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
  const params = new URLSearchParams(window.location.search);
  const product = PRODUCTS.find(function (p) {
    return p.id === params.get("id");
  });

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

  const state = {
    color: "",
    storage: "",
    qty: 1,
    imageIndex: 0,
    lightboxIndex: 0
  };

  /* ------------------------------------------------------------ helpers -- */
  function setMeta(selector, value) {
    const el = $(selector);
    if (el) el.setAttribute("content", value);
  }

  function setText(selector, value) {
    const el = $(selector);
    if (el) el.textContent = value;
  }

  function storageLabel() {
    if (!product) return "Storage";
    if (product.id === "fluxline-100w") return "Length";
    if (product.id === "armorshell-case") return "Size";
    if (product.id === "lumen-smart-bulb") return "Pack";
    if (product.id === "sentinel-cam-2k") return "Card";
    return "Storage";
  }

  function unitPrice() {
    const delta = (product.variants.priceDelta || {})[state.storage] || 0;
    return product.price + delta;
  }

  function oldUnitPrice() {
    if (!product.oldPrice) return 0;
    const delta = (product.variants.priceDelta || {})[state.storage] || 0;
    return product.oldPrice + delta;
  }

  function variantText() {
    return [state.color, state.storage].filter(Boolean).join(" · ");
  }

  function starIcons(count) {
    const n = count || 5;
    return new Array(n)
      .fill("")
      .map(function () {
        return '<i data-lucide="star"></i>';
      })
      .join("");
  }

  function storageDeltaLabel(label) {
    const delta = (product.variants.priceDelta || {})[label] || 0;
    return delta > 0 ? '<span class="delta">+' + formatMoney(delta) + "</span>" : "";
  }

  function updatePrice() {
    const price = unitPrice();
    const old = oldUnitPrice();
    setText("#price-now", formatMoney(price));
    const was = $("#price-was");
    if (was) {
      was.textContent = old ? formatMoney(old) : "";
      was.hidden = !old;
    }
    const pill = $("#discount-pill");
    if (pill) {
      const off = discountPercent(price, old);
      pill.textContent = off ? "-" + off + "% today" : "";
      pill.hidden = !off;
    }
    setText("#bar-price", formatMoney(price));
    setText("#bar-variant", variantText() || product.category);
    updateWhatsApp();
  }

  function updateWhatsApp() {
    if (!product) return;
    const price = unitPrice() * state.qty;
    const lines = [
      "Hi " + CONFIG.brandName + ", I'd like to order this now:",
      "",
      "📱 " + product.name,
      "🎨 Colour: " + (state.color || "Default")
    ];
    if (state.storage) lines.push("💾 " + storageLabel() + ": " + state.storage);
    lines.push("🔢 Quantity: " + state.qty);
    lines.push("🆔 ID: " + product.id);
    lines.push("💰 Price: " + formatMoney(price) + (state.qty > 1 ? " (" + formatMoney(unitPrice()) + " each)" : ""));
    lines.push("");
    lines.push("Is it in stock?");
    const link = waLink(lines.join("\n"));
    const buy = $("#buy-now");
    if (buy) buy.setAttribute("href", link);
    const bar = $("#bar-wa");
    if (bar) bar.setAttribute("href", link);
  }

  /* ------------------------------------------------------------ gallery -- */
  function renderGallery() {
    const main = $("#main-image");
    if (!main) return;
    const images = product.images;
    state.imageIndex = 0;
    state.lightboxIndex = 0;
    main.src = images[0];
    main.alt = product.name + " — " + product.category;
    main.dataset.fallback = fallbackFor(product.category);

    const thumbs = $("#gallery-thumbs");
    if (thumbs) {
      thumbs.innerHTML = images
        .map(function (src, index) {
          return (
            '<button type="button" class="gallery-thumb' +
            (index === 0 ? " is-active" : "") +
            '" data-image-index="' +
            index +
            '" aria-label="View image ' +
            (index + 1) +
            ' of ' +
            images.length +
            '" aria-pressed="' +
            (index === 0 ? "true" : "false") +
            '">' +
            '<img src="' +
            src +
            '" alt="" width="200" height="200" loading="lazy" data-fallback="' +
            fallbackFor(product.category) +
            '">' +
            "</button>"
          );
        })
        .join("");
      thumbs.addEventListener("click", function (event) {
        const button = event.target.closest("[data-image-index]");
        if (!button) return;
        setImage(Number(button.dataset.imageIndex));
      });
      UI.refreshIcons(thumbs);
      UI.bindImages(thumbs);
    }

    const badge = $("#gallery-badge");
    if (badge && product.badge) {
      badge.textContent = product.badge;
      badge.className =
        "gallery-badge badge " +
        (product.badge === "Hot" ? "badge-hot" : product.badge === "New" ? "badge-new" : "badge-deal");
      badge.hidden = false;
    }

    const mainWrap = $("#gallery-main");
    if (mainWrap) {
      mainWrap.addEventListener("click", function (event) {
        if (event.target.closest("#open-lightbox")) return;
        openLightbox(state.imageIndex);
      });
      mainWrap.addEventListener("pointermove", function (event) {
        if (reduceMotion) return;
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        const rect = mainWrap.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        main.style.transform =
          "scale(1.55) translate(" + ((0.5 - px) * 26).toFixed(2) + "%, " + ((0.5 - py) * 26).toFixed(2) + "%)";
      });
      mainWrap.addEventListener("pointerleave", function () {
        main.style.transform = "";
      });
    }

    const open = $("#open-lightbox");
    if (open) {
      open.addEventListener("click", function (event) {
        event.stopPropagation();
        openLightbox(state.imageIndex);
      });
    }
  }

  function setImage(index) {
    const main = $("#main-image");
    const images = product.images;
    if (!main || !images[index]) return;
    state.imageIndex = index;
    state.lightboxIndex = index;
    main.style.opacity = "0";
    window.setTimeout(function () {
      main.src = images[index];
      main.alt = product.name + " — view " + (index + 1);
      main.style.opacity = "1";
    }, 90);
    $$(".gallery-thumb").forEach(function (thumb, i) {
      const active = i === index;
      thumb.classList.toggle("is-active", active);
      thumb.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ----------------------------------------------------------- lightbox -- */
  let lightboxTrap = null;
  let lightboxOpener = null;

  function renderLightbox() {
    const img = $("#lightbox-image");
    const count = $("#lightbox-count");
    if (!img) return;
    const src = product.images[state.lightboxIndex];
    img.dataset.fallback = fallbackFor(product.category);
    delete img.dataset.fallbackUsed;
    img.src = src;
    img.alt = product.name + " — view " + (state.lightboxIndex + 1);
    if (count) count.textContent = state.lightboxIndex + 1 + " / " + product.images.length;
  }

  function openLightbox(index) {
    state.lightboxIndex = index;
    renderLightbox();
    const box = $("#lightbox");
    lightboxOpener = document.activeElement;
    box.classList.add("is-open");
    box.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    lightboxTrap = UI.trap(box, lightboxOpener);
  }

  function closeLightbox() {
    const box = $("#lightbox");
    if (!box || !box.classList.contains("is-open")) return;
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lightboxTrap) {
      lightboxTrap();
      lightboxTrap = null;
    }
  }

  function stepLightbox(direction) {
    const total = product.images.length;
    state.lightboxIndex = (state.lightboxIndex + direction + total) % total;
    state.imageIndex = state.lightboxIndex;
    renderLightbox();
  }

  function initLightbox() {
    const close = $("#lightbox-close");
    const prev = $("#lightbox-prev");
    const next = $("#lightbox-next");
    if (close) close.addEventListener("click", closeLightbox);
    if (prev) {
      prev.addEventListener("click", function () {
        stepLightbox(-1);
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        stepLightbox(1);
      });
    }

    const box = $("#lightbox");
    if (box) {
      box.addEventListener("click", function (event) {
        if (event.target === box) closeLightbox();
      });
      let touchX = null;
      box.addEventListener(
        "touchstart",
        function (event) {
          touchX = event.changedTouches[0].clientX;
        },
        { passive: true }
      );
      box.addEventListener(
        "touchend",
        function (event) {
          if (touchX == null) return;
          const delta = event.changedTouches[0].clientX - touchX;
          if (Math.abs(delta) > 45) stepLightbox(delta > 0 ? -1 : 1);
          touchX = null;
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", function (event) {
      if (!box || !box.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        closeLightbox();
        event.preventDefault();
      } else if (event.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        stepLightbox(1);
      }
    });
  }

  /* -------------------------------------------------------------- variants */
  function wireColors() {
    const wrap = $("#color-options");
    if (!wrap) return;
    wrap.innerHTML = product.variants.colors
      .map(function (color, index) {
        return (
          '<button type="button" class="color-option' +
          (index === 0 ? " is-active" : "") +
          '" data-color="' +
          escapeHTML(color.name) +
          '" aria-label="' +
          escapeHTML(color.name) +
          '" aria-pressed="' +
          (index === 0 ? "true" : "false") +
          '"><span style="background:' +
          color.hex +
          '"></span></button>'
        );
      })
      .join("");
    wrap.addEventListener("click", function (event) {
      const button = event.target.closest("[data-color]");
      if (!button) return;
      state.color = button.dataset.color;
      $$("[data-color]", wrap).forEach(function (el) {
        const active = el === button;
        el.classList.toggle("is-active", active);
        el.setAttribute("aria-pressed", active ? "true" : "false");
      });
      setText("#selected-color", state.color);
      updatePrice();
    });
  }

  function wireStorage() {
    const block = $("#storage-block");
    const wrap = $("#storage-options");
    if (!block || !wrap) return;
    const options = product.variants.storage || [];
    if (!options.length) {
      block.hidden = true;
      return;
    }
    block.hidden = false;
    setText("#storage-label", storageLabel());
    wrap.innerHTML = options
      .map(function (option, index) {
        return (
          '<button type="button" class="storage-pill' +
          (index === 0 ? " is-active" : "") +
          '" data-storage="' +
          escapeHTML(option) +
          '" aria-pressed="' +
          (index === 0 ? "true" : "false") +
          '">' +
          escapeHTML(option) +
          storageDeltaLabel(option) +
          "</button>"
        );
      })
      .join("");
    wrap.addEventListener("click", function (event) {
      const button = event.target.closest("[data-storage]");
      if (!button) return;
      state.storage = button.dataset.storage;
      $$("[data-storage]", wrap).forEach(function (el) {
        const active = el === button;
        el.classList.toggle("is-active", active);
        el.setAttribute("aria-pressed", active ? "true" : "false");
      });
      setText("#selected-storage", state.storage);
      updatePrice();
    });
  }

  function wireQuantity() {
    const minus = $("#qty-minus");
    const plus = $("#qty-plus");
    function sync() {
      setText("#qty-value", state.qty);
      if (minus) minus.disabled = state.qty <= 1;
      if (plus) plus.disabled = state.qty >= Math.max(1, product.stock);
      updatePrice();
    }
    if (minus) {
      minus.addEventListener("click", function () {
        state.qty = Math.max(1, state.qty - 1);
        sync();
      });
    }
    if (plus) {
      plus.addEventListener("click", function () {
        state.qty = Math.min(Math.max(1, product.stock), state.qty + 1);
        sync();
      });
    }
    sync();
  }

  /* --------------------------------------------------------------- add bag */
  let addTimer = null;
  function addToBag(button) {
    const line = Cart.add(product.id, {
      color: state.color,
      storage: state.storage,
      qty: state.qty
    });
    if (!line) return;
    const mainImage = $("#main-image");
    UI.flyToBag(mainImage);
    if (button) {
      const original = button.innerHTML;
      button.innerHTML = '<i data-lucide="check"></i> Added to bag';
      UI.refreshIcons(button);
      window.clearTimeout(addTimer);
      addTimer = window.setTimeout(function () {
        button.innerHTML = original;
        UI.refreshIcons(button);
      }, 1500);
    }
  }

  function wireBuyButtons() {
    const add = $("#add-to-bag");
    if (add) {
      add.addEventListener("click", function () {
        addToBag(add);
      });
    }
    const barAdd = $("#bar-add");
    if (barAdd) {
      barAdd.addEventListener("click", function () {
        addToBag(barAdd);
      });
    }
    const bar = $("#mobile-buy-bar");
    if (bar) bar.style.display = "";
  }

  /* ---------------------------------------------------------------- tabs -- */
  function initTabs() {
    const tabs = $$(".tab-btn");
    if (!tabs.length) return;

    function selectTab(tab) {
      tabs.forEach(function (btn) {
        const active = btn === tab;
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(btn.getAttribute("aria-controls"));
        if (panel) panel.hidden = !active;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        selectTab(tab);
      });
      tab.addEventListener("keydown", function (event) {
        let nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        tabs[nextIndex].focus();
        selectTab(tabs[nextIndex]);
      });
    });
  }

  /* ------------------------------------------------------------- content -- */
  const REVIEW_POOL = {
    Smartphone: [
      {
        name: "Nabila R.",
        city: "Gulshan, Dhaka",
        date: "Verified purchase · 2 weeks ago",
        text: "Battery easily gets me through a full day with maps and hotspot on. The screen is the part I keep showing people."
      },
      {
        name: "Imran S.",
        city: "Mirpur, Dhaka",
        date: "Verified purchase · 1 month ago",
        text: "Ordered on a Thursday, got it Friday noon. Box was sealed and the IMEI matched exactly what they sent on WhatsApp."
      },
      {
        name: "Arafat H.",
        city: "Nasirabad, Chattogram",
        date: "Verified purchase · 3 weeks ago",
        text: "Low-light camera is genuinely good. I switched from a much more expensive phone and honestly don't miss it."
      }
    ],
    Smartwatch: [
      {
        name: "Rubaiya T.",
        city: "Bashundhara, Dhaka",
        date: "Verified purchase · 3 weeks ago",
        text: "The always-on display makes it feel like a proper watch, and I charge it once a week. Sleep data matches how I feel in the morning."
      },
      {
        name: "Dr. Fahim A.",
        city: "Uttara, Dhaka",
        date: "Verified purchase · 2 months ago",
        text: "Comfortable enough to wear at night, which is rare. The SpO2 readings were close to my clinic's device."
      },
      {
        name: "Shovon K.",
        city: "Zindabazar, Sylhet",
        date: "Verified purchase · 2 weeks ago",
        text: "Used it in the pool twice, no issues at all. Strap dries quickly and the screen is still spotless."
      }
    ],
    Audio: [
      {
        name: "Tasnia M.",
        city: "Banani, Dhaka",
        date: "Verified purchase · 1 week ago",
        text: "ANC handles the office AC and traffic on Mirpur Road. Calls are clear on the other side too."
      },
      {
        name: "Rezaul K.",
        city: "Khulshi, Chattogram",
        date: "Verified purchase · 1 month ago",
        text: "Battery genuinely lasts my whole week of commuting. The case is small enough for a jeans pocket."
      },
      {
        name: "Anika S.",
        city: "Dhanmondi, Dhaka",
        date: "Verified purchase · 3 weeks ago",
        text: "Bass is strong without drowning vocals, and the fit is secure for running. No crackle at high volume."
      }
    ],
    Power: [
      {
        name: "Mahin C.",
        city: "Sajek trip, Rangamati",
        date: "Verified purchase · 2 weeks ago",
        text: "Charged my laptop and phone across a three-day trip. The percentage display is far better than guessing with dots."
      },
      {
        name: "Farzana I.",
        city: "Sonargaon, Narayanganj",
        date: "Verified purchase · 1 month ago",
        text: "Slim enough that I forget it's in my bag until I need it. Charges my phone twice with plenty left."
      },
      {
        name: "Shahriar A.",
        city: "Agrabad, Chattogram",
        date: "Verified purchase · 6 weeks ago",
        text: "Solar top-up is slow, as expected, but it saved me during two days of load shedding. The torch is a bonus."
      }
    ],
    Accessories: [
      {
        name: "Adnan R.",
        city: "Motijheel, Dhaka",
        date: "Verified purchase · 2 weeks ago",
        text: "The 100W cable actually charges my laptop at full speed. Braid feels premium and the ends don't bend."
      },
      {
        name: "Sumaiya N.",
        city: "Uttara, Dhaka",
        date: "Verified purchase · 1 month ago",
        text: "One pad replaced three chargers on my bedside table. Watch and buds charge overnight without getting warm."
      },
      {
        name: "Hasib U.",
        city: "Mirpur, Dhaka",
        date: "Verified purchase · 3 weeks ago",
        text: "Case fits tight, buttons still click properly, and the MagSafe ring holds through a car mount. Dropped it twice already."
      }
    ],
    "Smart Home": [
      {
        name: "Maliha S.",
        city: "Sonadanga, Khulna",
        date: "Verified purchase · 3 weeks ago",
        text: "Set the bulbs up in the app in ten minutes. The schedule survived a power cut, which I didn't expect."
      },
      {
        name: "Tanvir H.",
        city: "Agrabad, Chattogram",
        date: "Verified purchase · 1 month ago",
        text: "Camera alerts are fast and the night footage is actually in colour. The privacy shutter is a thoughtful touch."
      },
      {
        name: "Nusrat A.",
        city: "Dhanmondi, Dhaka",
        date: "Verified purchase · 2 weeks ago",
        text: "The speaker hears me over the ceiling fan, which is the real test. Multi-room works without fiddling."
      }
    ]
  };

  function renderReviews() {
    const copy = REVIEW_POOL[product.category] || REVIEW_POOL.Smartphone;
    const list = $("#reviews-list");
    if (list) {
      list.innerHTML = copy
        .map(function (review) {
          return (
            '<article class="review-item">' +
            '<div class="review-item-head"><strong>' +
            escapeHTML(review.name) +
            '</strong><span class="meta">' +
            escapeHTML(review.city) +
            "</span></div>" +
            '<div class="review-stars" aria-label="5 out of 5 stars">' +
            starIcons(5) +
            "</div>" +
            "<p>“" +
            escapeHTML(review.text) +
            "”</p>" +
            '<p class="meta" style="margin-top:0.5rem;font-size:0.63rem;color:#7d8798">' +
            escapeHTML(review.date) +
            "</p>" +
            "</article>"
          );
        })
        .join("");
      UI.refreshIcons(list);
    }

    setText("#big-rating", product.rating.toFixed(1));
    setText("#big-review-count", product.reviews);
    setText("#rating-value", product.rating.toFixed(1));
    setText("#review-count", product.reviews);

    const bigStars = $("#big-stars");
    if (bigStars) {
      bigStars.innerHTML = starIcons(5);
      UI.refreshIcons(bigStars);
    }
  }

  function renderSpecs() {
    const body = $("#spec-body");
    if (!body) return;
    body.innerHTML = Object.keys(product.specs)
      .map(function (key) {
        return (
          "<tr><th scope=\"row\">" +
          escapeHTML(SPEC_LABELS[key] || key) +
          "</th><td>" +
          escapeHTML(product.specs[key]) +
          "</td></tr>"
        );
      })
      .join("");
  }

  function renderInBox() {
    const list = $("#inbox-list");
    if (!list) return;
    const icons = ["package", "cable", "plug-zap", "shield-check", "file-text", "key-round"];
    const items = product.inBox && product.inBox.length ? product.inBox : ["Device", "Charging cable", "Quick start guide"];
    list.innerHTML = items
      .map(function (item, index) {
        return (
          '<div class="inbox-item"><i data-lucide="' +
          icons[index % icons.length] +
          '"></i> ' +
          escapeHTML(item) +
          "</div>"
        );
      })
      .join("");
    UI.refreshIcons(list);
  }

  function renderRelated(target, items) {
    if (!target) return;
    target.innerHTML = items
      .map(function (p) {
        return (
          '<a class="related-card" href="/product?id=' +
          encodeURIComponent(p.id) +
          '">' +
          '<img src="' +
          p.images[0] +
          '" alt="' +
          escapeHTML(p.name) +
          '" width="600" height="450" loading="lazy" data-fallback="' +
          fallbackFor(p.category) +
          '">' +
          '<div class="related-card-body">' +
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
    UI.refreshIcons(target);
    UI.bindImages(target);
  }

  /* ---------------------------------------------------------------- schema */
  function injectSchema() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      image: product.images,
      description: product.description,
      sku: product.id,
      category: product.category,
      brand: { "@type": "Brand", name: CONFIG.brandName },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating,
        reviewCount: product.reviews
      },
      offers: {
        "@type": "Offer",
        url: "https://voltedge.bd/product.html?id=" + product.id,
        priceCurrency: "BDT",
        price: product.price,
        itemCondition: "https://schema.org/NewCondition",
        availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        seller: { "@type": "Organization", name: CONFIG.brandName }
      }
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "product-schema";
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  function updateMeta() {
    const title = product.name + " — " + product.category + " | " + CONFIG.brandName;
    document.title = title;
    setMeta('meta[name="description"]', product.description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', product.description);
    setMeta('meta[property="og:type"]', "product");
    setMeta(
      'meta[property="og:image"]',
      product.images[0].replace("w=900", "w=1200&h=630&fit=crop")
    );
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', product.description);
    setMeta(
      'meta[name="twitter:image"]',
      product.images[0].replace("w=900", "w=1200&h=630&fit=crop")
    );
  }

  /* ------------------------------------------------------------ not found */
  function renderNotFound() {
    document.title = "Gadget not found — " + CONFIG.brandName;
    document.body.classList.remove("has-mobile-bar");
    setMeta('meta[name="description"]', "This gadget is no longer listed. Browse the VOLTEDGE shop or ask us on WhatsApp for the next batch.");
    const main = $("#product-main");
    const related = $("#related-section");
    const notFound = $("#product-not-found");
    const bar = $("#mobile-buy-bar");
    if (main) main.hidden = true;
    if (related) related.hidden = true;
    if (bar) bar.style.display = "none";
    if (notFound) notFound.hidden = false;
    setText("#crumb-name", "Not found");

    const suggestions = PRODUCTS.filter(function (p) {
      return p.featured;
    }).slice(0, 4);
    renderRelated($("#notfound-suggestions"), suggestions);
    UI.refreshIcons();
    UI.bindImages(document);
  }

  /* ---------------------------------------------------------------- boot -- */
  function init() {
    $$("[data-delivery-inside]").forEach(function (el) {
      el.textContent = CONFIG.delivery.insideDhaka;
    });
    $$("[data-delivery-outside]").forEach(function (el) {
      el.textContent = CONFIG.delivery.outsideDhaka;
    });

    if (!product) {
      renderNotFound();
      return;
    }

    state.color = product.variants.colors[0] ? product.variants.colors[0].name : "";
    state.storage = product.variants.storage && product.variants.storage.length ? product.variants.storage[0] : "";

    updateMeta();
    setText("#product-name", product.name);
    setText("#product-category", product.category);
    setText("#product-desc", product.description);
    setText("#overview-text", product.description);
    setText("#selected-color", state.color);
    setText("#selected-storage", state.storage);

    const crumb = $("#crumb-category");
    if (crumb) {
      crumb.textContent = product.category;
      crumb.setAttribute("href", "/?category=" + encodeURIComponent(product.category) + "#shop");
    }
    setText("#crumb-name", product.name);

    const stars = $("#rating-stars");
    if (stars) {
      stars.innerHTML = starIcons(5);
      stars.setAttribute("aria-label", product.rating + " out of 5 stars");
    }

    const stockPill = $("#stock-pill");
    if (stockPill) {
      if (product.stock <= 0) {
        stockPill.textContent = "Sold out";
        stockPill.classList.add("low");
      } else if (product.stock <= 5) {
        stockPill.textContent = "Only " + product.stock + " left in stock";
        stockPill.classList.add("low");
      } else {
        stockPill.textContent = "In stock · ships today";
      }
    }
    const stockNote = $("#stock-note");
    if (stockNote) {
      stockNote.textContent =
        product.stock <= 5 && product.stock > 0
          ? "Selling fast — " + product.stock + " left"
          : product.stock <= 0
          ? "Message us for the next batch"
          : "Ships today if ordered before 5pm";
      if (product.stock <= 5) stockNote.classList.add("low");
    }

    const highlights = $("#highlights");
    if (highlights) {
      highlights.innerHTML = product.highlights
        .map(function (item) {
          return '<span class="chip"><i data-lucide="check"></i> ' + escapeHTML(item) + "</span>";
        })
        .join("");
    }

    renderGallery();
    wireColors();
    wireStorage();
    wireQuantity();
    updatePrice();
    wireBuyButtons();
    initLightbox();
    initTabs();
    renderSpecs();
    renderInBox();
    renderReviews();
    injectSchema();

    const related = PRODUCTS.filter(function (p) {
      return p.category === product.category && p.id !== product.id;
    });
    const fillers = PRODUCTS.filter(function (p) {
      return p.id !== product.id && related.indexOf(p) === -1;
    });
    const finalRelated = related.concat(fillers).slice(0, 4);
    renderRelated($("#related-grid"), finalRelated);

    UI.refreshIcons();
    UI.bindImages(document);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
