/* ==========================================================================
   VOLTEDGE — shared cart + site chrome
   --------------------------------------------------------------------------
   Loaded on every page after config.js + products.js.
   • Cart: localStorage bag keyed by id + colour + storage
   • Drawer, badge, toasts, search palette, mobile menu, WhatsApp bubble
   • Shared helpers used by app.js / product.js / checkout.js
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------- cart -- */
  const Cart = {
    lines() {
      let stored = [];
      try {
        stored = JSON.parse(localStorage.getItem(CONFIG.storageKeys.cart) || "[]");
      } catch (error) {
        stored = [];
      }
      if (!Array.isArray(stored)) return [];
      return stored.filter(function (line) {
        return line && line.id && line.qty > 0;
      });
    },

    write(lines) {
      try {
        localStorage.setItem(CONFIG.storageKeys.cart, JSON.stringify(lines));
      } catch (error) {
        /* private mode — the bag still works for this page view */
      }
      document.dispatchEvent(new CustomEvent("cart:change"));
    },

    key(id, color, storage) {
      return [id, color || "", storage || ""].join("::");
    },

    product(id) {
      return PRODUCTS.find(function (p) {
        return p.id === id;
      });
    },

    unitPrice(product, storage) {
      if (!product) return 0;
      const delta = (product.variants.priceDelta || {})[storage] || 0;
      return product.price + delta;
    },

    variantText(line) {
      return [line.color, line.storage].filter(Boolean).join(", ");
    },

    add(id, options) {
      const opts = options || {};
      const product = this.product(id);
      if (!product) return null;
      if (product.stock <= 0) {
        UI.toast("That one just sold out. Ask us on WhatsApp for the next batch.", "error");
        return null;
      }

      const color =
        opts.color || (product.variants.colors[0] && product.variants.colors[0].name) || "";
      const storage =
        opts.storage || (product.variants.storage && product.variants.storage[0]) || "";
      const qty = Math.max(1, Number(opts.qty) || 1);
      const key = this.key(id, color, storage);

      const lines = this.lines();
      const existing = lines.find(function (line) {
        return line.key === key;
      });

      if (existing) {
        existing.qty = Math.min(product.stock, existing.qty + qty);
      } else {
        lines.push({
          key: key,
          id: id,
          color: color,
          storage: storage,
          qty: Math.min(product.stock, qty)
        });
      }

      this.write(lines);
      if (!opts.silent) {
        const variant = this.variantText({ color: color, storage: storage });
        UI.toast(
          product.name + (variant ? " · " + variant : "") + " added to bag",
          "success"
        );
      }
      return lines.find(function (line) {
        return line.key === key;
      });
    },

    setQty(key, qty) {
      const lines = this.lines();
      const line = lines.find(function (item) {
        return item.key === key;
      });
      if (!line) return;
      const product = this.product(line.id);
      const max = product ? Math.max(1, product.stock) : 10;
      line.qty = Math.max(1, Math.min(max, qty));
      this.write(lines);
    },

    remove(key) {
      const lines = this.lines().filter(function (line) {
        return line.key !== key;
      });
      this.write(lines);
    },

    clear() {
      this.write([]);
    },

    count() {
      return this.lines().reduce(function (total, line) {
        return total + line.qty;
      }, 0);
    },

    subtotal() {
      const self = this;
      return this.lines().reduce(function (total, line) {
        const product = self.product(line.id);
        if (!product) return total;
        return total + self.unitPrice(product, line.storage) * line.qty;
      }, 0);
    },

    detailed() {
      const self = this;
      return this.lines()
        .map(function (line) {
          const product = self.product(line.id);
          if (!product) return null;
          const unit = self.unitPrice(product, line.storage);
          return Object.assign({}, line, {
            product: product,
            unit: unit,
            total: unit * line.qty
          });
        })
        .filter(Boolean);
    }
  };

  /* ----------------------------------------------------------------- UI -- */
  const UI = {
    money: formatMoney,

    refreshIcons(root) {
      if (!window.lucide) return;
      try {
        window.lucide.createIcons({
          attrs: { "stroke-width": 1.6 },
          nameAttr: "data-lucide",
          root: root || document
        });
      } catch (error) {
        /* older Lucide builds ignore root; document-wide is fine */
        window.lucide.createIcons({ attrs: { "stroke-width": 1.6 } });
      }
    },

    bindImages(root) {
      const scope = root || document;
      scope.querySelectorAll("img[data-fallback]").forEach(function (img) {
        if (img.dataset.fallbackBound) return;
        img.dataset.fallbackBound = "1";
        if (img.complete) {
          img.classList.add("is-loaded");
        } else {
          img.addEventListener("load", function () {
            img.classList.add("is-loaded");
          });
        }
        img.addEventListener("error", function () {
          if (img.dataset.fallbackUsed) return;
          img.dataset.fallbackUsed = "1";
          img.src = img.dataset.fallback;
          img.classList.add("is-loaded");
        });
      });
    },

    trap(container, opener) {
      const selector =
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      function focusables() {
        return Array.prototype.filter.call(
          container.querySelectorAll(selector),
          function (el) {
            return el.offsetParent !== null;
          }
        );
      }
      function onKeydown(event) {
        if (event.key !== "Tab") return;
        const list = focusables();
        if (!list.length) {
          event.preventDefault();
          return;
        }
        const first = list[0];
        const last = list[list.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      container.addEventListener("keydown", onKeydown);
      const timeout = window.setTimeout(function () {
        const list = focusables();
        if (list.length) list[0].focus();
      }, 60);
      return function release() {
        window.clearTimeout(timeout);
        container.removeEventListener("keydown", onKeydown);
        if (opener && typeof opener.focus === "function" && document.contains(opener)) {
          opener.focus({ preventScroll: true });
        }
      };
    },

    toast(message, type) {
      const kind = type || "info";
      const stack = document.getElementById("toast-stack");
      if (!stack) return;
      while (stack.children.length >= 3) stack.removeChild(stack.firstElementChild);
      const iconName = kind === "error" ? "alert-triangle" : kind === "success" ? "check" : "info";
      const el = document.createElement("div");
      el.className = "toast";
      el.dataset.type = kind;
      el.setAttribute("role", "status");
      el.innerHTML =
        '<span class="toast-icon"><i data-lucide="' +
        iconName +
        '"></i></span><div>' +
        escapeHTML(message) +
        "</div>";
      stack.appendChild(el);
      this.refreshIcons(el);
      requestAnimationFrame(function () {
        el.classList.add("is-in");
      });
      window.setTimeout(function () {
        el.classList.remove("is-in");
        el.classList.add("is-out");
        window.setTimeout(function () {
          el.remove();
        }, 380);
      }, 3600);
    },

    flyToBag(source) {
      if (!source) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = document.querySelector("[data-bag-target]");
      if (reduce || !target || !source.getBoundingClientRect) return;
      const img = source.tagName === "IMG" ? source : source.querySelector("img");
      if (!img) return;
      const from = img.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      if (!from.width || !to.width) return;
      const ghost = document.createElement("div");
      const size = Math.min(90, from.width);
      ghost.style.cssText =
        "position:fixed;z-index:97;left:" +
        (from.left + from.width / 2 - size / 2) +
        "px;top:" +
        (from.top + from.height / 2 - size / 2) +
        "px;width:" +
        size +
        "px;height:" +
        size +
        "px;border-radius:18px;pointer-events:none;overflow:hidden;box-shadow:0 20px 50px -12px rgba(0,0,0,.8)";
      const clone = document.createElement("img");
      clone.src = img.currentSrc || img.src;
      clone.alt = "";
      clone.style.cssText = "width:100%;height:100%;object-fit:cover";
      ghost.appendChild(clone);
      document.body.appendChild(ghost);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const animation = ghost.animate(
        [
          { transform: "translate(0,0) scale(1)", opacity: 1, borderRadius: "18px" },
          {
            transform: "translate(" + dx + "px," + dy + "px) scale(.12)",
            opacity: 0.25,
            borderRadius: "999px"
          }
        ],
        { duration: 620, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }
      );
      animation.onfinish = function () {
        ghost.remove();
      };
      window.setTimeout(function () {
        ghost.remove();
      }, 900);
    },

    closeAll() {
      this.closeSearch();
      this.closeMenu();
      this.closeBag();
    }
  };

  /* --------------------------------------------------- markup: chrome ---- */
  const overlayMarkup = [
    '<div class="overlay" id="bag-overlay" data-close-bag></div>',
    '<aside class="drawer" id="bag-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title" aria-hidden="true">',
    '  <div class="drawer-panel" tabindex="-1">',
    '    <div class="drawer-head">',
    '      <h2 class="drawer-title" id="bag-title">Your bag <span id="bag-line-count">0 items</span></h2>',
    '      <button type="button" class="icon-btn" data-close-bag aria-label="Close bag"><i data-lucide="x"></i></button>',
    "    </div>",
    '    <div class="drawer-body" id="bag-body"></div>',
    '    <div class="drawer-foot" id="bag-foot" hidden>',
    '      <div class="bag-subtotal"><span>Subtotal</span><strong id="bag-subtotal">৳0</strong></div>',
    '      <p class="bag-note">Delivery calculated at checkout · Cash on delivery</p>',
    '      <a href="/checkout" class="btn btn-primary btn-block">Checkout <i data-lucide="arrow-right"></i></a>',
    "    </div>",
    "  </div>",
    "</aside>",
    '<div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden="true">',
    '  <div class="mobile-menu-head">',
    '    <a href="/" class="brand" aria-label="VOLTEDGE home">',
    '      <img src="/assets/img/logo-mark.svg" alt="" width="34" height="34" class="brand-mark" loading="lazy">',
    '      <span><span class="brand-word">VOLTEDGE</span><span class="brand-sub">Midnight tech · Dhaka</span></span>',
    "    </a>",
    '    <button type="button" class="icon-btn" data-close-menu aria-label="Close menu"><i data-lucide="x"></i></button>',
    "  </div>",
    '  <nav class="mobile-menu-links" aria-label="Mobile">',
    '    <a class="mobile-link" href="/#shop">Shop all <i data-lucide="arrow-up-right"></i></a>',
    '    <a class="mobile-link" href="/?category=Smartphone#shop">Phones <i data-lucide="arrow-up-right"></i></a>',
    '    <a class="mobile-link" href="/?category=Smartwatch#shop">Wearables <i data-lucide="arrow-up-right"></i></a>',
    '    <a class="mobile-link" href="/?category=Audio#shop">Audio <i data-lucide="arrow-up-right"></i></a>',
    '    <a class="mobile-link" href="/#deals">Deals <i data-lucide="arrow-up-right"></i></a>',
    '    <a class="mobile-link" href="/policy#delivery">Support <i data-lucide="arrow-up-right"></i></a>',
    "  </nav>",
    '  <div class="mobile-menu-foot">',
    '    <button type="button" class="btn btn-ghost btn-sm" data-open-bag><i data-lucide="shopping-bag"></i> Bag</button>',
    '    <a class="btn btn-wa btn-sm" href="' +
      waLink("Hi, I want to know about a gadget") +
      '" target="_blank" rel="noopener">WhatsApp us</a>',
    "  </div>",
    "</div>",
    '<div class="search-overlay" id="search-overlay" role="dialog" aria-modal="true" aria-label="Search gadgets">',
    '  <div class="search-panel">',
    '    <div class="search-field">',
    '      <i data-lucide="search"></i>',
    '      <input id="search-field" type="search" placeholder="Search phones, watches, earbuds…" autocomplete="off" aria-label="Search products" role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list">',
    '      <span class="kbd">ESC</span>',
    "    </div>",
    '    <div class="search-body" id="search-results" role="listbox" aria-label="Search results"></div>',
    '    <div class="search-foot"><span>↵ open · esc close</span><span>VOLTEDGE catalogue</span></div>',
    "  </div>",
    "</div>",
    '<div class="toast-stack" id="toast-stack" aria-live="polite" aria-atomic="false"></div>',
    '<a class="wa-bubble" id="wa-bubble" href="' +
      waLink("Hi, I want to know about a gadget") +
      '" target="_blank" rel="noopener" aria-label="Chat with VOLTEDGE on WhatsApp">',
    '  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
    '  <span class="wa-tooltip">Ask about any gadget</span>',
    "</a>",
    '<button type="button" class="to-top" id="to-top" aria-label="Back to top"><i data-lucide="arrow-up"></i></button>'
  ].join("");

  /* ------------------------------------------------------- drawer logic -- */
  let drawerTrap = null;
  let drawerOpener = null;

  function renderBag() {
    const body = document.getElementById("bag-body");
    const foot = document.getElementById("bag-foot");
    const countEl = document.getElementById("bag-line-count");
    const subtotalEl = document.getElementById("bag-subtotal");
    if (!body) return;

    const lines = Cart.detailed();
    const count = Cart.count();

    if (countEl) countEl.textContent = count + (count === 1 ? " item" : " items");

    if (!lines.length) {
      foot.hidden = true;
      body.innerHTML =
        '<div class="bag-empty">' +
        '<span class="bag-empty-icon"><i data-lucide="shopping-bag"></i></span>' +
        "<h3>Your bag is empty</h3>" +
        "<p>Add a phone, a watch or a pair of earbuds — your picks stay here.</p>" +
        '<a href="/#shop" class="btn btn-ghost btn-sm" data-close-bag style="margin-top:1.2rem">Browse the shop</a>' +
        "</div>";
      UI.refreshIcons(body);
      return;
    }

    foot.hidden = false;
    body.innerHTML = lines
      .map(function (line) {
        const p = line.product;
        const variant = Cart.variantText(line);
        const name = escapeHTML(p.name);
        const thumb = p.images[0];
        return (
          '<div class="bag-line">' +
          '<a href="/product?id=' +
          encodeURIComponent(p.id) +
          '"><img class="bag-thumb" src="' +
          thumb +
          '" alt="' +
          name +
          '" width="72" height="72" loading="lazy" data-fallback="' +
          fallbackFor(p.category) +
          '"></a>' +
          "<div>" +
          '<a href="/product?id=' +
          encodeURIComponent(p.id) +
          '" class="bag-line-name">' +
          name +
          "</a>" +
          '<p class="bag-line-variant">' +
          escapeHTML(variant || p.category) +
          "</p>" +
          '<p class="bag-line-price">' +
          formatMoney(line.total) +
          "</p>" +
          "</div>" +
          '<div class="bag-line-side">' +
          '<button type="button" class="bag-remove" data-cart-remove="' +
          escapeHTML(line.key) +
          '" aria-label="Remove ' +
          name +
          ' from bag"><i data-lucide="trash-2"></i></button>' +
          '<div class="qty-stepper">' +
          '<button type="button" data-cart-qty="-1" data-key="' +
          escapeHTML(line.key) +
          '" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>' +
          "<span>" +
          line.qty +
          "</span>" +
          '<button type="button" data-cart-qty="1" data-key="' +
          escapeHTML(line.key) +
          '" aria-label="Increase quantity"><i data-lucide="plus"></i></button>' +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    if (subtotalEl) subtotalEl.textContent = formatMoney(Cart.subtotal());
    UI.refreshIcons(body);
    UI.bindImages(body);
  }

  function openBag(opener) {
    UI.closeSearch();
    UI.closeMenu();
    const drawer = document.getElementById("bag-drawer");
    const overlay = document.getElementById("bag-overlay");
    if (!drawer) return;
    drawerOpener = opener || document.activeElement;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.classList.add("is-open");
    document.body.classList.add("is-locked");
    renderBag();
    const panel = drawer.querySelector(".drawer-panel");
    drawerTrap = UI.trap(panel, drawerOpener);
  }

  function closeBag() {
    const drawer = document.getElementById("bag-drawer");
    const overlay = document.getElementById("bag-overlay");
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    if (drawerTrap) {
      drawerTrap();
      drawerTrap = null;
    }
  }

  function syncBadges() {
    const count = Cart.count();
    document.querySelectorAll("[data-bag-count]").forEach(function (el) {
      el.textContent = count;
      el.dataset.empty = count === 0 ? "true" : "false";
      el.setAttribute("aria-label", count + (count === 1 ? " item" : " items") + " in bag");
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    });
  }

  /* -------------------------------------------------------- mobile menu -- */
  let menuTrap = null;
  let menuOpener = null;

  function openMenu(opener) {
    UI.closeSearch();
    closeBag();
    const menu = document.getElementById("mobile-menu");
    if (!menu) return;
    menuOpener = opener || document.activeElement;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    const links = menu.querySelectorAll(".mobile-link");
    links.forEach(function (link, index) {
      link.style.transitionDelay = 90 + index * 45 + "ms";
    });
    menuTrap = UI.trap(menu, menuOpener);
    UI.refreshIcons(menu);
  }

  function closeMenu() {
    const menu = document.getElementById("mobile-menu");
    if (!menu || !menu.classList.contains("is-open")) return;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    menu.querySelectorAll(".mobile-link").forEach(function (link) {
      link.style.transitionDelay = "0ms";
    });
    if (menuTrap) {
      menuTrap();
      menuTrap = null;
    }
  }

  /* ---------------------------------------------------------- search ----- */
  let searchTrap = null;
  let searchOpener = null;
  let activeResult = -1;

  function resultMarkup(product, index) {
    return (
      '<a class="search-result" id="search-option-' +
      index +
      '" role="option" aria-selected="false" href="/product?id=' +
      encodeURIComponent(product.id) +
      '">' +
      '<img src="' +
      product.images[0] +
      '" alt="" width="42" height="42" loading="lazy" data-fallback="' +
      fallbackFor(product.category) +
      '">' +
      '<span class="search-result-body">' +
      '<span class="search-result-name">' +
      escapeHTML(product.name) +
      "</span>" +
      '<span class="search-result-meta">' +
      escapeHTML(product.category) +
      " · ★ " +
      product.rating.toFixed(1) +
      "</span>" +
      "</span>" +
      '<span class="search-result-price">' +
      formatMoney(product.price) +
      "</span>" +
      "</a>"
    );
  }

  function renderSearch(query) {
    const box = document.getElementById("search-results");
    if (!box) return;
    const q = (query || "").trim().toLowerCase();

    if (!q) {
      const featured = PRODUCTS.filter(function (p) {
        return p.featured;
      }).slice(0, 4);
      box.innerHTML =
        '<p class="search-label">Popular searches</p>' +
        '<div class="search-hints">' +
        ['Smartphone', "Earbuds", "Smartwatch", "Power bank", "Smart home"]
          .map(function (term) {
            return '<button type="button" class="search-hint" data-search-term="' + term + '">' + term + "</button>";
          })
          .join("") +
        "</div>" +
        '<p class="search-label">New this week</p>' +
        featured.map(resultMarkup).join("");
      activeResult = -1;
      UI.bindImages(box);
      return;
    }

    const matches = PRODUCTS.filter(function (p) {
      const haystack = [p.name, p.category, p.brandTag || "", p.highlights.join(" "), Object.values(p.specs).join(" ")]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(q) !== -1;
    }).slice(0, 6);

    if (!matches.length) {
      box.innerHTML =
        '<div class="search-empty">' +
        "No gadget matches “" +
        escapeHTML(query) +
        "”. Try a category, or ask us directly." +
        '<div style="margin-top:1rem"><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' +
        waLink("Hi, do you have " + query + " in stock?") +
        '">Ask on WhatsApp</a></div>' +
        "</div>";
      activeResult = -1;
      return;
    }

    box.innerHTML =
      '<p class="search-label">' +
      matches.length +
      " result" +
      (matches.length === 1 ? "" : "s") +
      "</p>" +
      matches.map(resultMarkup).join("");
    activeResult = -1;
    const inputEl = document.getElementById("search-field");
    if (inputEl) inputEl.removeAttribute("aria-activedescendant");
    UI.bindImages(box);
  }

  function openSearch(opener) {
    closeBag();
    closeMenu();
    const overlay = document.getElementById("search-overlay");
    const input = document.getElementById("search-field");
    if (!overlay) return;
    searchOpener = opener || document.activeElement;
    overlay.classList.add("is-open");
    document.body.classList.add("is-locked");
    renderSearch("");
    searchTrap = UI.trap(overlay.querySelector(".search-panel"), searchOpener);
    window.setTimeout(function () {
      input.focus();
    }, 80);
  }

  function closeSearch() {
    const overlay = document.getElementById("search-overlay");
    if (!overlay || !overlay.classList.contains("is-open")) return;
    overlay.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    if (searchTrap) {
      searchTrap();
      searchTrap = null;
    }
  }

  function moveSearchActive(direction) {
    const items = Array.prototype.slice.call(
      document.querySelectorAll("#search-results .search-result")
    );
    if (!items.length) return;
    activeResult = (activeResult + direction + items.length) % items.length;
    items.forEach(function (item, index) {
      item.classList.toggle("is-active", index === activeResult);
      item.setAttribute("aria-selected", index === activeResult ? "true" : "false");
    });
    const inputEl = document.getElementById("search-field");
    if (inputEl) {
      inputEl.setAttribute("aria-activedescendant", "search-option-" + activeResult);
    }
    items[activeResult].scrollIntoView({ block: "nearest" });
  }

  /* ---------------------------------------------------------- image alt -- */
  function fallbackFor(category) {
    const map = {
      Smartphone: "/assets/img/fallback-phone.svg",
      Smartwatch: "/assets/img/fallback-watch.svg",
      Audio: "/assets/img/fallback-audio.svg",
      Power: "/assets/img/fallback-power.svg",
      Accessories: "/assets/img/fallback-accessory.svg",
      "Smart Home": "/assets/img/fallback-home.svg"
    };
    return map[category] || "/assets/img/fallback-phone.svg";
  }

  /* ----------------------------------------------------------- mount ----- */
  function mount() {
    if (document.getElementById("wa-bubble")) return;
    document.body.insertAdjacentHTML("beforeend", overlayMarkup);
    UI.refreshIcons();
    UI.bindImages(document);

    // Delivery charges come from CONFIG only — never hardcode them in markup.
    document.querySelectorAll("[data-delivery-inside]").forEach(function (el) {
      el.textContent = CONFIG.delivery.insideDhaka;
    });
    document.querySelectorAll("[data-delivery-outside]").forEach(function (el) {
      el.textContent = CONFIG.delivery.outsideDhaka;
    });
    document.querySelectorAll("[data-zone-charge]").forEach(function (el) {
      el.textContent =
        el.dataset.zoneCharge === "inside" ? CONFIG.delivery.insideDhaka : CONFIG.delivery.outsideDhaka;
    });

    // Contact details and brand are also owner-editable in config.js.
    const phoneDisplay = CONFIG.support.phoneDisplay || "+" + CONFIG.whatsappNumber;
    document.querySelectorAll("[data-phone-display]").forEach(function (el) {
      el.textContent = phoneDisplay;
    });
    document.querySelectorAll("a[data-phone-link]").forEach(function (link) {
      link.setAttribute("href", "tel:+" + CONFIG.whatsappNumber);
    });
    document.querySelectorAll("[data-email-display]").forEach(function (el) {
      el.textContent = CONFIG.support.email;
    });
    document.querySelectorAll("a[data-email-link]").forEach(function (link) {
      link.setAttribute("href", "mailto:" + CONFIG.support.email);
    });
    document.querySelectorAll("[data-support-address]").forEach(function (el) {
      el.textContent = CONFIG.support.address;
    });
    document.querySelectorAll("[data-support-hours]").forEach(function (el) {
      el.textContent = CONFIG.support.hours;
    });
    document.querySelectorAll("[data-brand]").forEach(function (el) {
      el.textContent = CONFIG.brandName;
    });
    document.querySelectorAll("a[data-wa-text]").forEach(function (link) {
      const text = link.dataset.waText || encodeURIComponent("Hi, I want to know about a gadget");
      link.setAttribute(
        "href",
        "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + text
      );
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener");
    });

    // Keep the static JSON-LD business details in step with config.js.
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (script) {
      try {
        const data = JSON.parse(script.textContent);
        if (!data || typeof data !== "object") return;
        if (data["@type"] === "ElectronicsStore") {
          data.name = CONFIG.brandName;
          data.telephone = "+" + CONFIG.whatsappNumber;
          data.email = CONFIG.support.email;
          if (data.address && typeof data.address === "object") {
            data.address.streetAddress = CONFIG.support.address;
          }
          script.textContent = JSON.stringify(data);
        } else if (data["@type"] === "WebSite") {
          data.name = CONFIG.brandName;
          script.textContent = JSON.stringify(data);
        }
      } catch (error) {
        /* leave malformed or unrelated JSON-LD alone */
      }
    });

    // header scroll state
    const header = document.getElementById("site-header");
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        const y = window.scrollY || window.pageYOffset;
        if (header) header.classList.toggle("is-scrolled", y > 10);
        const toTop = document.getElementById("to-top");
        if (toTop) toTop.classList.toggle("is-visible", y > 640);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // reveal on scroll
    const revealTargets = document.querySelectorAll("[data-reveal]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      revealTargets.forEach(function (el) {
        el.classList.add("is-in");
      });
    } else {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      revealTargets.forEach(function (el) {
        observer.observe(el);
      });
    }

    // years
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    // generic open handlers (delegated)
    document.addEventListener("click", function (event) {
      const bagTrigger = event.target.closest("[data-open-bag]");
      if (bagTrigger) {
        event.preventDefault();
        openBag(bagTrigger);
        return;
      }
      const searchTrigger = event.target.closest("[data-open-search]");
      if (searchTrigger) {
        event.preventDefault();
        openSearch(searchTrigger);
        return;
      }
      const menuTrigger = event.target.closest("[data-open-menu]");
      if (menuTrigger) {
        event.preventDefault();
        openMenu(menuTrigger);
        return;
      }
      if (event.target.closest("[data-close-bag]")) {
        event.preventDefault();
        closeBag();
        return;
      }
      if (event.target.closest("[data-close-menu]")) {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.target.closest("[data-close-search]")) {
        event.preventDefault();
        closeSearch();
        return;
      }
      const hint = event.target.closest("[data-search-term]");
      if (hint) {
        const input = document.getElementById("search-field");
        if (input) {
          input.value = hint.dataset.searchTerm;
          renderSearch(hint.dataset.searchTerm);
          input.focus();
        }
        return;
      }
      const toTop = event.target.closest("#to-top");
      if (toTop) {
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }
    });

    // bag quantity / remove delegation
    document.addEventListener("click", function (event) {
      const removeBtn = event.target.closest("[data-cart-remove]");
      if (removeBtn) {
        Cart.remove(removeBtn.dataset.cartRemove);
        renderBag();
        UI.toast("Item removed from bag", "info");
        return;
      }
      const qtyBtn = event.target.closest("[data-cart-qty]");
      if (qtyBtn) {
        const key = qtyBtn.dataset.key;
        const line = Cart.lines().find(function (item) {
          return item.key === key;
        });
        if (!line) return;
        const delta = Number(qtyBtn.dataset.cartQty);
        const next = line.qty + delta;
        if (next <= 0) {
          Cart.remove(key);
        } else {
          Cart.setQty(key, next);
        }
        renderBag();
      }
    });

    // bag link clicks inside drawer should close it
    document.getElementById("bag-drawer").addEventListener("click", function (event) {
      if (event.target.closest('a[href="/checkout"]')) closeBag();
    });

    // search input + keyboard
    const searchInput = document.getElementById("search-field");
    if (searchInput) {
      let timer = null;
      searchInput.addEventListener("input", function () {
        window.clearTimeout(timer);
        const value = searchInput.value;
        timer = window.setTimeout(function () {
          renderSearch(value);
        }, 90);
      });
      searchInput.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          moveSearchActive(1);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          moveSearchActive(-1);
        } else if (event.key === "Enter") {
          const active = document.querySelector("#search-results .search-result.is-active");
          if (active) {
            event.preventDefault();
            window.location.href = active.getAttribute("href");
          }
        }
      });
    }

    // global keyboard shortcuts
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (document.getElementById("search-overlay").classList.contains("is-open")) {
          closeSearch();
          event.preventDefault();
          return;
        }
        if (document.getElementById("bag-drawer").classList.contains("is-open")) {
          closeBag();
          event.preventDefault();
          return;
        }
        if (document.getElementById("mobile-menu").classList.contains("is-open")) {
          closeMenu();
          event.preventDefault();
        }
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch(document.activeElement);
        return;
      }
      const tag = (event.target.tagName || "").toLowerCase();
      const typing =
        tag === "input" || tag === "textarea" || tag === "select" || event.target.isContentEditable;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        openSearch(document.activeElement);
      }
    });

    // WhatsApp tooltip after 4s, once per browser
    let tipSeen = false;
    try {
      tipSeen = sessionStorage.getItem("gh_wa_tip") === "1";
    } catch (error) {
      tipSeen = false;
    }
    if (!tipSeen) {
      window.setTimeout(function () {
        const bubble = document.getElementById("wa-bubble");
        if (!bubble) return;
        bubble.classList.add("show-tip");
        try {
          sessionStorage.setItem("gh_wa_tip", "1");
        } catch (error) {
          /* ignore */
        }
        window.setTimeout(function () {
          bubble.classList.remove("show-tip");
        }, 5200);
      }, 4000);
    }

    // cart sync across components
    document.addEventListener("cart:change", function () {
      syncBadges();
      renderBag();
    });

    syncBadges();
    renderBag();
  }

  /* ------------------------------------------------------------ export --- */
  UI.openBag = openBag;
  UI.closeBag = closeBag;
  UI.openMenu = openMenu;
  UI.closeMenu = closeMenu;
  UI.openSearch = openSearch;
  UI.closeSearch = closeSearch;

  window.Cart = Cart;
  window.UI = UI;
  window.fallbackFor = fallbackFor;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
