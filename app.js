(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const routes = {
    foundation: { label: '表示与渲染基础', color: '#5b9bd5', ink: '#2d6296', tint: '#deebf7' },
    spectral: { label: '高光谱三维重建', color: '#6fa843', ink: '#3d6e1d', tint: '#e2f0d9' },
    data: { label: '多模态数据与重建', color: '#8e6bbf', ink: '#5b3a8c', tint: '#ede4f7' },
    materials: { label: '材料分解与理解', color: '#eeb211', ink: '#8a6200', tint: '#fff2cc' }
  };

  // Sort chronologically by year while preserving original array order for same-year ties.
  const papers = (window.PAPERS || [])
    .map((paper, index) => ({ ...paper, _order: index }))
    .sort((a, b) => a.year - b.year || a._order - b._order);

  const years = [...new Set(papers.map(p => p.year))].sort((a, b) => a - b);
  const knownIds = new Set(papers.map(p => p.id));

  // Persist only explicitly hidden paper IDs so newly added papers stay visible across refreshes.
  localStorage.removeItem('timeline-visible');
  localStorage.removeItem('timeline-known');
  let storedHidden = [];
  try { storedHidden = JSON.parse(localStorage.getItem('timeline-hidden') || '[]'); } catch { storedHidden = []; }
  if (!Array.isArray(storedHidden)) storedHidden = [];
  const hiddenIds = new Set(storedHidden.filter(id => knownIds.has(id)));
  const visible = new Set(papers.map(p => p.id).filter(id => !hiddenIds.has(id)));

  let activeRoute = 'all';
  let activeYear = 'all';
  let viewMode = new URLSearchParams(window.location.search).get('view') === 'table' ? 'table' : 'timeline';
  let tableSort = { key: 'year', dir: 'asc' };
  const quickFilters = { code: false, highlight: false, notes: false };
  let currentPaperId = null;
  let currentOrderedList = [];
  let lastLayout = null;
  let lastShown = [];

  // User-editable personal notes stored locally (empty by default).
  let notesMap = {};
  try {
    const rawNotes = JSON.parse(localStorage.getItem('timeline-notes') || '{}');
    if (rawNotes && typeof rawNotes === 'object' && !Array.isArray(rawNotes)) {
      notesMap = rawNotes;
    }
  } catch {
    notesMap = {};
  }

  function saveNotes() {
    localStorage.setItem('timeline-notes', JSON.stringify(notesMap));
  }

  function getNote(paper) {
    if (!paper) return '';
    if (Object.prototype.hasOwnProperty.call(notesMap, paper.id)) {
      return String(notesMap[paper.id] || '');
    }
    return String(paper.notes || '');
  }

  const $ = id => document.getElementById(id);
  const search = $('search');

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function routeOf(paper) {
    return routes[paper.category] || routes.foundation;
  }

  function venueLabel(paper) {
    return paper.shortVenue || paper.venue;
  }

  function venueColor(paper) {
    const tag = `${paper.shortVenue || ''} ${paper.venue || ''}`.toLowerCase();
    if (tag.includes('cvpr')) return '#4a78b5';
    if (tag.includes('arxiv')) return '#b02a2a';
    if (tag.includes('3dv') || tag.includes('icassp')) return '#7550a3';
    return '#222222';
  }

  function saveVisibility() {
    const hidden = papers.filter(p => !visible.has(p.id)).map(p => p.id);
    localStorage.setItem('timeline-hidden', JSON.stringify(hidden));
  }

  function syncRouteChips() {
    document.querySelectorAll('#category-filters .filter-chip').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.route === activeRoute);
    });
  }

  function setRouteFilter(routeId) {
    activeRoute = (activeRoute === routeId && routeId !== 'all') ? 'all' : routeId;
    syncRouteChips();
    render();
  }

  function initHeaderMeta() {
    $('total-count').textContent = String(papers.length);
    if (years.length > 1) {
      $('year-span').textContent = `${years[0]}—${years[years.length - 1]}`;
    } else if (years.length === 1) {
      $('year-span').textContent = String(years[0]);
    }
  }

  function buildFilters() {
    const wrapper = $('category-filters');
    const items = [
      ['all', '全部路线', '#777a72'],
      ...Object.entries(routes).map(([id, route]) => [id, route.label, route.color])
    ];
    items.forEach(([id, label, color], index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-chip${index === 0 ? ' active' : ''}`;
      btn.dataset.route = id;
      btn.innerHTML = `<i style="--dot:${color}"></i>${label}`;
      btn.addEventListener('click', () => {
        activeRoute = id;
        syncRouteChips();
        render();
      });
      wrapper.append(btn);
    });

    const yearSelect = $('year-filter');
    years.forEach(year => yearSelect.add(new Option(year, year)));
    yearSelect.addEventListener('change', event => {
      activeYear = event.target.value;
      render();
    });

    $('quick-filters').addEventListener('click', event => {
      const btn = event.target.closest('.quick-chip');
      if (!btn) return;
      const key = btn.dataset.quick;
      quickFilters[key] = !quickFilters[key];
      btn.classList.toggle('active', quickFilters[key]);
      btn.setAttribute('aria-pressed', String(quickFilters[key]));
      render();
    });

    document.querySelectorAll('.view-switch .view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setViewMode(btn.dataset.view);
      });
    });
  }

  function setViewMode(mode) {
    viewMode = mode === 'table' ? 'table' : 'timeline';
    document.querySelectorAll('.view-switch .view-btn').forEach(btn => {
      const active = btn.dataset.view === viewMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    render();
  }

  function buildManager() {
    const wrapper = $('paper-checkboxes');
    papers.forEach(paper => {
      const route = routeOf(paper);
      const label = document.createElement('label');
      label.className = 'paper-check';
      label.innerHTML = `<input type="checkbox" value="${paper.id}" ${visible.has(paper.id) ? 'checked' : ''}><i style="--route:${route.color}"></i><span title="${paper.title}">${paper.year} · ${paper.shortTitle}</span>`;
      wrapper.append(label);
    });

    wrapper.addEventListener('change', event => {
      if (event.target.type !== 'checkbox') return;
      if (event.target.checked) visible.add(event.target.value);
      else visible.delete(event.target.value);
      saveVisibility();
      render();
    });

    $('show-all').addEventListener('click', () => {
      papers.forEach(p => visible.add(p.id));
      wrapper.querySelectorAll('input').forEach(input => { input.checked = true; });
      saveVisibility();
      render();
    });

    $('hide-all').addEventListener('click', () => {
      visible.clear();
      wrapper.querySelectorAll('input').forEach(input => { input.checked = false; });
      saveVisibility();
      render();
    });

    $('manage-toggle').addEventListener('click', () => {
      const panel = $('paper-manager');
      const open = panel.hidden;
      panel.hidden = !open;
      $('manage-toggle').setAttribute('aria-expanded', String(open));
    });
  }

  function matches(paper) {
    const query = search.value.trim().toLocaleLowerCase();
    const noteText = getNote(paper).trim();
    if (!visible.has(paper.id)) return false;
    if (activeRoute !== 'all' && paper.category !== activeRoute) return false;
    if (activeYear !== 'all' && String(paper.year) !== activeYear) return false;
    if (quickFilters.code && !(paper.links && paper.links.code)) return false;
    if (quickFilters.highlight && !paper.highlight) return false;
    if (quickFilters.notes && !noteText) return false;
    if (!query) return true;
    const haystack = [
      paper.title,
      paper.shortTitle,
      paper.venue,
      paper.shortVenue || '',
      paper.highlight || '',
      paper.affiliation || '',
      paper.affiliationFull || '',
      paper.authors || '',
      paper.context || '',
      paper.coreIdea || '',
      noteText,
      ...(paper.contributions || [])
    ].join(' ').toLocaleLowerCase();
    return haystack.includes(query);
  }

  const LINK_ORDER = ['paper', 'project', 'code', 'poster', 'dataset', 'video', 'slides'];
  const LINK_META = {
    paper: {
      label: '论文',
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>'
    },
    project: {
      label: '主页',
      icon: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
    },
    code: {
      label: '代码',
      icon: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>'
    },
    poster: {
      label: '海报',
      icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5L5 20"/>'
    },
    dataset: {
      label: '数据集',
      icon: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>'
    },
    video: {
      label: '视频',
      icon: '<circle cx="12" cy="12" r="9"/><polygon points="10 8.5 16 12 10 15.5 10 8.5"/>'
    },
    slides: {
      label: '幻灯片',
      icon: '<rect x="3" y="4" width="18" height="12" rx="2"/><line x1="12" y1="16" x2="12" y2="20"/><line x1="8" y1="20" x2="16" y2="20"/>'
    },
    _default: {
      label: '',
      icon: '<path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11 4.93"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L13 19.07"/>'
    }
  };

  function renderDialogLinks(paper) {
    const container = $('dialog-links');
    container.replaceChildren();
    const links = paper.links;
    if (!links || typeof links !== 'object') {
      container.hidden = true;
      return;
    }
    const keys = [
      ...LINK_ORDER.filter(key => links[key]),
      ...Object.keys(links).filter(key => !LINK_ORDER.includes(key) && links[key])
    ];
    if (!keys.length) {
      container.hidden = true;
      return;
    }
    keys.forEach(key => {
      const url = String(links[key]).trim();
      if (!url) return;
      const meta = LINK_META[key] || LINK_META._default;
      const label = meta.label || key;
      const link = document.createElement('a');
      link.className = 'resource-pill';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${meta.icon}</svg><span>${label}</span><span class="pill-arrow" aria-hidden="true">↗</span>`;
      container.append(link);
    });
    container.hidden = container.children.length === 0;
  }

  function renderDialogNote(paper, editing = false) {
    const emptyWrap = $('dialog-note-empty');
    const section = $('dialog-note-section');
    const textEl = $('dialog-note-text');
    const editBtn = $('dialog-note-edit');
    const editor = $('dialog-note-editor');
    const input = $('dialog-note-input');
    const clearBtn = $('dialog-note-clear');
    const note = getNote(paper).trim();

    if (editing) {
      emptyWrap.hidden = true;
      section.hidden = false;
      textEl.hidden = true;
      editBtn.hidden = true;
      editor.hidden = false;
      input.value = note;
      clearBtn.hidden = !note;
      requestAnimationFrame(() => input.focus());
      return;
    }

    editor.hidden = true;
    if (note) {
      emptyWrap.hidden = true;
      section.hidden = false;
      textEl.textContent = note;
      textEl.hidden = false;
      editBtn.hidden = false;
    } else {
      emptyWrap.hidden = false;
      section.hidden = true;
      textEl.textContent = '';
    }
  }

  function updateDialogNav() {
    const list = currentOrderedList.length ? currentOrderedList : papers;
    const idx = list.findIndex(p => p.id === currentPaperId);
    const prevBtn = $('dialog-prev');
    const nextBtn = $('dialog-next');
    const counter = $('dialog-counter');

    if (idx === -1) {
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      $('dialog-prev-label').textContent = '上一篇';
      $('dialog-next-label').textContent = '下一篇';
      counter.textContent = '';
      return;
    }

    counter.textContent = `${idx + 1} / ${list.length}`;
    if (idx > 0) {
      prevBtn.disabled = false;
      $('dialog-prev-label').textContent = list[idx - 1].shortTitle;
    } else {
      prevBtn.disabled = true;
      $('dialog-prev-label').textContent = '已是第一篇';
    }
    if (idx < list.length - 1) {
      nextBtn.disabled = false;
      $('dialog-next-label').textContent = list[idx + 1].shortTitle;
    } else {
      nextBtn.disabled = true;
      $('dialog-next-label').textContent = '已是最后一篇';
    }
  }

  function stepDialogPaper(delta) {
    const list = currentOrderedList.length ? currentOrderedList : papers;
    const idx = list.findIndex(p => p.id === currentPaperId);
    if (idx === -1) return;
    const target = list[idx + delta];
    if (target) openPaper(target);
  }

  function openPaper(paper) {
    currentPaperId = paper.id;
    const route = routeOf(paper);
    const dialog = $('paper-dialog');
    dialog.style.setProperty('--route', route.color);
    dialog.style.setProperty('--route-ink', route.ink);
    dialog.style.setProperty('--route-tint', route.tint);

    const cat = $('dialog-category');
    cat.textContent = route.label;
    cat.style.setProperty('--route', route.color);
    cat.style.setProperty('--route-ink', route.ink);
    cat.style.setProperty('--route-tint', route.tint);

    const hl = $('dialog-highlight');
    if (paper.highlight) {
      hl.textContent = `★ ${paper.highlight}`;
      hl.hidden = false;
    } else {
      hl.textContent = '';
      hl.hidden = true;
    }

    $('dialog-meta').textContent = `${paper.year}  /  ${paper.venue}`;
    $('dialog-title').textContent = paper.title;
    $('dialog-authors').textContent = paper.authors || '';
    $('dialog-affiliation').textContent = paper.affiliationFull || paper.affiliation || '';
    renderDialogLinks(paper);
    $('dialog-context').textContent = paper.context || paper.problem || '';
    $('dialog-core').textContent = paper.coreIdea || paper.problem || '';

    const figSection = $('dialog-figure-section');
    const figImg = $('dialog-figure-img');
    const figCaption = $('dialog-figure-caption');
    if (paper.figure) {
      figImg.src = paper.figure;
      figImg.alt = `${paper.shortTitle} 方法框架图`;
      if (paper.figureCaption) {
        figCaption.textContent = paper.figureCaption;
        figCaption.hidden = false;
      } else {
        figCaption.textContent = '';
        figCaption.hidden = true;
      }
      figSection.hidden = false;
    } else {
      figImg.removeAttribute('src');
      figImg.alt = '';
      figCaption.textContent = '';
      figCaption.hidden = true;
      figSection.hidden = true;
    }

    $('dialog-contributions').replaceChildren(
      ...(paper.contributions || []).map(text => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      })
    );
    renderDialogNote(paper, false);
    updateDialogNav();
    dialog.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
  }

  function createLegendElement(className = 'timeline-legend', shown = null) {
    const box = document.createElement('div');
    box.className = className;
    const presentRoutes = shown && shown.length ? new Set(shown.map(p => p.category)) : null;
    Object.entries(routes).forEach(([id, route]) => {
      if (presentRoutes && !presentRoutes.has(id)) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `legend-btn${activeRoute !== 'all' && activeRoute !== id ? ' is-dim' : ''}`;
      btn.dataset.route = id;
      btn.title = activeRoute === id ? '点击显示全部路线' : `点击筛选：${route.label}`;
      btn.innerHTML = `<span class="legend-mark" style="--route:${route.color}"><span class="legend-line"></span><span class="legend-dot"></span></span><span>${route.label}</span>`;
      btn.addEventListener('click', () => setRouteFilter(id));
      box.append(btn);
    });
    return box;
  }

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function populateVenueElement(el, paper) {
    const text = document.createElement('span');
    text.className = 'venue-text';
    text.style.color = venueColor(paper);
    text.textContent = venueLabel(paper);
    el.append(text);
    if (paper.highlight) {
      const badge = document.createElement('span');
      badge.className = 'venue-badge';
      badge.textContent = `★ ${paper.highlight}`;
      el.append(badge);
    }
  }

  function measurePapers(list) {
    const probe = document.createElement('div');
    probe.className = 'measure-probe';
    document.body.append(probe);

    const measured = list.map(paper => {
      const boxEl = document.createElement('span');
      boxEl.className = 'node-box';
      boxEl.textContent = paper.shortTitle;

      const affilEl = document.createElement('span');
      affilEl.className = 'node-affil';
      affilEl.textContent = paper.affiliation || '';

      const venueEl = document.createElement('span');
      venueEl.className = 'node-venue';
      venueEl.style.position = 'static';
      populateVenueElement(venueEl, paper);

      probe.replaceChildren(boxEl, affilEl, venueEl);
      const boxRect = boxEl.getBoundingClientRect();
      const affilRect = paper.affiliation ? affilEl.getBoundingClientRect() : { width: 0, height: 0 };
      const venueRect = venueEl.getBoundingClientRect();

      const cardGap = paper.affiliation ? 5 : 0;
      const boxW = Math.ceil(boxRect.width);
      const boxH = Math.ceil(boxRect.height);
      const affilW = Math.ceil(affilRect.width);
      const affilH = Math.ceil(affilRect.height);
      const venueW = Math.ceil(venueRect.width);
      const venueH = Math.ceil(venueRect.height);

      return {
        paper,
        boxW,
        boxH,
        affilW,
        affilH,
        venueW,
        venueH,
        cardW: Math.max(boxW, affilW),
        cardH: boxH + (affilH ? affilH + cardGap : 0)
      };
    });

    const legendProbe = createLegendElement('timeline-legend', list);
    legendProbe.style.position = 'static';
    probe.replaceChildren(legendProbe);
    const legendRect = legendProbe.getBoundingClientRect();
    const legendSize = { width: Math.ceil(legendRect.width), height: Math.ceil(legendRect.height) };

    probe.remove();
    return { measured, legendSize };
  }

  function layoutTimeline(shown) {
    const { measured, legendSize } = measurePapers(shown);

    const DOT_R = 5.5;
    const BOX_DOT_GAP = 10; // Center of dot to box edge -> ~4.5px visible white gap
    const STEM_NEAR = 54;
    const maxCardH = Math.max(54, ...measured.map(m => m.cardH));
    // Guarantee tier-1 venue tag stays well clear of tier-0 affiliation box.
    const TIER_DELTA = Math.ceil(maxCardH) + 46;
    const MIN_STEP = 68;
    const CARD_PAD_X = 10;
    const CARD_PAD_Y = 6;
    const VENUE_OFFSET_X = 9;

    const obstacles = [];
    const nodes = [];
    const sideCount = { above: 0, below: 0 };

    function nodeRectsAt(m, x, side, tier) {
      const minStem = Math.max(STEM_NEAR, m.venueH + DOT_R + 14);
      const stemLen = minStem + tier * TIER_DELTA;
      const dotY = side === 'above' ? -stemLen : stemLen;
      const cardTop = side === 'above'
        ? dotY - BOX_DOT_GAP - m.cardH
        : dotY + BOX_DOT_GAP;
      const cardBottom = cardTop + m.cardH;

      // Venue sits alongside the stem, right next to the dot.
      const venueTop = side === 'above'
        ? dotY + DOT_R + 4
        : dotY - DOT_R - 4 - m.venueH;
      const venueBottom = venueTop + m.venueH;

      const cardRect = {
        left: x - m.cardW / 2 - CARD_PAD_X,
        right: x + m.cardW / 2 + CARD_PAD_X,
        top: cardTop - CARD_PAD_Y,
        bottom: cardBottom + CARD_PAD_Y
      };
      const stemRect = {
        left: x - 10,
        right: x + 10,
        top: Math.min(0, dotY) - 4,
        bottom: Math.max(0, dotY) + 4
      };
      const venueRect = {
        left: x + VENUE_OFFSET_X - 4,
        right: x + VENUE_OFFSET_X + m.venueW + 8,
        top: venueTop - 3,
        bottom: venueBottom + 3
      };
      return { dotY, cardTop, cardBottom, venueTop, venueBottom, cardRect, stemRect, venueRect };
    }

    measured.forEach((m, index) => {
      const side = index % 2 === 0 ? 'above' : 'below';
      const tier = sideCount[side] % 2;
      sideCount[side] += 1;

      let x = index === 0
        ? Math.max(46, Math.ceil(m.cardW / 2) + 24)
        : nodes[index - 1].x + MIN_STEP;

      let geom = nodeRectsAt(m, x, side, tier);
      let guard = 0;
      while (guard < 600) {
        let maxShift = 0;
        for (const obs of obstacles) {
          for (const rect of [geom.cardRect, geom.stemRect, geom.venueRect]) {
            if (rectsOverlap(rect, obs)) {
              const push = Math.ceil(obs.right - rect.left) + 2;
              if (push > maxShift) maxShift = push;
            }
          }
        }
        if (maxShift === 0) break;
        x += maxShift;
        geom = nodeRectsAt(m, x, side, tier);
        guard += 1;
      }

      obstacles.push(geom.cardRect, geom.stemRect, geom.venueRect);
      nodes.push({
        ...m,
        side,
        tier,
        x,
        ...geom
      });
    });

    const containerW = Math.max(760, $('timeline-scroll').clientWidth || 1260);
    const rawRight = Math.max(
      ...nodes.map(n => n.x + Math.max(n.cardW / 2 + 12, VENUE_OFFSET_X + n.venueW + 14))
    ) + 52;

    let canvasW = rawRight;
    if (nodes.length >= 4 && rawRight < containerW - 4) {
      const firstX = nodes[0].x;
      const availableSpan = containerW - 12 - firstX;
      const rawSpan = Math.max(1, rawRight - firstX);
      const scale = Math.min(1.52, availableSpan / rawSpan);
      if (scale > 1.01) {
        nodes.forEach(n => {
          n.x = Math.round(firstX + (n.x - firstX) * scale);
        });
        canvasW = Math.max(
          ...nodes.map(n => n.x + Math.max(n.cardW / 2 + 12, VENUE_OFFSET_X + n.venueW + 14))
        ) + 52;
      }
    }

    canvasW = Math.max(canvasW, legendSize.width + 120);

    const aboveNodes = nodes.filter(n => n.side === 'above');
    const belowNodes = nodes.filter(n => n.side === 'below');
    let topExtent = Math.max(
      aboveNodes.length ? 124 : 84,
      ...aboveNodes.map(n => Math.ceil(-n.cardTop) + 24)
    );
    let bottomExtent = Math.max(
      belowNodes.length ? 124 : 84,
      legendSize.height + 26,
      ...belowNodes.map(n => Math.ceil(n.cardBottom) + 24)
    );

    // Guarantee bottom-right legend never overlaps any below-axis node, stem, or venue label.
    const legendLeft = canvasW - legendSize.width - 14;
    const legendRight = canvasW - 14;
    const legendTop = bottomExtent - legendSize.height - 12;
    const legendBottom = bottomExtent - 12;

    let maxConflictBottom = 0;
    nodes.forEach(n => {
      if (n.side !== 'below') return;
      const cLeft = n.x - n.cardW / 2 - 8;
      const cRight = n.x + n.cardW / 2 + 8;
      const vLeft = n.x + VENUE_OFFSET_X - 4;
      const vRight = n.x + VENUE_OFFSET_X + n.venueW + 6;
      const overlapsCard = cRight > legendLeft && cLeft < legendRight && n.cardBottom + 6 > legendTop && n.cardTop - 6 < legendBottom;
      const overlapsVenue = vRight > legendLeft && vLeft < legendRight && n.venueBottom + 4 > legendTop && n.venueTop - 4 < legendBottom;
      if (overlapsCard) maxConflictBottom = Math.max(maxConflictBottom, Math.ceil(n.cardBottom));
      if (overlapsVenue) maxConflictBottom = Math.max(maxConflictBottom, Math.ceil(n.venueBottom));
    });
    if (maxConflictBottom > 0) {
      bottomExtent = Math.max(bottomExtent, maxConflictBottom + legendSize.height + 28);
    }

    return {
      nodes,
      canvasW: Math.ceil(canvasW),
      axisY: topExtent,
      canvasH: topExtent + bottomExtent,
      dotR: DOT_R,
      venueOffsetX: VENUE_OFFSET_X
    };
  }

  function renderDesktop(shown) {
    const stage = $('timeline-stage');
    stage.replaceChildren();
    if (!shown.length) return;

    const layout = layoutTimeline(shown);
    lastLayout = layout;
    lastShown = shown;
    stage.style.width = `${layout.canvasW}px`;
    stage.style.height = `${layout.canvasH}px`;

    const svg = svgEl('svg', {
      class: 'timeline-svg',
      width: layout.canvasW,
      height: layout.canvasH,
      viewBox: `0 0 ${layout.canvasW} ${layout.canvasH}`,
      role: 'presentation'
    });

    const stemMap = new Map();
    layout.nodes.forEach(node => {
      const route = routeOf(node.paper);
      const absDotY = layout.axisY + node.dotY;

      const group = svgEl('g', { class: 'stem-group', 'data-id': node.paper.id });
      group.append(
        svgEl('line', {
          x1: node.x,
          y1: layout.axisY,
          x2: node.x,
          y2: absDotY,
          stroke: route.color,
          'stroke-width': 3
        }),
        svgEl('circle', {
          cx: node.x,
          cy: absDotY,
          r: layout.dotR,
          fill: route.color
        })
      );
      stemMap.set(node.paper.id, group);
      svg.append(group);
    });

    // Draw the black horizontal axis and arrowhead on top for clean T-junctions.
    const axisEnd = layout.canvasW - 16;
    svg.append(
      svgEl('line', {
        x1: 6,
        y1: layout.axisY,
        x2: axisEnd,
        y2: layout.axisY,
        stroke: '#111111',
        'stroke-width': 3.5
      }),
      svgEl('polygon', {
        points: `${axisEnd - 1},${layout.axisY - 6.5} ${layout.canvasW - 3},${layout.axisY} ${axisEnd - 1},${layout.axisY + 6.5}`,
        fill: '#111111'
      })
    );

    stage.append(svg);

    layout.nodes.forEach(node => {
      const paper = node.paper;
      const route = routeOf(paper);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `timeline-node is-${node.side}`;
      btn.dataset.id = paper.id;
      btn.style.left = `${node.x}px`;
      btn.style.top = `${layout.axisY + node.cardTop}px`;
      btn.style.setProperty('--route', route.color);
      btn.style.setProperty('--route-tint', route.tint);
      btn.title = `${paper.title} (${paper.venue})`;
      btn.setAttribute('aria-label', `查看 ${paper.title}`);

      const box = document.createElement('span');
      box.className = 'node-box';
      box.textContent = paper.shortTitle;

      const affil = paper.affiliation ? document.createElement('span') : null;
      if (affil) {
        affil.className = 'node-affil';
        affil.textContent = paper.affiliation;
      }

      if (node.side === 'above') {
        if (affil) btn.append(affil);
        btn.append(box);
      } else {
        btn.append(box);
        if (affil) btn.append(affil);
      }

      const stemGroup = stemMap.get(paper.id);
      const setHover = active => stemGroup?.classList.toggle('is-hovered', active);
      btn.addEventListener('mouseenter', () => setHover(true));
      btn.addEventListener('mouseleave', () => setHover(false));
      btn.addEventListener('focus', () => setHover(true));
      btn.addEventListener('blur', () => setHover(false));
      btn.addEventListener('click', () => openPaper(paper));

      const venue = document.createElement('span');
      venue.className = 'node-venue';
      venue.style.left = `${node.x + layout.venueOffsetX}px`;
      venue.style.top = `${layout.axisY + node.venueTop}px`;
      populateVenueElement(venue, paper);

      stage.append(btn, venue);
    });

    stage.append(createLegendElement('timeline-legend', shown));
  }

  function renderMobile(shown) {
    const mobile = $('timeline-mobile');
    mobile.replaceChildren();
    if (!shown.length) return;

    mobile.append(createLegendElement('mobile-legend', shown));
    const track = document.createElement('div');
    track.className = 'mobile-track';
    shown.forEach(paper => {
      const route = routeOf(paper);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mobile-node';
      card.style.setProperty('--route', route.color);
      card.style.setProperty('--route-tint', route.tint);
      const badgeHtml = paper.highlight
        ? `<span class="venue-badge">★ ${paper.highlight}</span>`
        : '';
      card.innerHTML = `
        <span class="mobile-node-head">
          <span class="mobile-node-box">${paper.shortTitle}</span>
          <span class="mobile-node-right">
            ${badgeHtml}
            <span class="mobile-node-venue" style="color:${venueColor(paper)}">${venueLabel(paper)}</span>
          </span>
        </span>
        <span class="mobile-node-affil">${paper.affiliation || paper.venue}</span>
      `;
      card.addEventListener('click', () => openPaper(paper));
      track.append(card);
    });
    mobile.append(track);
  }

  function updateHeaderSummary(shown) {
    $('total-count').textContent = String(shown.length);
    if (!shown.length) {
      $('year-span').textContent = '—';
      return;
    }
    const shownYears = shown.map(p => p.year);
    const minY = Math.min(...shownYears);
    const maxY = Math.max(...shownYears);
    $('year-span').textContent = minY === maxY ? String(minY) : `${minY}—${maxY}`;
  }

  function sortForTable(list) {
    const dir = tableSort.dir === 'desc' ? -1 : 1;
    const key = tableSort.key;
    return [...list].sort((a, b) => {
      if (key === 'year') return (a.year - b.year) * dir || (a._order - b._order);
      if (key === 'category') return routeOf(a).label.localeCompare(routeOf(b).label, 'zh-CN') * dir || a.year - b.year;
      if (key === 'venue') return venueLabel(a).localeCompare(venueLabel(b)) * dir || a.year - b.year;
      if (key === 'affiliation') return String(a.affiliation || '').localeCompare(String(b.affiliation || ''), 'zh-CN') * dir;
      return String(a.shortTitle || '').localeCompare(String(b.shortTitle || '')) * dir;
    });
  }

  function renderTable(shown) {
    const container = $('comparison-view');
    container.replaceChildren();
    if (!shown.length) return [];

    const sorted = sortForTable(shown);
    const table = document.createElement('table');
    table.className = 'comparison-table';

    const columns = [
      { key: 'year', label: '年份' },
      { key: 'shortTitle', label: '论文' },
      { key: 'venue', label: '会议' },
      { key: 'category', label: '研究路线' },
      { key: 'affiliation', label: '单位' },
      { key: null, label: '核心思想' },
      { key: null, label: '链接' }
    ];

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    columns.forEach(col => {
      const th = document.createElement('th');
      if (col.key) {
        const isSorted = tableSort.key === col.key;
        th.className = `is-sortable${isSorted ? ' is-sorted' : ''}`;
        const arrow = isSorted ? (tableSort.dir === 'asc' ? '↑' : '↓') : '↕';
        th.innerHTML = `${col.label}<span class="sort-indicator" aria-hidden="true">${arrow}</span>`;
        th.addEventListener('click', () => {
          if (tableSort.key === col.key) {
            tableSort.dir = tableSort.dir === 'asc' ? 'desc' : 'asc';
          } else {
            tableSort = { key: col.key, dir: 'asc' };
          }
          render();
        });
      } else {
        th.textContent = col.label;
      }
      headRow.append(th);
    });
    thead.append(headRow);

    const tbody = document.createElement('tbody');
    sorted.forEach(paper => {
      const route = routeOf(paper);
      const tr = document.createElement('tr');
      tr.style.setProperty('--route', route.color);
      tr.style.setProperty('--route-ink', route.ink);
      tr.style.setProperty('--route-tint', route.tint);

      const tdYear = document.createElement('td');
      tdYear.className = 'td-year';
      tdYear.textContent = String(paper.year);

      const tdPaper = document.createElement('td');
      const titleTop = document.createElement('div');
      titleTop.className = 'td-paper-title';
      const chip = document.createElement('span');
      chip.className = 'table-paper-chip';
      chip.textContent = paper.shortTitle;
      titleTop.append(chip);
      if (getNote(paper).trim()) {
        const nb = document.createElement('span');
        nb.className = 'table-note-badge';
        nb.textContent = '笔记';
        titleTop.append(nb);
      }
      const fullTitle = document.createElement('span');
      fullTitle.className = 'table-full-title';
      fullTitle.textContent = paper.title;
      tdPaper.append(titleTop, fullTitle);

      const tdVenue = document.createElement('td');
      tdVenue.className = 'td-venue';
      const vStack = document.createElement('div');
      vStack.className = 'table-venue-stack';
      populateVenueElement(vStack, paper);
      tdVenue.append(vStack);

      const tdRoute = document.createElement('td');
      const rPill = document.createElement('span');
      rPill.className = 'table-route-pill';
      rPill.textContent = route.label;
      tdRoute.append(rPill);

      const tdAffil = document.createElement('td');
      tdAffil.className = 'td-affil';
      tdAffil.textContent = paper.affiliation || '—';

      const tdIdea = document.createElement('td');
      tdIdea.className = 'td-idea';
      tdIdea.textContent = paper.coreIdea || paper.problem || '';

      const tdLinks = document.createElement('td');
      tdLinks.className = 'td-links';
      const wrap = document.createElement('div');
      wrap.className = 'table-links-wrap';
      const links = paper.links || {};
      const linkKeys = [
        ...LINK_ORDER.filter(k => links[k]),
        ...Object.keys(links).filter(k => !LINK_ORDER.includes(k) && links[k])
      ];
      if (linkKeys.length) {
        linkKeys.forEach(k => {
          const a = document.createElement('a');
          a.className = 'table-link';
          a.href = links[k];
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = (LINK_META[k] && LINK_META[k].label) || k;
          a.addEventListener('click', event => event.stopPropagation());
          wrap.append(a);
        });
      } else {
        wrap.textContent = '—';
      }
      tdLinks.append(wrap);

      tr.append(tdYear, tdPaper, tdVenue, tdRoute, tdAffil, tdIdea, tdLinks);
      tr.addEventListener('click', () => openPaper(paper));
      tbody.append(tr);
    });

    table.append(thead, tbody);
    container.append(table);
    return sorted;
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mixHex(hexA, hexB, weight = 0.5) {
    const parse = hex => {
      const h = hex.replace('#', '');
      return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
    };
    const [r1, g1, b1] = parse(hexA);
    const [r2, g2, b2] = parse(hexB);
    const mix = (a, b) => Math.round(a * (1 - weight) + b * weight).toString(16).padStart(2, '0');
    return `#${mix(r1, r2)}${mix(g1, g2)}${mix(b1, b2)}`;
  }

  function buildExportSvg(shown) {
    if (!shown.length) return null;
    const layout = layoutTimeline(shown);
    const pad = 28;
    const totalW = layout.canvasW + pad * 2;
    const totalH = layout.canvasH + pad * 2;
    const axisY = layout.axisY + pad;
    const axisEnd = pad + layout.canvasW - 16;

    const parts = [];
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">`);
    parts.push('<defs>');
    Object.entries(routes).forEach(([id, route]) => {
      const top = mixHex(route.tint, '#ffffff', 0.58);
      const mid = mixHex(route.tint, '#ffffff', 0.2);
      parts.push(
        `<linearGradient id="glass-fill-${id}" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0%" stop-color="${top}"/>` +
        `<stop offset="50%" stop-color="${mid}"/>` +
        `<stop offset="100%" stop-color="${route.tint}"/>` +
        `</linearGradient>`
      );
    });
    parts.push(
      '<linearGradient id="glass-sheen" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.68"/>' +
      '<stop offset="55%" stop-color="#ffffff" stop-opacity="0.1"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
      '</linearGradient>'
    );
    parts.push(
      '<linearGradient id="glass-rim" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
      '<stop offset="48%" stop-color="#ffffff" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0.62"/>' +
      '</linearGradient>'
    );
    parts.push(
      '<linearGradient id="legend-fill" x1="0" y1="0" x2="0.85" y2="1">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>' +
      '<stop offset="55%" stop-color="#f1f4f9" stop-opacity="0.88"/>' +
      '<stop offset="100%" stop-color="#fafbfd" stop-opacity="0.94"/>' +
      '</linearGradient>'
    );
    parts.push(
      '<linearGradient id="badge-fill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#fff8f2"/>' +
      '<stop offset="100%" stop-color="#ffebd9"/>' +
      '</linearGradient>'
    );
    parts.push(
      '<filter id="node-shadow" x="-25%" y="-35%" width="150%" height="190%">' +
      '<feDropShadow dx="0" dy="4" stdDeviation="4.5" flood-color="#0f172a" flood-opacity="0.11"/>' +
      '<feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="#0f172a" flood-opacity="0.06"/>' +
      '</filter>'
    );
    parts.push(
      '<filter id="legend-shadow" x="-22%" y="-25%" width="144%" height="165%">' +
      '<feDropShadow dx="0" dy="9" stdDeviation="8.5" flood-color="#0f172a" flood-opacity="0.12"/>' +
      '<feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#0f172a" flood-opacity="0.06"/>' +
      '</filter>'
    );
    parts.push(
      '<filter id="badge-shadow" x="-20%" y="-30%" width="140%" height="180%">' +
      '<feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#7c2d12" flood-opacity="0.09"/>' +
      '</filter>'
    );
    parts.push('</defs>');
    parts.push(`<rect width="${totalW}" height="${totalH}" fill="#ffffff"/>`);

    // Draw stems and glossy dots first so the black axis overlays cleanly.
    layout.nodes.forEach(node => {
      const route = routeOf(node.paper);
      const x = node.x + pad;
      const dotY = axisY + node.dotY;
      parts.push(`<line x1="${x}" y1="${axisY}" x2="${x}" y2="${dotY}" stroke="${route.color}" stroke-width="3"/>`);
      parts.push(`<circle cx="${x}" cy="${dotY}" r="${layout.dotR}" fill="${route.color}"/>`);
      parts.push(`<circle cx="${x - 1.6}" cy="${dotY - 1.6}" r="1.7" fill="#ffffff" fill-opacity="0.55"/>`);
    });

    // Black horizontal axis + arrowhead on top.
    parts.push(`<line x1="${pad + 6}" y1="${axisY}" x2="${axisEnd}" y2="${axisY}" stroke="#111111" stroke-width="3.5"/>`);
    parts.push(`<polygon points="${axisEnd - 1},${axisY - 6.5} ${pad + layout.canvasW - 3},${axisY} ${axisEnd - 1},${axisY + 6.5}" fill="#111111"/>`);

    // Paper nodes with Liquid Glass gradients, specular sheen, rim, and soft shadow.
    layout.nodes.forEach(node => {
      const p = node.paper;
      const routeId = routes[p.category] ? p.category : 'foundation';
      const route = routeOf(p);
      const x = node.x + pad;
      const cardTop = axisY + node.cardTop;
      const cardGap = p.affiliation ? 5 : 0;
      const boxY = node.side === 'above' ? cardTop + node.affilH + cardGap : cardTop;
      const boxX = x - node.boxW / 2;
      const sheenH = Math.round(node.boxH * 0.52);

      parts.push(`<rect x="${boxX}" y="${boxY}" width="${node.boxW}" height="${node.boxH}" rx="10" ry="10" fill="url(#glass-fill-${routeId})" stroke="${route.color}" stroke-opacity="0.26" stroke-width="1" filter="url(#node-shadow)"/>`);
      parts.push(`<rect x="${boxX + 1}" y="${boxY + 1}" width="${node.boxW - 2}" height="${sheenH}" rx="9" ry="9" fill="url(#glass-sheen)"/>`);
      parts.push(`<rect x="${boxX + 0.8}" y="${boxY + 0.8}" width="${node.boxW - 1.6}" height="${node.boxH - 1.6}" rx="9.2" ry="9.2" fill="none" stroke="url(#glass-rim)" stroke-width="1"/>`);
      parts.push(`<text x="${x}" y="${boxY + node.boxH / 2 + 5.5}" text-anchor="middle" font-family="Times New Roman, Georgia, Noto Serif SC, serif" font-size="16" font-weight="500" fill="#161616">${escapeXml(p.shortTitle)}</text>`);

      if (p.affiliation) {
        const affilY = node.side === 'above'
          ? cardTop + node.affilH - 2
          : boxY + node.boxH + cardGap + node.affilH - 2;
        parts.push(`<text x="${x}" y="${affilY}" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Noto Sans SC, Arial, sans-serif" font-size="11.5" fill="#464844">${escapeXml(p.affiliation)}</text>`);
      }

      const vx = x + layout.venueOffsetX;
      const vy = axisY + node.venueTop + 12;
      parts.push(`<text x="${vx}" y="${vy}" font-family="Times New Roman, Georgia, serif" font-size="13" font-style="italic" fill="${venueColor(p)}">${escapeXml(venueLabel(p))}</text>`);

      if (p.highlight) {
        const badgeText = `★ ${p.highlight}`;
        const badgeW = Math.max(48, badgeText.length * 7 + 12);
        const badgeY = vy + 6;
        parts.push(`<rect x="${vx}" y="${badgeY}" width="${badgeW}" height="17" rx="8.5" ry="8.5" fill="url(#badge-fill)" stroke="#f0bfa0" stroke-width="1" filter="url(#badge-shadow)"/>`);
        parts.push(`<rect x="${vx + 0.8}" y="${badgeY + 0.8}" width="${badgeW - 1.6}" height="15.4" rx="7.7" ry="7.7" fill="none" stroke="url(#glass-rim)" stroke-width="0.9"/>`);
        parts.push(`<text x="${vx + badgeW / 2}" y="${badgeY + 12}" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Noto Sans SC, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#b54512">${escapeXml(badgeText)}</text>`);
      }
    });

    // Bottom-right Liquid Glass legend containing only routes present in shown papers.
    const present = new Set(shown.map(p => p.category));
    const legendRoutes = Object.entries(routes).filter(([id]) => present.has(id));
    if (legendRoutes.length) {
      const lPadX = 16;
      const lPadY = 11;
      const rowH = 22;
      const lW = 168;
      const lH = lPadY * 2 + legendRoutes.length * rowH - 2;
      const lx = pad + layout.canvasW - lW - 14;
      const ly = pad + layout.canvasH - lH - 12;
      const lSheenH = Math.round(lH * 0.44);
      parts.push(`<rect x="${lx}" y="${ly}" width="${lW}" height="${lH}" rx="16" ry="16" fill="url(#legend-fill)" stroke="#191d24" stroke-opacity="0.16" stroke-width="1" filter="url(#legend-shadow)"/>`);
      parts.push(`<rect x="${lx + 1}" y="${ly + 1}" width="${lW - 2}" height="${lSheenH}" rx="15" ry="15" fill="url(#glass-sheen)"/>`);
      parts.push(`<rect x="${lx + 0.9}" y="${ly + 0.9}" width="${lW - 1.8}" height="${lH - 1.8}" rx="15.1" ry="15.1" fill="none" stroke="url(#glass-rim)" stroke-width="1"/>`);
      legendRoutes.forEach(([, route], idx) => {
        const ry = ly + lPadY + idx * rowH + 10;
        parts.push(`<line x1="${lx + lPadX}" y1="${ry}" x2="${lx + lPadX + 26}" y2="${ry}" stroke="${route.color}" stroke-width="3" stroke-linecap="round"/>`);
        parts.push(`<circle cx="${lx + lPadX + 26}" cy="${ry}" r="4.5" fill="${route.color}"/>`);
        parts.push(`<circle cx="${lx + lPadX + 24.7}" cy="${ry - 1.3}" r="1.4" fill="#ffffff" fill-opacity="0.55"/>`);
        parts.push(`<text x="${lx + lPadX + 38}" y="${ry + 4}" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, Noto Sans SC, Arial, sans-serif" font-size="12" fill="#1c1d1a">${escapeXml(route.label)}</text>`);
      });
    }

    parts.push('</svg>');
    return { svg: parts.join(''), width: totalW, height: totalH };
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSvg() {
    const result = buildExportSvg(lastShown);
    if (!result) return;
    triggerDownload(new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' }), 'hsi-3d-timeline.svg');
  }

  function exportPng() {
    const result = buildExportSvg(lastShown);
    if (!result) return;
    const scale = 3;
    const svgBlob = new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = result.width * scale;
      canvas.height = result.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob(pngBlob => {
        if (pngBlob) triggerDownload(pngBlob, 'hsi-3d-timeline.png');
      }, 'image/png');
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  function render() {
    const shown = papers.filter(matches);
    lastShown = shown;
    updateHeaderSummary(shown);
    $('result-label').textContent = `${shown.length} / ${papers.length} PAPERS`;
    $('visible-count').textContent = `${visible.size}/${papers.length}`;

    const hasItems = shown.length > 0;
    const isTable = viewMode === 'table';
    $('empty-state').hidden = hasItems;
    $('timeline-scroll').hidden = !hasItems || isTable;
    $('timeline-mobile').hidden = !hasItems || isTable;
    $('timeline-mobile').classList.toggle('is-table-mode', isTable);
    $('comparison-view').hidden = !hasItems || !isTable;
    $('export-actions').hidden = !hasItems || isTable;

    if (!hasItems) {
      currentOrderedList = [];
      updateDialogNav();
      return;
    }

    if (isTable) {
      currentOrderedList = renderTable(shown);
    } else {
      renderDesktop(shown);
      renderMobile(shown);
      currentOrderedList = shown;
    }
    if ($('paper-dialog').open) {
      updateDialogNav();
    }
  }

  $('reset-filters').addEventListener('click', () => {
    activeRoute = 'all';
    activeYear = 'all';
    search.value = '';
    $('year-filter').value = 'all';
    Object.keys(quickFilters).forEach(k => { quickFilters[k] = false; });
    document.querySelectorAll('#quick-filters .quick-chip').forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    });
    syncRouteChips();
    render();
  });

  $('export-png').addEventListener('click', exportPng);
  $('export-svg').addEventListener('click', exportSvg);

  $('timeline-scroll').addEventListener('wheel', event => {
    const el = $('timeline-scroll');
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    }
  }, { passive: false });

  $('dialog-prev').addEventListener('click', () => stepDialogPaper(-1));
  $('dialog-next').addEventListener('click', () => stepDialogPaper(1));

  $('dialog-note-add').addEventListener('click', () => {
    const paper = papers.find(p => p.id === currentPaperId);
    if (paper) renderDialogNote(paper, true);
  });
  $('dialog-note-edit').addEventListener('click', () => {
    const paper = papers.find(p => p.id === currentPaperId);
    if (paper) renderDialogNote(paper, true);
  });
  $('dialog-note-cancel').addEventListener('click', () => {
    const paper = papers.find(p => p.id === currentPaperId);
    if (paper) renderDialogNote(paper, false);
  });
  function commitDialogNote() {
    const paper = papers.find(p => p.id === currentPaperId);
    if (!paper) return;
    const text = $('dialog-note-input').value.trim();
    if (text) notesMap[paper.id] = text;
    else delete notesMap[paper.id];
    saveNotes();
    renderDialogNote(paper, false);
    render();
  }
  $('dialog-note-save').addEventListener('click', commitDialogNote);
  $('dialog-note-input').addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      commitDialogNote();
    }
  });
  $('dialog-note-clear').addEventListener('click', () => {
    const paper = papers.find(p => p.id === currentPaperId);
    if (!paper) return;
    delete notesMap[paper.id];
    saveNotes();
    renderDialogNote(paper, false);
    render();
  });

  $('dialog-close').addEventListener('click', () => $('paper-dialog').close());
  $('paper-dialog').addEventListener('click', event => {
    if (event.target === $('paper-dialog')) $('paper-dialog').close();
  });

  const lightbox = $('figure-lightbox');
  $('dialog-figure-trigger').addEventListener('click', () => {
    const src = $('dialog-figure-img').getAttribute('src');
    if (!src) return;
    $('lightbox-img').src = src;
    $('lightbox-img').alt = $('dialog-figure-img').alt;
    const capText = $('dialog-figure-caption').textContent;
    const lbCap = $('lightbox-caption');
    if (capText) {
      lbCap.textContent = capText;
      lbCap.hidden = false;
    } else {
      lbCap.textContent = '';
      lbCap.hidden = true;
    }
    if (!lightbox.open) lightbox.showModal();
  });
  $('lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });

  search.addEventListener('input', render);
  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName;
    if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      event.preventDefault();
      search.focus();
      return;
    }
    if ($('paper-dialog').open && !lightbox.open && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepDialogPaper(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepDialogPaper(1);
      }
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 120);
  });

  initHeaderMeta();
  buildFilters();
  buildManager();
  if (viewMode === 'table') {
    document.querySelectorAll('.view-switch .view-btn').forEach(btn => {
      const active = btn.dataset.view === 'table';
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }
  render();
  const initialPaperId = new URLSearchParams(window.location.search).get('paper');
  if (initialPaperId) {
    const targetPaper = papers.find(p => p.id === initialPaperId);
    if (targetPaper) openPaper(targetPaper);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(render);
  }
})();
