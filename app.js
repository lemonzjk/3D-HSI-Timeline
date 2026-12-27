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
    if (!visible.has(paper.id)) return false;
    if (activeRoute !== 'all' && paper.category !== activeRoute) return false;
    if (activeYear !== 'all' && String(paper.year) !== activeYear) return false;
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

  function openPaper(paper) {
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
    const pdfLink = $('dialog-pdf');
    if (paper.file) {
      pdfLink.href = `paper/${encodeURIComponent(paper.file)}`;
      pdfLink.hidden = false;
    } else {
      pdfLink.removeAttribute('href');
      pdfLink.hidden = true;
    }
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

  function render() {
    const shown = papers.filter(matches);
    updateHeaderSummary(shown);
    $('result-label').textContent = `${shown.length} / ${papers.length} PAPERS`;
    $('visible-count').textContent = `${visible.size}/${papers.length}`;
    $('empty-state').hidden = shown.length > 0;
    $('timeline-scroll').hidden = shown.length === 0;
    $('timeline-mobile').hidden = shown.length === 0;

    renderDesktop(shown);
    renderMobile(shown);
  }

  $('reset-filters').addEventListener('click', () => {
    activeRoute = 'all';
    activeYear = 'all';
    search.value = '';
    $('year-filter').value = 'all';
    syncRouteChips();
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
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      search.focus();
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
