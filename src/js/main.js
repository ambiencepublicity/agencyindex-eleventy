(function () {
  // ---------- Mobile nav ----------
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open);
    });
  }

  // ---------- Submit modal ----------
  const overlay = document.querySelector("#submit-modal");
  const openBtns = document.querySelectorAll("[data-open-modal]");
  function openModal() {
    if (!overlay) return;
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!overlay) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  openBtns.forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openModal(); }));
  if (overlay) {
    overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
    overlay.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));
    const form = overlay.querySelector("form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        overlay.querySelector(".form-body").hidden = true;
        overlay.querySelector(".form-success").hidden = false;
      });
    }
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  // ---------- Read more ----------
  document.querySelectorAll("[data-readmore]").forEach((btn) => {
    const target = document.querySelector(btn.dataset.readmore);
    if (!target) return;
    btn.addEventListener("click", () => {
      const isHidden = target.hidden;
      target.hidden = !isHidden;
      btn.textContent = isHidden ? "Read less ↑" : "Read more ↓";
    });
  });

  // ---------- Sorters ----------
  document.querySelectorAll("[data-sorter]").forEach((sel) => {
    sel.addEventListener("change", () => {
      const wrap = document.querySelector(sel.dataset.sorter);
      if (!wrap) return;
      const key = sel.value;
      Array.from(wrap.children)
        .sort((a, b) => {
          const av = parseFloat(a.dataset[key] || 0);
          const bv = parseFloat(b.dataset[key] || 0);
          return key === "budget" ? av - bv : bv - av;
        })
        .forEach((el) => wrap.appendChild(el));
    });
  });

  // ---------- Specialty filter chips ----------
  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const target = document.querySelector(group.dataset.filterGroup);
    if (!target) return;
    const chips = group.querySelectorAll("[data-filter]");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const f = chip.dataset.filter;
        Array.from(target.children).forEach((card) => {
          const tags = (card.dataset.tags || "").toLowerCase();
          card.style.display = f === "all" || tags.includes(f) ? "" : "none";
        });
      });
    });
  });

  // ---------- Homepage search ----------
  const search = document.querySelector("#agency-search");
  if (search) {
    search.addEventListener("submit", (e) => {
      e.preventDefault();
      const s = search.querySelector('[name="service"]').value;
      const l = search.querySelector('[name="location"]').value;
      if (s && l) window.location.href = "/" + l + "/" + s + "/";
      else if (s) window.location.href = "/" + s + "/";
      else if (l) window.location.href = "/" + l + "/";
      else window.location.href = "/#browse";
    });
  }
})();
