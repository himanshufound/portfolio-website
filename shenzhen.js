(() => {
  "use strict";

  const cards = [...document.querySelectorAll(".sz-offer[data-offer]")];
  const radios = [...document.querySelectorAll('#sz-inquiry-form input[name="offer"]')];
  const form = document.getElementById("sz-inquiry-form");
  const emailInput = document.getElementById("sz-email");
  const briefInput = document.getElementById("sz-brief");
  const linkInput = document.getElementById("sz-link");
  const countryInput = document.getElementById("sz-country");
  const quantityInput = document.getElementById("sz-quantity");
  const budgetInput = document.getElementById("sz-budget");
  const timingInput = document.getElementById("sz-timing");
  const companyInput = document.getElementById("sz-company");
  const startedAtInput = document.getElementById("sz-started-at");
  const submitBtn = document.getElementById("sz-submit");
  const statusEl = document.getElementById("sz-form-status");
  const gateBanner = document.getElementById("sz-intake-banner");
  const gateBadge = document.getElementById("sz-intake-badge");
  const gateMode = document.getElementById("sz-intake-mode");
  const gateCopy = document.getElementById("sz-intake-copy");
  const heroGateText = document.getElementById("sz-hero-gate-text");

  const PLACEHOLDERS = {
    compare:
      "I found this replacement part for $95 locally. Can I get the same revision for less?",
    "check-unit":
      "I’m looking at a used listing and want dated photos, the exact model/revision label, and a basic check before paying.",
    "find-sample":
      "I only need 1–2 units of this connector or component for a prototype. Can you find availability and MOQ?",
  };

  let intakeState = { open: false, mode: "closed" };

  function selectOffer(offer) {
    if (!PLACEHOLDERS[offer]) return;
    for (const card of cards) {
      const active = card.dataset.offer === offer;
      card.classList.toggle("is-selected", active);
      card.setAttribute("aria-pressed", active ? "true" : "false");
      const cta = card.querySelector(".sz-offer__cta");
      if (cta) cta.textContent = active ? "Selected in form ↓" : "Select for form →";
    }
    for (const radio of radios) {
      radio.checked = radio.value === offer;
    }
    if (briefInput) {
      briefInput.placeholder = PLACEHOLDERS[offer];
    }
  }

  for (const card of cards) {
    card.addEventListener("click", () => {
      selectOffer(card.dataset.offer);
    });
  }

  for (const radio of radios) {
    radio.addEventListener("change", () => {
      if (radio.checked) selectOffer(radio.value);
    });
  }

  selectOffer("compare");

  if (startedAtInput) {
    startedAtInput.value = String(Date.now());
  }

  function setStatus(message, tone, extra = "") {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.dataset.tone = tone;
    statusEl.textContent = message;
    if (extra) {
      const note = document.createElement("small");
      note.textContent = extra;
      statusEl.appendChild(note);
    }
  }

  function clearStatus() {
    if (!statusEl) return;
    statusEl.hidden = true;
    statusEl.textContent = "";
    delete statusEl.dataset.tone;
  }

  function clearInvalid() {
    for (const el of [emailInput, briefInput, linkInput]) {
      el?.removeAttribute("aria-invalid");
    }
  }

  function applyIntakeState(state) {
    intakeState = state;
    if (!gateBanner || !submitBtn) return;

    if (state.open && state.mode === "preview-mock") {
      gateBanner.dataset.mode = "preview-mock";
      if (gateBadge) {
        gateBadge.textContent = "Preview test mode";
        gateBadge.className = "sz-badge sz-badge--preview";
      }
      if (gateMode) gateMode.textContent = "LOCAL TEST TRANSPORT";
      if (gateCopy) {
        gateCopy.textContent =
          "Local preview only: form validation, spam filtering, and mocked email responses are active for testing. No real email is sent and live production stays closed.";
      }
      if (heroGateText) heroGateText.textContent = "Local preview · Test form transport active";
      submitBtn.disabled = false;
      submitBtn.setAttribute("aria-disabled", "false");
      submitBtn.textContent = "Send request";
      return;
    }

    if (state.open && state.mode === "live") {
      gateBanner.dataset.mode = "live";
      if (gateBadge) {
        gateBadge.textContent = "Requests open";
        gateBadge.className = "sz-badge sz-badge--open";
      }
      if (gateMode) gateMode.textContent = "EMAIL INTAKE ACTIVE";
      if (gateCopy) {
        gateCopy.textContent =
          "Send a link or question for a quick fit check. Nothing is ordered automatically and you’ll get a reply by email.";
      }
      if (heroGateText) heroGateText.textContent = "Unlisted page · Requests open by email";
      submitBtn.disabled = false;
      submitBtn.setAttribute("aria-disabled", "false");
      submitBtn.textContent = "Send request";
      return;
    }

    gateBanner.dataset.mode = "closed";
    if (gateBadge) {
      gateBadge.textContent = "Requests aren’t open yet";
      gateBadge.className = "sz-badge sz-badge--closed";
    }
    if (gateMode) gateMode.textContent = "INFORMATIONAL PREVIEW";
    if (heroGateText) heroGateText.textContent = "Informational preview · Requests aren’t open yet";
    submitBtn.disabled = true;
    submitBtn.setAttribute("aria-disabled", "true");
    submitBtn.textContent = "Requests aren’t open yet";
  }

  async function refreshIntakeState() {
    try {
      const res = await fetch("/api/shenzhen-inquiry", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data.open === "boolean") {
        applyIntakeState(data);
      }
    } catch {
      // Fail closed: keep the default closed informational state.
    }
  }

  refreshIntakeState();

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearStatus();
    clearInvalid();

    if (!intakeState.open) {
      setStatus(
        "Requests aren’t open yet. Real submissions are closed until clearance and inbox activation are confirmed.",
        "closed",
      );
      return;
    }

    const email = (emailInput?.value || "").trim();
    const brief = (briefInput?.value || "").trim();
    const link = (linkInput?.value || "").trim();

    if (!email || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
      emailInput?.setAttribute("aria-invalid", "true");
      setStatus("Enter a valid email address so I can reply.", "error");
      emailInput?.focus();
      return;
    }

    if (brief.length < 10) {
      briefInput?.setAttribute("aria-invalid", "true");
      setStatus("Add a short note (at least 10 characters) describing what you’re looking for.", "error");
      briefInput?.focus();
      return;
    }

    if (link) {
      try {
        const parsed = new URL(link);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("Invalid protocol");
        }
      } catch {
        linkInput?.setAttribute("aria-invalid", "true");
        setStatus("If you include a link, start it with https:// or http://.", "error");
        linkInput?.focus();
        return;
      }
    }

    const selectedOffer =
      radios.find((r) => r.checked)?.value || "compare";

    const payload = {
      offer: selectedOffer,
      email,
      brief,
      link,
      country: (countryInput?.value || "").trim(),
      quantity: (quantityInput?.value || "").trim(),
      budget: (budgetInput?.value || "").trim(),
      timing: (timingInput?.value || "").trim(),
      company: companyInput?.value || "",
      startedAt: startedAtInput?.value || "",
    };

    const prevLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const res = await fetch("/api/shenzhen-inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        if (data.closed) {
          applyIntakeState({ open: false, mode: "closed" });
          setStatus(
            data.error || "Requests aren’t open yet.",
            "closed",
          );
          return;
        }
        setStatus(
          data.error || "Could not send your request right now. Please try again.",
          "error",
        );
        return;
      }

      const extra =
        data.mode === "preview-mock"
          ? "Preview test mode: validated and accepted by the mocked local transport without sending real email."
          : "";

      setStatus(
        data.message || "Got it. I’ll reply by email. Nothing has been ordered.",
        "success",
        extra,
      );

      form.reset();
      selectOffer(selectedOffer);
      if (startedAtInput) startedAtInput.value = String(Date.now());
    } catch {
      setStatus("Network error while checking your request. Please try again.", "error");
    } finally {
      if (intakeState.open) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevLabel;
      }
    }
  });
})();
