(() => {
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // Mobile Menu
  const mobileToggle = $("mobile-toggle");
  const mobileMenu = $("mobile-menu");
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => mobileMenu.classList.toggle("open"));
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => mobileMenu.classList.remove("open"));
    });
  }

  // Submit / Claim Modal
  const submitModal = $("submit-modal");
  const openSubmit = (agencyId = "") => {
    if (mobileMenu) mobileMenu.classList.remove("open");
    if (submitModal) {
      const claimInput = submitModal.querySelector("[name='agencyId'], #claim-agency-id");
      if (claimInput) claimInput.value = agencyId;
      submitModal.classList.add("open");
    }
  };
  const closeSubmit = () => {
    if (submitModal) submitModal.classList.remove("open");
  };

  document.querySelectorAll("[data-open-submit]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (el.tagName === "A") e.preventDefault();
      openSubmit(el.dataset.claimAgency || "");
    });
  });

  const closeBtn = $("close-submit-modal");
  if (closeBtn) closeBtn.addEventListener("click", closeSubmit);
  if (submitModal) {
    submitModal.addEventListener("click", (e) => {
      if (e.target === submitModal) closeSubmit();
    });
  }

  const submitForm = $("submit-form");
  if (submitForm) {
    submitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitForm.reset();
      closeSubmit();
      showToast("Agency profile submitted for review.");
    });
  }

  // Expandable Specs & Data on Agency Rows
  document.querySelectorAll("[data-expand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = $(`details-${btn.dataset.expand}`);
      if (!panel) return;
      const isOpen = panel.classList.toggle("open");
      btn.textContent = isOpen ? "Hide Specs ▴" : "Specs & Data ▾";
    });
  });

  // Hero Read More Toggle (Listicle / Service Pages)
  const readMoreBtn = $("read-more-btn");
  const introMore = $("hero-intro-more");
  if (readMoreBtn && introMore) {
    readMoreBtn.addEventListener("click", () => {
      const expanded = introMore.classList.toggle("expanded");
      readMoreBtn.setAttribute("aria-expanded", String(expanded));
      readMoreBtn.textContent = expanded ? "Read less ↑" : "Read more ↓";
    });
  }

  // FAQ Accordion
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const isOpen = item.classList.toggle("open");
      const icon = btn.querySelector(".faq-icon");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });

  // Progressive Client-Side Sort & Filter on Pre-Rendered Agency Rows
  const listEl = $("directory-list");
  if (!listEl) return;

  const allRows = Array.from(listEl.querySelectorAll(".agency-row"));
  const resultsCount = $("results-count");
  const resetBtn = $("reset-btn");
  const emptyBox = $("empty-box");
  const listTitle = $("active-list-title");
  const sortSelect = $("sort-select");
  const glanceTbody = $("glance-tbody");

  const filterState = {
    query: "",
    service: "All",
    location: "All",
    sort: "score",
    defaultTitle: listTitle ? listTitle.textContent : "",
  };

  function applySortAndFilter() {
    const visible = [];

    allRows.forEach((row) => {
      const services = (row.dataset.services || "").split(",");
      const primary = row.dataset.service || "";
      const loc = (row.dataset.location || "").toLowerCase();
      const hay = row.dataset.search || "";

      let match = true;
      if (filterState.service !== "All" && primary !== filterState.service && !services.includes(filterState.service)) {
        match = false;
      }
      if (filterState.location !== "All" && !loc.includes(filterState.location.toLowerCase())) {
        match = false;
      }
      if (filterState.query && !hay.includes(filterState.query.toLowerCase())) {
        match = false;
      }

      row.classList.toggle("hidden", !match);
      if (match) visible.push(row);
    });

    visible.sort((a, b) => {
      const aSponsored = a.dataset.sponsored === "true";
      const bSponsored = b.dataset.sponsored === "true";
      if (aSponsored !== bSponsored) return aSponsored ? -1 : 1;

      if (filterState.sort === "score") return Number(b.dataset.score) - Number(a.dataset.score);
      if (filterState.sort === "rating") {
        return Number(b.dataset.rating) - Number(a.dataset.rating) || Number(b.dataset.reviews) - Number(a.dataset.reviews);
      }
      if (filterState.sort === "budget-asc") return Number(a.dataset.budget) - Number(b.dataset.budget);
      if (filterState.sort === "reviews") return Number(b.dataset.reviews) - Number(a.dataset.reviews);
      return 0;
    });

    visible.forEach((row, idx) => {
      listEl.appendChild(row);
      const badge = row.querySelector("[data-rank-badge]");
      if (badge) {
        badge.textContent = String(idx + 1).padStart(2, "0");
        badge.classList.toggle("top-3", idx < 3);
      }
    });

    if (glanceTbody) {
      const rowsById = new Map();
      Array.from(glanceTbody.querySelectorAll("tr")).forEach((tr) => {
        rowsById.set(tr.dataset.agencyId, tr);
      });
      visible.forEach((row, idx) => {
        const id = row.id.replace("agency-", "");
        const tr = rowsById.get(id);
        if (tr) {
          glanceTbody.appendChild(tr);
          const rankCell = tr.querySelector(".rank-mono");
          if (rankCell) rankCell.textContent = `#${String(idx + 1).padStart(2, "0")}`;
        }
      });
    }

    if (resultsCount) {
      resultsCount.textContent = `Showing ${visible.length} of ${allRows.length} agencies`;
    }
    if (emptyBox) {
      emptyBox.classList.toggle("visible", visible.length === 0);
    }
    if (resetBtn) {
      const hasFilter = filterState.query || filterState.service !== "All" || filterState.location !== "All";
      resetBtn.classList.toggle("visible", Boolean(hasFilter));
    }
  }

  function resetAll() {
    filterState.query = "";
    filterState.service = "All";
    filterState.location = "All";
    if ($("f-query")) $("f-query").value = "";
    if ($("f-location")) $("f-location").value = "All";
    if (listTitle) listTitle.textContent = filterState.defaultTitle;
    applySortAndFilter();
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      applySortAndFilter();
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", resetAll);
  const emptyReset = $("empty-reset");
  if (emptyReset) emptyReset.addEventListener("click", resetAll);

  // Homepage Search Form
  const filterForm = $("filter-form");
  if (filterForm) {
    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      filterState.query = ($("f-query")?.value || "").trim();
      filterState.location = $("f-location")?.value || "All";
      filterState.service = "All";
      if (listTitle) {
        listTitle.textContent =
          filterState.location !== "All"
            ? `Top Rated Digital Marketing Agencies in ${filterState.location}`
            : filterState.defaultTitle;
      }
      applySortAndFilter();
      $("top-rated")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Homepage Interactive Featured / Category / Taxonomy triggers
  document.querySelectorAll("[data-filter-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filterState.service = btn.dataset.filterService;
      filterState.query = "";
      filterState.location = "All";
      if ($("f-query")) $("f-query").value = "";
      if ($("f-location")) $("f-location").value = "All";
      if (listTitle) listTitle.textContent = btn.dataset.filterTitle || `Top Rated ${filterState.service} Agencies`;
      applySortAndFilter();
      $("top-rated")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-filter-industry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filterState.service = "All";
      filterState.query = btn.dataset.filterIndustry;
      filterState.location = "All";
      if ($("f-query")) $("f-query").value = filterState.query;
      if ($("f-location")) $("f-location").value = "All";
      if (listTitle) listTitle.textContent = `Top Rated ${filterState.query} Marketing Agencies`;
      applySortAndFilter();
      $("top-rated")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-filter-location]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filterState.location = btn.dataset.filterLocation;
      if ($("f-location")) $("f-location").value = filterState.location;
      if (listTitle) listTitle.textContent = `Top Rated Digital Marketing Agencies in ${filterState.location}`;
      applySortAndFilter();
      $("top-rated")?.scrollIntoView({ behavior: "smooth" });
    });
  });
})();