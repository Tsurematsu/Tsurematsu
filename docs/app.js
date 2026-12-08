/**
 * Jose Daniel Solano Portfolio · Zero-dependency Vanilla JS
 * - Light / Neutral Dark theme toggle (Fluent 2)
 * - Design 1 / Design 2 top-right switch (persisted in localStorage)
 * - Fluent Pivot tabs + Copy buttons
 * - Dynamic Bento Grid from ./projects.json (validated portfolio.json contract)
 * - Dynamic Organizations Grid strictly from ./organizations.json
 */
(() => {
  'use strict';

  /* ========================================================================
   * 1. Light / Dark Theme Toggle
   * ======================================================================== */
  const THEME_KEY = 'tsurematsu_portfolio_theme_v1';
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-toggle-label');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    if (themeLabel) {
      themeLabel.textContent = isDark ? 'Tema claro' : 'Tema oscuro';
    }
  }

  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    savedTheme = 'light';
  }
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  });

  /* ========================================================================
   * 2. Design 1 / Design 2 Switch (Top-Right Corner)
   * ======================================================================== */
  const DESIGN_KEY = 'tsurematsu_portfolio_design_v1';
  const designSwitch = document.getElementById('design-switch');
  const backToDesign1Btn = document.getElementById('back-to-design-1');
  const viewDesign1 = document.getElementById('design-1');
  const viewDesign2 = document.getElementById('design-2');
  const designLabels = document.querySelectorAll('[data-design-label]');

  function applyDesign(design) {
    const isDesign2 = design === 'design-2';
    const active = isDesign2 ? 'design-2' : 'design-1';

    document.documentElement.dataset.design = active;
    if (designSwitch) {
      designSwitch.setAttribute('aria-checked', isDesign2 ? 'true' : 'false');
    }
    designLabels.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.designLabel === active);
    });
    if (viewDesign1) viewDesign1.hidden = isDesign2;
    if (viewDesign2) viewDesign2.hidden = !isDesign2;
  }

  let savedDesign = 'design-1';
  try {
    savedDesign = localStorage.getItem(DESIGN_KEY) || 'design-1';
  } catch {
    savedDesign = 'design-1';
  }
  applyDesign(savedDesign === 'design-2' ? 'design-2' : 'design-1');

  function setDesign(next) {
    applyDesign(next);
    try {
      localStorage.setItem(DESIGN_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  }

  designSwitch?.addEventListener('click', () => {
    const next = document.documentElement.dataset.design === 'design-2' ? 'design-1' : 'design-2';
    setDesign(next);
  });

  backToDesign1Btn?.addEventListener('click', () => setDesign('design-1'));

  /* ========================================================================
   * 3. Fluent Pivot Tabs & Copy Buttons
   * ======================================================================== */
  document.querySelectorAll('[data-pivot-group]').forEach((group) => {
    const tabs = group.querySelectorAll('.pivot-tab');
    const panels = group.querySelectorAll('.tab-panel');

    function activate(tabKey) {
      tabs.forEach((btn) => {
        const match = btn.dataset.tab === tabKey;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-selected', match ? 'true' : 'false');
      });
      panels.forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.panel === tabKey);
      });
    }

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => activate(btn.dataset.tab));
    });
  });

  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      const text = target.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      const prev = btn.textContent;
      btn.textContent = 'Copiado ✓';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 1600);
    });
  });

  /* ========================================================================
   * 4. Helpers
   * ======================================================================== */
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  function isValidProject(item) {
    return (
      item &&
      typeof item === 'object' &&
      typeof item.descripcion === 'string' &&
      item.descripcion.trim().length > 0 &&
      typeof item.imagenTarget === 'string' &&
      item.imagenTarget.trim().length > 0 &&
      Array.isArray(item.Tools) &&
      item.Tools.length > 0 &&
      item.Tools.every((t) => typeof t === 'string' && t.trim().length > 0)
    );
  }

  function bentoSpanClass(index, total, item) {
    if (total === 1) return 'bento-card--wide';
    if (total === 2) return 'bento-card--half';
    if (item.destacado || index === 0) return 'bento-card--wide';
    if (index === 1) return 'bento-card--medium';
    return '';
  }

  /* ========================================================================
   * 5. Projects Bento Grid (from ./projects.json)
   * ======================================================================== */
  const bentoEl = document.getElementById('projects-bento');
  const emptyEl = document.getElementById('projects-empty');
  const emptyTitleEl = document.getElementById('projects-empty-title');
  const emptyDescEl = document.getElementById('projects-empty-desc');
  const searchInput = document.getElementById('project-search');
  const ownerSelect = document.getElementById('project-owner-filter');
  const toolSelect = document.getElementById('project-tool-filter');
  const statusBadge = document.getElementById('projects-status-badge');
  const statusText = document.getElementById('projects-status-text');
  const updatedEl = document.getElementById('projects-updated-at');
  const metricProjects = document.getElementById('metric-projects');

  let allProjects = [];

  function populateProjectFilters(projects) {
    const owners = [...new Set(projects.map((p) => p.owner).filter(Boolean))].sort();
    const tools = [
      ...new Set(projects.flatMap((p) => p.Tools || []).map((t) => t.trim()).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));

    owners.forEach((owner) => {
      const opt = document.createElement('option');
      opt.value = owner;
      opt.textContent = owner;
      ownerSelect?.appendChild(opt);
    });

    tools.forEach((tool) => {
      const opt = document.createElement('option');
      opt.value = tool;
      opt.textContent = tool;
      toolSelect?.appendChild(opt);
    });
  }

  function renderProjects() {
    if (!bentoEl || !emptyEl) return;

    const query = (searchInput?.value || '').trim().toLowerCase();
    const selectedOwner = ownerSelect?.value || 'all';
    const selectedTool = toolSelect?.value || 'all';

    const filtered = allProjects.filter((p) => {
      if (selectedOwner !== 'all' && p.owner !== selectedOwner) return false;
      if (selectedTool !== 'all' && !(p.Tools || []).includes(selectedTool)) return false;
      if (!query) return true;
      const haystack = [p.title, p.repo, p.owner, p.descripcion, ...(p.Tools || [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    if (statusBadge && statusText) {
      if (allProjects.length === 0) {
        statusBadge.className = 'badge badge--warn';
        statusBadge.textContent = '0 proyectos';
        statusText.textContent = 'Ningún repositorio público tiene todavía un portfolio.json válido';
      } else {
        statusBadge.className = 'badge badge--success';
        statusBadge.textContent = `${filtered.length} de ${allProjects.length}`;
        statusText.textContent = 'Proyectos validados con contrato portfolio.json';
      }
    }

    if (filtered.length === 0) {
      bentoEl.innerHTML = '';
      bentoEl.hidden = true;
      emptyEl.hidden = false;
      if (allProjects.length > 0 && emptyTitleEl && emptyDescEl) {
        emptyTitleEl.textContent = 'No hay proyectos que coincidan con los filtros';
        emptyDescEl.textContent = 'Ajusta la búsqueda o restablece los filtros de propietario y herramienta.';
      }
      return;
    }

    emptyEl.hidden = true;
    bentoEl.hidden = false;

    bentoEl.innerHTML = filtered
      .map((project, idx) => {
        const spanClass = bentoSpanClass(idx, filtered.length, project);
        const toolsHtml = project.Tools.map(
          (tool) => `<span class="topic">${escapeHtml(tool)}</span>`
        ).join('');
        const pagesUrl = escapeHtml(project.pages_url || project.repo_url);
        const repoUrl = escapeHtml(project.repo_url || project.pages_url);
        const imgUrl = escapeHtml(project.imagenTarget);
        const title = escapeHtml(project.title || project.repo);
        const owner = escapeHtml(project.owner || 'Tsurematsu');
        const desc = escapeHtml(project.descripcion);

        return `
          <article class="bento-card ${spanClass}">
            <div class="bento-card__media">
              <img src="${imgUrl}" alt="Vista previa de ${title}" loading="lazy" />
              <div class="bento-card__badges">
                <span class="bento-card__owner">${owner}</span>
                ${project.destacado ? '<span class="badge badge--info">Destacado</span>' : ''}
              </div>
            </div>
            <div class="bento-card__body">
              <div class="bento-card__head">
                <h3 class="bento-card__title">${title}</h3>
                ${project.language ? `<span class="meta-item"><span class="lang-dot"></span>${escapeHtml(project.language)}</span>` : ''}
              </div>
              <p class="bento-card__desc">${desc}</p>
              <div class="card__topics">${toolsHtml}</div>
              <div class="card__actions">
                <a class="btn btn--primary btn--sm" href="${pagesUrl}" target="_blank" rel="noopener">Ver presentación</a>
                <a class="btn btn--secondary btn--sm" href="${repoUrl}" target="_blank" rel="noopener">Repositorio</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function loadProjects() {
    try {
      const res = await fetch('./projects.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rawList = Array.isArray(data.projects) ? data.projects : [];
      allProjects = rawList.filter(isValidProject);

      if (metricProjects) metricProjects.textContent = String(allProjects.length);
      if (updatedEl && data.updated_at) {
        updatedEl.textContent = `Actualizado: ${formatDate(data.updated_at)}`;
      }
      populateProjectFilters(allProjects);
      renderProjects();
    } catch {
      if (metricProjects) metricProjects.textContent = '0';
      if (statusBadge && statusText) {
        statusBadge.className = 'badge badge--warn';
        statusBadge.textContent = 'Sin datos';
        statusText.textContent = 'No se pudo cargar ./projects.json';
      }
      allProjects = [];
      renderProjects();
    }
  }

  searchInput?.addEventListener('input', renderProjects);
  ownerSelect?.addEventListener('change', renderProjects);
  toolSelect?.addEventListener('change', renderProjects);

  /* ========================================================================
   * 6. Organizations Section (strictly from ./organizations.json)
   * ======================================================================== */
  const orgsGrid = document.getElementById('orgs-grid');
  const orgsStatusBadge = document.getElementById('orgs-status-badge');
  const orgsStatusText = document.getElementById('orgs-status-text');
  const orgsUpdatedEl = document.getElementById('orgs-updated-at');
  const metricOrgs = document.getElementById('metric-orgs');
  const metricOrgsHint = document.getElementById('metric-orgs-hint');

  async function loadOrganizations() {
    if (!orgsGrid) return;
    try {
      const res = await fetch('./organizations.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const orgs = Array.isArray(data.organizations) ? data.organizations : [];

      if (metricOrgs) metricOrgs.textContent = String(orgs.length);
      if (metricOrgsHint && data.updated_at) {
        metricOrgsHint.textContent = `Sync: ${formatDate(data.updated_at)}`;
      }
      if (orgsUpdatedEl && data.updated_at) {
        orgsUpdatedEl.textContent = `Última actualización: ${formatDate(data.updated_at)}`;
      }
      if (orgsStatusBadge && orgsStatusText) {
        orgsStatusBadge.className = orgs.length > 0 ? 'badge badge--success' : 'badge badge--warn';
        orgsStatusBadge.textContent = `${orgs.length} ${orgs.length === 1 ? 'organización' : 'organizaciones'}`;
        orgsStatusText.textContent = 'Cargadas exclusivamente desde ./organizations.json';
      }

      if (orgs.length === 0) {
        orgsGrid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <p class="empty-state__title">Sin organizaciones públicas registradas</p>
            <p class="empty-state__desc">Cuando el job diario detecte organizaciones con membresía pública, aparecerán aquí automáticamente.</p>
          </div>
        `;
        return;
      }

      orgsGrid.innerHTML = orgs
        .map((org) => {
          const name = escapeHtml(org.name || org.login);
          const login = escapeHtml(org.login);
          const desc = org.description
            ? escapeHtml(org.description)
            : 'Organización pública de desarrollo y herramientas en GitHub.';
          const avatarBase = org.avatar_url || '';
          const sep = avatarBase.includes('?') ? '&' : '?';
          const avatarSrc = avatarBase ? escapeHtml(`${avatarBase}${sep}s=96`) : '';
          const reposCount = Number(org.public_repos || 0);
          const hasDashboard = Boolean(org.has_dashboard && org.dashboard_url);
          const dashboardUrl = hasDashboard ? escapeHtml(org.dashboard_url) : '';
          const htmlUrl = escapeHtml(org.html_url || `https://github.com/${org.login}`);

          return `
            <article class="org-card">
              <div class="org-card__header">
                <div class="org-card__identity">
                  ${avatarSrc ? `<img class="org-card__avatar" src="${avatarSrc}" alt="Avatar de ${login}" width="40" height="40" loading="lazy" />` : ''}
                  <div>
                    <h3 class="org-card__name">${name}</h3>
                    <span class="org-card__login">@${login}</span>
                  </div>
                </div>
                <span class="badge ${hasDashboard ? 'badge--success' : 'badge--info'}">
                  ${hasDashboard ? 'Dashboard activo' : 'GitHub'}
                </span>
              </div>

              <p class="card__desc">${desc}</p>

              <div class="card__meta">
                <span class="meta-item">
                  <span class="lang-dot"></span>
                  <strong>${reposCount}</strong> ${reposCount === 1 ? 'repositorio público' : 'repositorios públicos'}
                </span>
              </div>

              <div class="card__actions">
                ${
                  hasDashboard
                    ? `<a class="btn btn--primary btn--sm" href="${dashboardUrl}" target="_blank" rel="noopener">Abrir dashboard</a>
                       <a class="btn btn--secondary btn--sm" href="${htmlUrl}" target="_blank" rel="noopener">Ver en GitHub</a>`
                    : `<a class="btn btn--primary btn--sm" href="${htmlUrl}" target="_blank" rel="noopener">Ver en GitHub</a>`
                }
              </div>
            </article>
          `;
        })
        .join('');
    } catch {
      if (metricOrgs) metricOrgs.textContent = '0';
      if (orgsStatusBadge && orgsStatusText) {
        orgsStatusBadge.className = 'badge badge--error';
        orgsStatusBadge.textContent = 'Error';
        orgsStatusText.textContent = 'No se pudo cargar ./organizations.json';
      }
      orgsGrid.innerHTML = `
        <div class="message-bar message-bar--error" style="grid-column: 1 / -1;">
          <span class="message-bar__icon" aria-hidden="true">!</span>
          <div>No se pudo leer <code>./organizations.json</code>. Verifica que el archivo exista en <code>docs/</code>.</div>
        </div>
      `;
    }
  }

  loadProjects();
  loadOrganizations();
})();
