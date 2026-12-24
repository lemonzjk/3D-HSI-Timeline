(() => {
  const routes = {
    foundation: { label: '表示与渲染基础', short: '表示基础', color: '#5795cb', tint: '#e1edf7' },
    spectral: { label: '高光谱三维重建', short: '光谱重建', color: '#70a565', tint: '#e6f0e1' },
    data: { label: '多模态数据与重建', short: '多模态数据', color: '#9072ad', tint: '#eee8f3' },
    materials: { label: '材料分解与理解', short: '材料理解', color: '#e6aa18', tint: '#fbf1d3' }
  };
  const papers = [...window.PAPERS].sort((a, b) => a.year - b.year || a.shortTitle.localeCompare(b.shortTitle));
  const years = [...new Set(papers.map(p => p.year))].sort((a, b) => a - b);
  const knownIds = new Set(papers.map(p => p.id));
  const storedRaw = localStorage.getItem('timeline-visible');
  let stored = [];
  try { stored = JSON.parse(storedRaw || '[]'); } catch { stored = []; }
  if (!Array.isArray(stored)) stored = [];
  const visible = new Set(stored.filter(id => knownIds.has(id)));
  if (storedRaw === null) papers.forEach(paper => visible.add(paper.id));
  let previousIds = [];
  try { previousIds = JSON.parse(localStorage.getItem('timeline-known') || '[]'); } catch { previousIds = []; }
  if (!Array.isArray(previousIds)) previousIds = [];
  if (previousIds.length) papers.forEach(paper => { if (!previousIds.includes(paper.id)) visible.add(paper.id); });
  else if (storedRaw !== null && !stored.includes('3dgs')) visible.add('3dgs');
  localStorage.setItem('timeline-known', JSON.stringify(papers.map(paper => paper.id)));
  let activeRoute = 'all';
  let activeYear = 'all';
  const $ = id => document.getElementById(id);
  const search = $('search');

  function routeOf(paper) { return routes[paper.category]; }
  function save() { localStorage.setItem('timeline-visible', JSON.stringify([...visible])); }
  function buildFilters() {
    const wrapper = $('category-filters');
    [['all', '全部路线', '#777a72'], ...Object.entries(routes).map(([id, route]) => [id, route.label, route.color])].forEach(([id, label, color], index) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = `filter-chip${index === 0 ? ' active' : ''}`; button.dataset.route = id;
      button.innerHTML = `<i style="--dot:${color}"></i>${label}`; wrapper.append(button);
    });
    wrapper.addEventListener('click', event => {
      const button = event.target.closest('.filter-chip'); if (!button) return;
      activeRoute = button.dataset.route;
      wrapper.querySelectorAll('.filter-chip').forEach(item => item.classList.toggle('active', item === button));
      render();
    });
    years.forEach(year => $('year-filter').add(new Option(year, year)));
    $('year-filter').addEventListener('change', event => { activeYear = event.target.value; render(); });
  }
  function buildManager() {
    const wrapper = $('paper-checkboxes');
    papers.forEach(paper => {
      const route = routeOf(paper); const label = document.createElement('label'); label.className = 'paper-check';
      label.innerHTML = `<input type="checkbox" value="${paper.id}" ${visible.has(paper.id) ? 'checked' : ''}><i style="--route:${route.color}"></i><span>${paper.year} · ${paper.shortTitle}</span>`;
      wrapper.append(label);
    });
    wrapper.addEventListener('change', event => {
      if (event.target.type !== 'checkbox') return;
      event.target.checked ? visible.add(event.target.value) : visible.delete(event.target.value); save(); render();
    });
    $('show-all').addEventListener('click', () => { papers.forEach(paper => visible.add(paper.id)); wrapper.querySelectorAll('input').forEach(input => { input.checked = true; }); save(); render(); });
    $('manage-toggle').addEventListener('click', () => { const panel = $('paper-manager'); const open = panel.hidden; panel.hidden = !open; $('manage-toggle').setAttribute('aria-expanded', String(open)); });
  }
  function matches(paper) {
    const query = search.value.trim().toLocaleLowerCase();
    return visible.has(paper.id) && (activeRoute === 'all' || paper.category === activeRoute) && (activeYear === 'all' || String(paper.year) === activeYear) && (!query || `${paper.title} ${paper.shortTitle} ${paper.venue} ${paper.problem} ${paper.contributions.join(' ')}`.toLocaleLowerCase().includes(query));
  }
  function openPaper(paper) {
    const route = routeOf(paper);
    $('dialog-category').textContent = route.label; $('dialog-category').style.setProperty('--route', route.color); $('dialog-category').style.setProperty('--route-tint', route.tint);
    $('dialog-meta').textContent = `${paper.year}  /  ${paper.venue}`; $('dialog-title').textContent = paper.title; $('dialog-authors').textContent = paper.authors; $('dialog-problem').textContent = paper.problem;
    $('dialog-contributions').replaceChildren(...paper.contributions.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    $('dialog-pdf').href = `paper/${encodeURIComponent(paper.file)}`; $('paper-dialog').showModal();
  }
  function nodeFor(paper, index, total) {
    const route = routeOf(paper); const item = document.createElement('article');
    item.className = `timeline-item ${index % 2 ? 'below' : 'above'}`; item.style.setProperty('--route', route.color); item.style.setProperty('--route-tint', route.tint);
    const card = document.createElement('button'); card.type = 'button'; card.className = 'timeline-card'; card.setAttribute('aria-label', `查看 ${paper.title}`);
    card.innerHTML = `<span class="paper-venue">${paper.venue}</span><span class="paper-name">${paper.shortTitle}</span><span class="paper-route">${route.short}</span>`;
    card.addEventListener('click', () => openPaper(paper)); item.append(card); return item;
  }
  function render() {
    const shown = papers.filter(matches); const timeline = $('timeline'); timeline.replaceChildren(); timeline.hidden = shown.length === 0; $('empty-state').hidden = shown.length > 0;
    $('result-label').textContent = `${shown.length} / ${papers.length} PAPERS`; $('visible-count').textContent = `${visible.size}/${papers.length}`;
    years.forEach((year, index) => { const marker = document.createElement('span'); marker.className = 'year-marker'; marker.textContent = year; marker.style.setProperty('--year-index', index); timeline.append(marker); });
    shown.forEach((paper, index) => { const item = nodeFor(paper, index, shown.length); item.style.setProperty('--year-index', years.indexOf(paper.year)); item.style.setProperty('--x-offset', '15px'); timeline.append(item); });
    // Multiple papers in one year share a column and are offset slightly so the timeline stays readable.
    const perYear = new Map(); shown.forEach(paper => perYear.set(paper.year, (perYear.get(paper.year) || 0) + 1));
    const used = new Map();
    shown.forEach((paper, index) => {
      const items = [...timeline.querySelectorAll('.timeline-item')]; const item = items[index]; const count = perYear.get(paper.year); const offset = used.get(paper.year) || 0; used.set(paper.year, offset + 1);
      item.style.setProperty('--same-year', count); item.style.setProperty('--x-offset', `${15 + (offset - (count - 1) / 2) * 92}px`);
    });
    $('legend').replaceChildren(...Object.values(routes).map(route => { const item = document.createElement('span'); item.className = 'legend-item'; item.innerHTML = `<i style="--route:${route.color}"></i>${route.label}`; return item; }));
  }
  $('reset-filters').addEventListener('click', () => { activeRoute = 'all'; activeYear = 'all'; search.value = ''; $('year-filter').value = 'all'; $('category-filters').querySelectorAll('.filter-chip').forEach((button, index) => button.classList.toggle('active', index === 0)); render(); });
  $('dialog-close').addEventListener('click', () => $('paper-dialog').close()); $('paper-dialog').addEventListener('click', event => { if (event.target === $('paper-dialog')) $('paper-dialog').close(); });
  search.addEventListener('input', render); document.addEventListener('keydown', event => { if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); search.focus(); } });
  buildFilters(); buildManager(); render();
})();
