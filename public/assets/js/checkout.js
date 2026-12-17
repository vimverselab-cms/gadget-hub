/* ==========================================================================
   VOLTEDGE — checkout
   Address autofill · delivery zones from CONFIG · validation · totals ·
   WhatsApp order handoff + success state. No backend, no payment gateway.
   ========================================================================== */

(function () {
  "use strict";

  const $ = function (selector) {
    return document.querySelector(selector);
  };
  const $$ = function (selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const DIVISIONS = {
    Dhaka: ["Dhaka", "Gazipur", "Narayanganj", "Manikganj", "Munshiganj", "Narsingdi", "Tangail", "Kishoreganj", "Faridpur", "Gopalganj", "Madaripur", "Rajbari", "Shariatpur"],
    Chattogram: ["Chattogram", "Cox's Bazar", "Cumilla", "Brahmanbaria", "Chandpur", "Feni", "Noakhali", "Lakshmipur", "Khagrachhari", "Rangamati", "Bandarban"],
    Rajshahi: ["Rajshahi", "Bogura", "Joypurhat", "Naogaon", "Natore", "Chapainawabganj", "Pabna", "Sirajganj"],
    Khulna: ["Khulna", "Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira"],
    Barishal: ["Barishal", "Barguna", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
    Sylhet: ["Sylhet", "Habiganj", "Moulvibazar", "Sunamganj"],
    Rangpur: ["Rangpur", "Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Thakurgaon"],
    Mymensingh: ["Mymensingh", "Jamalpur", "Netrokona", "Sherpur"]
  };

  const state = {
    zone: "inside",
    completed: false
  };

  let savedAddress = null;

  const FORM_FIELDS = [
    {
      input: "full-name",
      error: "err-name",
      field: "field-name",
      validate: function (value) {
        return value.trim().length >= 2 ? "" : "Please enter your full name.";
      }
    },
    {
      input: "phone",
      error: "err-phone",
      field: "field-phone",
      validate: function (value) {
        return /^01[3-9]\d{8}$/.test(normalizePhone(value))
          ? ""
          : "Enter a valid 11-digit number starting 01 (e.g. 01712345678).";
      }
    },
    {
      input: "address",
      error: "err-address",
      field: "field-address",
      validate: function (value) {
        return value.trim().length >= 10 ? "" : "Add a little more detail so the rider can find you.";
      }
    },
    {
      input: "area",
      error: "err-area",
      field: "field-area",
      validate: function (value) {
        return value.trim().length >= 2 ? "" : "Which area or thana?";
      }
    },
    {
      input: "district",
      error: "err-district",
      field: "field-district",
      validate: function (value) {
        return value ? "" : "Please choose a district.";
      }
    }
  ];

  /* ------------------------------------------------------------- helpers -- */
  function normalizePhone(value) {
    let digits = String(value || "").replace(/\D/g, "");
    if (digits.indexOf("880") === 0) digits = "0" + digits.slice(3);
    if (digits.length === 10 && digits.charAt(0) === "1") digits = "0" + digits;
    return digits;
  }

  function zoneCharge() {
    return state.zone === "inside" ? CONFIG.delivery.insideDhaka : CONFIG.delivery.outsideDhaka;
  }

  function zoneName() {
    return state.zone === "inside" ? "Inside Dhaka" : "Outside Dhaka";
  }

  function showFormError(message) {
    const el = $("#form-error");
    if (!el) return;
    el.textContent = message;
    el.classList.toggle("is-visible", Boolean(message));
  }

  function fillCharges() {
    $$("[data-zone-charge]").forEach(function (el) {
      el.textContent = el.dataset.zoneCharge === "inside" ? CONFIG.delivery.insideDhaka : CONFIG.delivery.outsideDhaka;
    });
    $$("[data-delivery-inside]").forEach(function (el) {
      el.textContent = CONFIG.delivery.insideDhaka;
    });
    $$("[data-delivery-outside]").forEach(function (el) {
      el.textContent = CONFIG.delivery.outsideDhaka;
    });
  }

  function buildDistricts() {
    const select = $("#district");
    if (!select) return;
    Object.keys(DIVISIONS).forEach(function (division) {
      const group = document.createElement("optgroup");
      group.label = division;
      DIVISIONS[division].forEach(function (district) {
        const option = document.createElement("option");
        option.value = district;
        option.textContent = district;
        group.appendChild(option);
      });
      select.appendChild(group);
    });
  }

  function setZone(value, refresh) {
    state.zone = value === "outside" ? "outside" : "inside";
    const inside = $("#zone-inside");
    const outside = $("#zone-outside");
    if (inside) inside.checked = state.zone === "inside";
    if (outside) outside.checked = state.zone === "outside";
    const insideCard = $("#zone-card-inside");
    const outsideCard = $("#zone-card-outside");
    if (insideCard) insideCard.classList.toggle("is-selected", state.zone === "inside");
    if (outsideCard) outsideCard.classList.toggle("is-selected", state.zone === "outside");
    const label = $("#summary-delivery-label");
    if (label) label.textContent = "Delivery · " + zoneName();
    if (refresh !== false) updateTotals();
  }

  function updateTotals() {
    const subtotal = Cart.subtotal();
    const delivery = zoneCharge();
    const total = subtotal + delivery;
    const set = function (selector, value) {
      const el = $(selector);
      if (el) el.textContent = value;
    };
    set("#summary-subtotal", formatMoney(subtotal));
    set("#summary-delivery", formatMoney(delivery));
    set("#summary-total", formatMoney(total));
    set("#mobile-total", formatMoney(total));
  }

  /* ------------------------------------------------------------- summary -- */
  function renderSummary() {
    if (state.completed) return;
    const lines = Cart.detailed();
    const list = $("#summary-lines");
    const emptyBox = $("#summary-empty");
    const foot = $("#summary-foot");
    const layout = $("#checkout-layout");
    const pageEmpty = $("#checkout-empty");
    const submit = $("#place-order");
    if (!list) return;

    if (!lines.length) {
      list.innerHTML = "";
      list.hidden = true;
      if (emptyBox) emptyBox.hidden = false;
      if (foot) foot.hidden = true;
      if (submit) submit.disabled = true;
      if (layout) layout.hidden = true;
      if (pageEmpty) pageEmpty.hidden = false;
      return;
    }

    if (layout) layout.hidden = false;
    if (pageEmpty) pageEmpty.hidden = true;
    list.hidden = false;
    if (emptyBox) emptyBox.hidden = true;
    if (foot) foot.hidden = false;
    if (submit) submit.disabled = false;

    list.innerHTML = lines
      .map(function (line) {
        const p = line.product;
        const max = Math.max(1, p.stock);
        return (
          '<div class="summary-line">' +
          '<img src="' +
          p.images[0] +
          '" alt="' +
          escapeHTML(p.name) +
          '" width="56" height="56" loading="lazy" data-fallback="' +
          fallbackFor(p.category) +
          '">' +
          "<div>" +
          '<p class="summary-line-name">' +
          escapeHTML(p.name) +
          "</p>" +
          '<p class="summary-line-variant">' +
          escapeHTML(Cart.variantText(line) || p.category) +
          "</p>" +
          '<div class="qty-stepper">' +
          '<button type="button" data-summary-qty="-1" data-key="' +
          escapeHTML(line.key) +
          '" aria-label="Decrease quantity"' +
          (line.qty <= 1 ? " disabled" : "") +
          '><i data-lucide="minus"></i></button>' +
          "<span>" +
          line.qty +
          "</span>" +
          '<button type="button" data-summary-qty="1" data-key="' +
          escapeHTML(line.key) +
          '" aria-label="Increase quantity"' +
          (line.qty >= max ? " disabled" : "") +
          '><i data-lucide="plus"></i></button>' +
          "</div>" +
          "</div>" +
          '<div class="summary-line-price">' +
          "<span>" +
          formatMoney(line.total) +
          "</span>" +
          '<button type="button" class="summary-remove" data-summary-remove="' +
          escapeHTML(line.key) +
          '"><i data-lucide="trash-2"></i> Remove</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    UI.refreshIcons(list);
    UI.bindImages(list);
    updateTotals();
  }

  /* ----------------------------------------------------------- saved data -- */
  function loadSaved() {
    try {
      savedAddress = JSON.parse(localStorage.getItem(CONFIG.storageKeys.address) || "null");
    } catch (error) {
      savedAddress = null;
    }
    if (!savedAddress || typeof savedAddress !== "object") return;

    const set = function (id, value) {
      const input = document.getElementById(id);
      if (input && typeof value === "string" && value) input.value = value;
    };
    set("full-name", savedAddress.name);
    set("phone", savedAddress.phone);
    set("address", savedAddress.address);
    set("area", savedAddress.area);
    set("note", savedAddress.note);
    set("order-note", savedAddress.note);
    if (savedAddress.district) {
      const district = $("#district");
      if (district) district.value = savedAddress.district;
    }
    if (savedAddress.zone) setZone(savedAddress.zone, false);

    const row = $("#saved-row");
    if (row) row.hidden = false;
  }

  function saveAddress(details) {
    try {
      localStorage.setItem(CONFIG.storageKeys.address, JSON.stringify(details));
    } catch (error) {
      /* storage may be unavailable — the order still works */
    }
  }

  /* ------------------------------------------------------------ validation -- */
  function validateField(rule) {
    const input = document.getElementById(rule.input);
    if (!input) return true;
    const message = rule.validate(input.value);
    const errorEl = document.getElementById(rule.error);
    const wrap = document.getElementById(rule.field);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (wrap) wrap.classList.toggle("is-invalid", Boolean(message));
    if (errorEl) {
      if (message) errorEl.textContent = message;
      errorEl.classList.toggle("is-visible", Boolean(message));
    }
    return !message;
  }

  function validateAll() {
    let firstInvalid = null;
    FORM_FIELDS.forEach(function (rule) {
      const ok = validateField(rule);
      if (!ok && !firstInvalid) firstInvalid = document.getElementById(rule.input);
    });
    return firstInvalid;
  }

  function wireValidation() {
    FORM_FIELDS.forEach(function (rule) {
      const input = document.getElementById(rule.input);
      if (!input) return;
      const revalidate = function () {
        if (input.getAttribute("aria-invalid") === "true") validateField(rule);
        showFormError("");
      };
      input.addEventListener("input", revalidate);
      input.addEventListener("change", revalidate);
      input.addEventListener("blur", function () {
        if (rule.input === "phone") {
          const normalized = normalizePhone(input.value);
          if (normalized) input.value = normalized;
        }
        validateField(rule);
      });
    });
  }

  /* --------------------------------------------------------------- message -- */
  function buildMessage(details, lines, totals) {
    const message = [
      "📱 NEW GADGET ORDER",
      "",
      "👤 Name: " + details.name,
      "📞 Phone: " + details.phone,
      "📍 Address: " + details.address + ", " + details.area + ", " + details.district,
      "🚚 Delivery: " + zoneName() + " (" + formatMoney(totals.delivery) + ")"
    ];

    if (details.note) message.push("📝 Note: " + details.note);

    message.push("", "🛒 Items:");
    lines.forEach(function (line, index) {
      const variant = Cart.variantText(line);
      message.push(
        index +
          1 +
          ". " +
          line.product.name +
          (variant ? " (" + variant + ")" : "") +
          " [ID: " +
          line.id +
          "] × " +
          line.qty +
          " = " +
          formatMoney(line.total)
      );
    });

    message.push(
      "",
      "Subtotal: " + formatMoney(totals.subtotal),
      "Delivery: " + formatMoney(totals.delivery),
      "Total: " + formatMoney(totals.total),
      "Payment: Cash on Delivery",
      "Order time: " + formatOrderTime()
    );

    return message.join("\n");
  }

  function formatOrderTime() {
    try {
      return (
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Dhaka",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        }).format(new Date()) + " BST"
      );
    } catch (error) {
      return new Date().toLocaleString();
    }
  }

  /* --------------------------------------------------------------- success -- */
  function showSuccess(url, totals) {
    state.completed = true;
    const layout = $("#checkout-layout");
    const pageEmpty = $("#checkout-empty");
    const success = $("#checkout-success");
    if (layout) layout.hidden = true;
    if (pageEmpty) pageEmpty.hidden = true;
    if (success) {
      success.hidden = false;
      success.classList.add("is-visible");
    }
    const link = $("#success-wa");
    if (link) link.setAttribute("href", url);
    const total = $("#success-total");
    const delivery = $("#success-delivery");
    if (total) total.textContent = formatMoney(totals.total);
    if (delivery) delivery.textContent = formatMoney(totals.delivery) + " · " + zoneName();

    Cart.clear();
    document.title = "Order sent — " + CONFIG.brandName;
    UI.toast("Order opened in WhatsApp — press send there.", "success");
    UI.refreshIcons();

    const heading = $("#success-heading");
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    if (heading) {
      window.setTimeout(function () {
        heading.focus({ preventScroll: true });
      }, 220);
    }
  }

  /* ---------------------------------------------------------------- submit -- */
  function readForm() {
    const phoneInput = $("#phone");
    const details = {
      name: $("#full-name").value.trim(),
      phone: normalizePhone(phoneInput ? phoneInput.value : ""),
      address: $("#address").value.trim(),
      area: $("#area").value.trim(),
      district: $("#district").value,
      note: $("#order-note").value.trim(),
      zone: state.zone
    };
    if (phoneInput) phoneInput.value = details.phone;
    return details;
  }

  function onSubmit(event) {
    event.preventDefault();
    if (state.completed) return;

    if (!Cart.lines().length) {
      UI.toast("Your bag is empty — add a gadget first.", "error");
      return;
    }

    const firstInvalid = validateAll();
    if (firstInvalid) {
      showFormError("Please fix the highlighted fields before confirming.");
      UI.toast("Some delivery details need a fix.", "error");
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      return;
    }
    showFormError("");

    const details = readForm();
    const lines = Cart.detailed();
    const totals = {
      subtotal: Cart.subtotal(),
      delivery: zoneCharge(),
      total: Cart.subtotal() + zoneCharge()
    };

    saveAddress(details);
    const message = buildMessage(details, lines, totals);
    const url = waLink(message);

    // Open synchronously so browsers treat it as part of the submit click.
    const win = window.open(url, "_blank");
    if (win) {
      try {
        win.opener = null;
      } catch (error) {
        /* cross-origin — ignore */
      }
    }

    showSuccess(url, totals);
  }

  /* ------------------------------------------------------------- clear saved */
  function clearSaved() {
    try {
      localStorage.removeItem(CONFIG.storageKeys.address);
    } catch (error) {
      /* ignore */
    }
    savedAddress = null;
    ["full-name", "phone", "address", "area", "order-note"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    const district = $("#district");
    if (district) district.value = "";
    const row = $("#saved-row");
    if (row) row.hidden = true;
    setZone("inside");
    showFormError("");
    FORM_FIELDS.forEach(function (rule) {
      const input = document.getElementById(rule.input);
      if (input) input.setAttribute("aria-invalid", "false");
      const wrap = document.getElementById(rule.field);
      if (wrap) wrap.classList.remove("is-invalid");
      const errorEl = document.getElementById(rule.error);
      if (errorEl) errorEl.classList.remove("is-visible");
    });
    UI.toast("Saved address cleared from this device.", "info");
  }

  /* ------------------------------------------------------------------ wire -- */
  function init() {
    fillCharges();
    buildDistricts();
    loadSaved();
    wireValidation();
    setZone(state.zone, false);

    const form = $("#checkout-form");
    if (form) form.addEventListener("submit", onSubmit);

    $$('input[name="zone"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        setZone(radio.value);
      });
    });

    const clear = $("#clear-saved");
    if (clear) clear.addEventListener("click", clearSaved);

    const lines = $("#summary-lines");
    if (lines) {
      lines.addEventListener("click", function (event) {
        const remove = event.target.closest("[data-summary-remove]");
        if (remove) {
          Cart.remove(remove.dataset.summaryRemove);
          return;
        }
        const qtyBtn = event.target.closest("[data-summary-qty]");
        if (qtyBtn) {
          const key = qtyBtn.dataset.key;
          const line = Cart.lines().find(function (item) {
            return item.key === key;
          });
          if (!line) return;
          Cart.setQty(key, line.qty + Number(qtyBtn.dataset.summaryQty));
        }
      });
    }

    document.addEventListener("cart:change", function () {
      renderSummary();
    });

    renderSummary();
    UI.refreshIcons();
    UI.bindImages(document);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
