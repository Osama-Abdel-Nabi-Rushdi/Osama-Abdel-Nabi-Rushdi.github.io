(function () {
  let lang = localStorage.getItem("osama_lang") || "en";
  let theme = localStorage.getItem("osama_theme") || "dark";
  let activeFilter = "all";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function applyLang() {
    const dict = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    const langBtn = $("#langToggle");
    if (langBtn) langBtn.textContent = lang === "en" ? "العربية" : "English";
    renderProjects();
    renderOtherProjects();
    renderSkills();
    renderExperience();
  }

  function renderVisual(p, dict) {
    if (p.visualType === "ad-banner" && p.adBanner) {
      const count = (p.realGallery && p.realGallery.length) || 0;
      const badge = count > 0 ? `${count} ${dict.modalGallery}` : dict.realShotsBadge;
      return `
        <div class="ad-banner-wrap">
          <img src="${p.adBanner}" alt="${p.title[lang]}" loading="lazy" />
        </div>
        <span class="shot-caption">${badge}</span>
      `;
    }

    if (p.visualType === "desktop-real" && p.realGallery && p.realGallery.length) {
      return `
        <div class="real-desktop-frame">
          <div class="desktop-bar">
            <div class="desktop-dots"><span></span><span></span><span></span></div>
            <span>${p.windowTitle || p.id}</span>
            <span>${p.realGallery.length} ${dict.modalGallery}</span>
          </div>
          <img src="${p.realGallery[0]}" alt="${p.title[lang]}" loading="lazy" />
        </div>
        <span class="shot-caption">${dict.realShotsBadge}</span>
      `;
    }

    if (p.visualType === "phones-real" && p.realGallery && p.realGallery.length) {
      const previewShots = p.realGallery.slice(0, 3);
      return `
        <div class="real-phones-strip">
          ${previewShots
            .map(
              (src) => `
              <div class="phone-shot">
                <img src="${src}" alt="${p.title[lang]}" loading="lazy" />
              </div>
            `
            )
            .join("")}
        </div>
        <span class="shot-caption">${dict.realShotsBadge}</span>
      `;
    }

    const statusClass = p.isWorkLaptop ? "pending" : p.isPrivate ? "prod" : "pending";
    const statusText = p.isWorkLaptop
      ? dict.workLaptopBadge
      : p.isPrivate
      ? dict.privateCompany
      : dict.pendingShotsBadge;

    const modulesHtml = (p.modules || [])
      .map(
        (m) => `
        <div class="spec-mod">
          <strong>${m.title}</strong>
          <span>${m.sub}</span>
        </div>
      `
      )
      .join("");

    return `
      <div class="spec-preview">
        <div class="spec-top">
          <span class="spec-label">${p.specHeader || p.id}</span>
          <span class="status-chip ${statusClass}">${statusText}</span>
        </div>
        <div class="spec-modules">${modulesHtml}</div>
        <div class="spec-foot">
          <span>${p.platform[lang]}</span>
          <span>${p.stat[lang]}</span>
        </div>
      </div>
    `;
  }

  function renderProjects() {
    const dict = I18N[lang];
    const grid = $("#projectsGrid");
    if (!grid) return;

    const list = PROJECTS.filter((p) =>
      activeFilter === "all" ? true : p.categories.includes(activeFilter)
    );

    grid.innerHTML = list
      .map((p, idx) => {
        const isFeatured = p.featured && activeFilter === "all" && idx === 0;
        const tagsHtml = p.tags.map((t) => `<span class="tag">${t}</span>`).join("");

        let repoButtons = "";
        if (p.repo) {
          repoButtons += `<a class="btn btn-secondary btn-sm" href="${p.repo}" target="_blank" rel="noopener">${dict.btnRepo} ↗</a>`;
        } else if (p.isPrivate) {
          repoButtons += `<span class="private-note">${dict.privateCompany}</span>`;
        }
        if (p.extraRepo) {
          repoButtons += `<a class="btn btn-secondary btn-sm" href="${p.extraRepo}" target="_blank" rel="noopener">${dict.btnExtra} ↗</a>`;
        }
        const relUrl = p.releaseUrl || p.downloadUrl;
        if (relUrl) {
          const relObj = p.releaseLabel || p.downloadLabel;
          const dlText = (relObj && relObj[lang]) || dict.btnRelease || dict.btnDownload;
          repoButtons += `<a class="btn btn-secondary btn-sm" href="${relUrl}" target="_blank" rel="noopener">↓ ${dlText}</a>`;
        }

        return `
          <article class="proj-card ${isFeatured ? "featured" : ""}">
            <div class="proj-visual" data-open="${p.id}">
              ${renderVisual(p, dict)}
            </div>
            <div class="proj-body">
              <div class="proj-meta-row">
                <span class="proj-platform">${p.platform[lang]}</span>
                <span class="proj-stat">${p.stat[lang]}</span>
              </div>
              <h3 class="proj-title">${p.title[lang]}</h3>
              <p class="proj-desc">${p.desc[lang]}</p>
              <div class="tags">${tagsHtml}</div>
              <div class="proj-actions">
                <button class="btn btn-primary btn-sm" data-open="${p.id}">${dict.btnCase}</button>
                ${repoButtons}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-open]").forEach((el) => {
      el.addEventListener("click", () => openModal(el.getAttribute("data-open")));
    });
  }

  function renderOtherProjects() {
    const wrap = $("#otherGrid");
    if (!wrap) return;
    wrap.innerHTML = OTHER_PROJECTS.map(
      (o) => `
      <div class="other-item">
        <strong>${o.title[lang]}</strong>
        <p>${o.desc[lang]}</p>
      </div>
    `
    ).join("");
  }

  function renderSkills() {
    const wrap = $("#skillsGrid");
    if (!wrap) return;
    wrap.innerHTML = SKILLS.map(
      (s) => `
      <div class="skill-card">
        <h3>${s.title[lang]}</h3>
        <div class="tags">
          ${s.items.map((i) => `<span class="tag">${i}</span>`).join("")}
        </div>
      </div>
    `
    ).join("");
  }

  function renderExperience() {
    const wrap = $("#expGrid");
    if (!wrap) return;
    wrap.innerHTML = EXPERIENCE.map(
      (e) => `
      <article class="exp-card">
        <div class="exp-head">
          <div>
            <div class="exp-role">${e.role[lang]}</div>
            <div class="exp-org">${e.org[lang]}</div>
          </div>
          <span class="exp-date">${e.date[lang]}</span>
        </div>
        <ul class="exp-bullets">
          ${e.bullets[lang].map((b) => `<li>${b}</li>`).join("")}
        </ul>
      </article>
    `
    ).join("");
  }

  function openModal(id) {
    const p = PROJECTS.find((x) => x.id === id);
    if (!p) return;
    const dict = I18N[lang];
    $("#modalTitle").textContent = p.title[lang];
    $("#modalSubtitle").textContent = `${p.platform[lang]} • ${p.stat[lang]}`;

    const galleryHtml =
      p.realGallery && p.realGallery.length
        ? `
        <div>
          <img id="modalMainImg" class="modal-gallery-main" src="${p.realGallery[0]}" alt="${p.title[lang]}" />
          ${
            p.realGallery.length > 1
              ? `<div class="modal-thumbs" style="margin-top:10px;">
                  ${p.realGallery
                    .map(
                      (g, i) =>
                        `<img class="modal-thumb ${i === 0 ? "active" : ""}" src="${g}" data-src="${g}" alt="Screenshot ${i + 1}" />`
                    )
                    .join("")}
                </div>`
              : ""
          }
        </div>
      `
        : "";

    let repoButtons = "";
    if (p.repo) {
      repoButtons += `<a class="btn btn-primary btn-sm" href="${p.repo}" target="_blank" rel="noopener">${dict.btnRepo} ↗</a>`;
    } else if (p.isPrivate) {
      repoButtons += `<span class="private-note">${dict.privateCompany}</span>`;
    }
    if (p.extraRepo) {
      repoButtons += `<a class="btn btn-secondary btn-sm" href="${p.extraRepo}" target="_blank" rel="noopener">${dict.btnExtra} ↗</a>`;
    }
    const relUrl = p.releaseUrl || p.downloadUrl;
    if (relUrl) {
      const relObj = p.releaseLabel || p.downloadLabel;
      const dlText = (relObj && relObj[lang]) || dict.btnRelease || dict.btnDownload;
      repoButtons += `<a class="btn btn-secondary btn-sm" href="${relUrl}" target="_blank" rel="noopener">↓ ${dlText}</a>`;
    }

    $("#modalBody").innerHTML = `
      ${galleryHtml}
      <p class="proj-desc" style="font-size:0.95rem;">${p.desc[lang]}</p>
      <div class="tags">${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
      <div class="modal-cols">
        <div class="modal-box">
          <h4>${dict.modalHighlights}</h4>
          <ul>${p.highlights[lang].map((h) => `<li>${h}</li>`).join("")}</ul>
        </div>
        <div class="modal-box">
          <h4>${dict.modalArch}</h4>
          <ul>${p.arch.map((a) => `<li>${a}</li>`).join("")}</ul>
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        ${repoButtons}
      </div>
    `;

    $$("#modalBody .modal-thumb").forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const main = $("#modalMainImg");
        if (main) main.src = thumb.getAttribute("data-src");
        $$("#modalBody .modal-thumb").forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
      });
    });

    $("#projectModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    $("#projectModal").classList.remove("open");
    document.body.style.overflow = "";
  }

  function showToast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2600);
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme();
    applyLang();

    $("#themeToggle").addEventListener("click", () => {
      theme = theme === "dark" ? "light" : "dark";
      localStorage.setItem("osama_theme", theme);
      applyTheme();
    });

    $("#langToggle").addEventListener("click", () => {
      lang = lang === "en" ? "ar" : "en";
      localStorage.setItem("osama_lang", lang);
      applyLang();
    });

    $$(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-filter");
        $$(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderProjects();
      });
    });

    $("#modalClose").addEventListener("click", closeModal);
    $("#projectModal").addEventListener("click", (e) => {
      if (e.target.id === "projectModal") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    $("#copyEmailBtn").addEventListener("click", () => {
      navigator.clipboard?.writeText("osamaabdelnabi242@gmail.com");
      showToast(I18N[lang].copiedToast);
    });
  });
})();
