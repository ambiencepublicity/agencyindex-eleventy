export default function (eleventyConfig) {
  // Copy static CSS and JS assets directly to _site/assets
  eleventyConfig.addPassthroughCopy("src/assets");

  // Pad 1-based rank index to two digits: 1 -> "01"
  eleventyConfig.addFilter("padRank", (num) => String(num).padStart(2, "0"));

  // Sort agencies by directoryScore descending
  eleventyConfig.addFilter("sortByScore", (agencies = []) => {
    return [...agencies].sort((a, b) => (b.directoryScore || 0) - (a.directoryScore || 0));
  });

  // Filter agencies belonging to a given service key (e.g. "SEO", "Google Ads")
  eleventyConfig.addFilter("byService", (agencies = [], serviceKey) => {
    if (!serviceKey || serviceKey === "All") return agencies;
    return agencies.filter(
      (a) =>
        a.primaryService === serviceKey ||
        (Array.isArray(a.services) && a.services.includes(serviceKey))
    );
  });

  // Filter agencies belonging to an industry key (e.g. "FinTech", "Healthcare")
  eleventyConfig.addFilter("byIndustry", (agencies = [], industryKey) => {
    if (!industryKey || industryKey === "All") return agencies;
    const needle = String(industryKey).toLowerCase();
    return agencies.filter(
      (a) =>
        Array.isArray(a.industries) &&
        a.industries.some((ind) => String(ind).toLowerCase() === needle)
    );
  });

  // Filter agencies by country/city/hq substring match
  eleventyConfig.addFilter("byLocation", (agencies = [], locationQuery) => {
    if (!locationQuery) return agencies;
    const needle = String(locationQuery).toLowerCase();
    return agencies.filter((a) => {
      const haystack = [a.country, a.city, a.hqShort, a.location]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  });

  // Look up a single agency by id
  eleventyConfig.addFilter("findAgency", (agencies = [], id) => {
    return agencies.find((a) => a.id === id) || null;
  });

  // Usage: agencies | hydrateListicle(overrides, filters)
  // Merges master agencies.json with optional overrides [{ id, sponsored, description, logo }]
  // and pins sponsored agencies to the top while preserving score order within each tier.
  eleventyConfig.addFilter(
    "hydrateListicle",
    (allAgencies = [], overrides = [], filters = {}) => {
      const safeAgencies = Array.isArray(allAgencies) ? allAgencies : [];
      const byId = new Map(safeAgencies.map((a) => [a.id, a]));
      let rows;

      if (Array.isArray(overrides) && overrides.length > 0) {
        rows = overrides
          .map((ov) => {
            const base = byId.get(ov.id);
            if (!base) return null;
            return {
              ...base,
              logo: ov.logo || base.logo || "monogram",
              summary: ov.description || base.summary,
              sponsored: Boolean(ov.sponsored),
              claimed: Boolean(base.claimed),
            };
          })
          .filter(Boolean);
      } else {
        rows = [...safeAgencies];
        if (filters.serviceKey && filters.serviceKey !== "All") {
          rows = rows.filter(
            (a) =>
              a.primaryService === filters.serviceKey ||
              (Array.isArray(a.services) && a.services.includes(filters.serviceKey))
          );
        }
        if (filters.industryKey && filters.industryKey !== "All") {
          const needle = String(filters.industryKey).toLowerCase();
          rows = rows.filter(
            (a) =>
              Array.isArray(a.industries) &&
              a.industries.some((ind) => String(ind).toLowerCase() === needle)
          );
        }
        if (filters.locationQuery) {
          const needle = String(filters.locationQuery).toLowerCase();
          rows = rows.filter((a) => {
            const haystack = [a.country, a.city, a.hqShort, a.location]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            return haystack.includes(needle);
          });
        }
        rows = rows.map((a) => ({
          ...a,
          logo: a.logo || "monogram",
          sponsored: Boolean(a.sponsored),
          claimed: Boolean(a.claimed),
        }));
      }

      return rows.sort((a, b) => {
        if (a.sponsored !== b.sponsored) return a.sponsored ? -1 : 1;
        return (b.directoryScore || 0) - (a.directoryScore || 0);
      });
    }
  );

  // Serialize JSON safely for client-side progressive enhancement
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value));

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
