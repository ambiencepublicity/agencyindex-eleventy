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

  // Dedicated /submit/ & /claim/ page form feedback (if present on those routes)
  const pageType = document.body?.dataset?.page || "";
  const submitForm = $("submit-form");
  if (submitForm && (pageType === "submit" || pageType === "claim")) {
    submitForm.addEventListener("submit", (e) => {
      e.preventDefault();
      submitForm.reset();
      showToast(
        pageType === "claim"
          ? "Claim verification request submitted for review."
          : "Agency profile submitted for review."
      );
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
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));

  const filterState = {
    query: "",
    service: "All",
    location: "All",
    sort: "score",
    defaultTitle: listTitle ? listTitle.textContent : "",
  };

  function syncPills() {
    const isDefault =
      filterState.service === "All" &&
      !filterState.query &&
      filterState.location === "All";

    filterPills.forEach((pill) => {
      const targetService = pill.dataset.filterService || "All";
      const isActive = isDefault
        ? targetService === "All"
        : targetService === filterState.service && !filterState.query && filterState.location === "All";
      pill.classList.toggle("is-active", isActive);
    });
  }

  function matchesService(row, serviceFilter) {
    if (!serviceFilter || serviceFilter === "All") return true;
    const needle = String(serviceFilter).trim().toLowerCase();
    const primary = String(row.dataset.service || "").trim().toLowerCase();
    if (primary === needle) return true;

    const services = String(row.dataset.services || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return services.includes(needle);
  }

  function applySortAndFilter() {
    const visible = [];
    const qNeedle = filterState.query.trim().toLowerCase();
    const locNeedle = filterState.location.trim().toLowerCase();

    allRows.forEach((row) => {
      const loc = String(row.dataset.location || "").toLowerCase();
      const hay = String(row.dataset.search || "").toLowerCase();

      let match = true;
      if (!matchesService(row, filterState.service)) {
        match = false;
      }
      if (filterState.location !== "All" && !loc.includes(locNeedle)) {
        match = false;
      }
      if (qNeedle && !hay.includes(qNeedle)) {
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
        badge.textContent = `#${String(idx + 1).padStart(2, "0")}`;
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
      const hasFilter = Boolean(qNeedle) || filterState.service !== "All" || filterState.location !== "All";
      resetBtn.classList.toggle("visible", hasFilter);
    }

    syncPills();
  }

  function resetAll() {
    filterState.query = "";
    filterState.service = "All";
    filterState.location = "All";
    filterState.sort = "score";
    if ($("f-query")) $("f-query").value = "";
    if ($("f-location")) $("f-location").value = "All";
    if (sortSelect) sortSelect.value = "score";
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

  // Homepage Interactive Featured / Pill / Category triggers
  document.querySelectorAll("[data-filter-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextService = btn.dataset.filterService || "All";
      filterState.service = nextService;
      filterState.query = "";
      filterState.location = "All";
      if ($("f-query")) $("f-query").value = "";
      if ($("f-location")) $("f-location").value = "All";
      if (listTitle) {
        listTitle.textContent =
          nextService === "All"
            ? filterState.defaultTitle
            : btn.dataset.filterTitle || `Top Rated ${nextService} Agencies`;
      }
      applySortAndFilter();
      if (!btn.classList.contains("filter-pill")) {
        $("top-rated")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  document.querySelectorAll("[data-filter-industry]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filterState.service = "All";
      filterState.query = btn.dataset.filterIndustry || "";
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
      filterState.location = btn.dataset.filterLocation || "All";
      if ($("f-location")) $("f-location").value = filterState.location;
      if (listTitle) {
        listTitle.textContent =
          filterState.location === "All"
            ? filterState.defaultTitle
            : `Top Rated Digital Marketing Agencies in ${filterState.location}`;
      }
      applySortAndFilter();
      $("top-rated")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Sync initial pill state on load
  syncPills();
})();
