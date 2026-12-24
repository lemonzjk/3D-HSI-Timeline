(() => {
  const routes = [
    { id: 'foundation', number: '01', title: '表示与渲染基础', subtitle: '从隐式辐射场到显式高斯表示', color: '#5477a6', tint: '#e9eef5', note: '3D 场景表示' },
    { id: 'spectral', number: '02', title: '高光谱三维重建', subtitle: '从光谱场建模到压缩测量重建', color: '#648b68', tint: '#edf2eb', note: '光谱表示与成像' },
    { id: 'data', number: '03', title: '多模态数据与重建', subtitle: '连接 RGB、光谱与异构传感器', color: '#b27a4d', tint: '#f4eee8', note: '数据与跨模态' },
    { id: 'materials', number: '04', title: '材料分解与理解', subtitle: '由光谱混合走向三维材料识别', color: '#8d70a3', tint: '#f0edf3', note: '端元与丰度' }
  ];
  const papers = [...window.PAPERS].sort((a, b) => a.year - b.year || a.shortTitle.localeCompare(b.shortTitle));
  const firstYear = Math.min(...papers.map(p => p.year));
  const lastYear = Math.max(...papers.map(p => p.year));
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index);
  const knownIds = new Set(papers.map(p => p.id));
  const storedRaw = localStorage.getItem('timeline-visible');
  let stored = [];
  try { const parsed = JSON.parse(storedRaw || '[]'); stored = Array.isArray(parsed) ? parsed : []; } catch { stored = []; }
  const visible = new Set(stored.filter(id => knownIds.has(id)));
  if (storedRaw === null) papers.forEach(p => visible.add(p.id));
  let previousIds = [];
  try { previousIds = JSON.parse(localStorage.getItem('timeline-known') || '[]'); } catch { previousIds = []; }
  if (previousIds.length) {
    papers.forEach(paper => { if (!previousIds.includes(paper.id)) visible.add(paper.id); });
  } else if (storedRaw !== null && !stored.includes('3dgs')) {
    // Migration from the first version, which stored visibility but not the known paper IDs.
    visible.add('3dgs');
  }
  localStorage.setItem('timeline-known', JSON.stringify(papers.map(paper => paper.id)));
  let activeRoute = 'all';
  let activeYear = 'all';
  const $ = id => document.getElementById(id);
  const search = $('search');
  const board = $('timeline');

  function routeById(id) { return routes.find(route => route.id === id); }
  function persist() { localStorage.setItem('timeline-visible', JSON.stringify([...visible])); }
  function createFilters() {
    const filters = $('category-filters');
    const entries = [{ id: 'all', label: '全部路线', color: '#64675f' }, ...routes.map(route => ({ id: route.id, label: route.title, color: route.color }))];
    entries.forEach((entry, i) => {
      const button = document.createElement('button');
      button.className = `filter-chip${i === 0 ? ' active' : ''}`;
      button.dataset.route = entry.id;
      button.innerHTML = `<span class="chip-dot" style="--chip:${entry.color}"></span>${entry.label}`;
      filters.append(button);
    });
    filters.addEventListener('click', event => {
      const button = event.target.closest('.filter-chip');
      if (!button) return;
      activeRoute = button.dataset.route;
      filters.querySelectorAll('.filter-chip').forEach(el => el.classList.toggle('active', el === button));
      render();
    });
    years.forEach(year => $('year-filter').add(new Option(year, year)));
    $('year-filter').addEventListener('change', event => { activeYear = event.target.value; render(); });
  }
  function createManager() {
    const list = $('paper-checkboxes');
    papers.forEach(paper => {
      const route = routeById(paper.category);
      const label = document.createElement('label'); label.className = 'paper-check';
      label.innerHTML = `<input type="checkbox" value="${paper.id}" ${visible.has(paper.id) ? 'checked' : ''}><i style="--route:${route.color}"></i><span><b>${paper.shortTitle}</b><small>${paper.year} · ${route.title}</small></span>`;
      list.append(label);
    });
    list.addEventListener('change', event => {
      if (event.target.type !== 'checkbox') return;
      event.target.checked ? visible.add(event.target.value) : visible.delete(event.target.value);
      persist(); render();
    });
    $('show-all').addEventListener('click', () => {
      papers.forEach(paper => visible.add(paper.id));
      list.querySelectorAll('input').forEach(input => { input.checked = true; });
      persist(); render();
    });
    $('manage-toggle').addEventListener('click', () => {
      const panel = $('paper-manager'); const open = panel.hidden;
      panel.hidden = !open; $('manage-toggle').setAttribute('aria-expanded', String(open));
    });
  }
  function matches(paper) {
    const query = search.value.trim().toLocaleLowerCase();
    return visible.has(paper.id) && (activeRoute === 'all' || paper.category === activeRoute) && (activeYear === 'all' || String(paper.year) === activeYear) && (!query || `${paper.title} ${paper.shortTitle} ${paper.venue} ${paper.authors} ${paper.problem} ${paper.contributions.join(' ')}`.toLocaleLowerCase().includes(query));
  }
  function openPaper(paper) {
    const route = routeById(paper.category);
    $('dialog-category').textContent = route.title;
    $('dialog-category').style.setProperty('--route', route.color);
    $('dialog-meta').textContent = `${paper.year}  /  ${paper.venue}`;
    $('dialog-title').textContent = paper.title;
    $('dialog-authors').textContent = paper.authors;
    $('dialog-problem').textContent = paper.problem;
    $('dialog-contributions').replaceChildren(...paper.contributions.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
    $('dialog-pdf').href = `paper/${encodeURIComponent(paper.file)}`;
    $('paper-dialog').showModal();
  }
  function makeCard(paper, route) {
    const button = document.createElement('button'); button.className = 'paper-card';
    button.type = 'button'; button.style.setProperty('--route', route.color); button.style.setProperty('--route-tint', route.tint);
    button.setAttribute('aria-label', `查看 ${paper.title}`);
    button.innerHTML = `<span class="paper-card-type">${paper.venue}</span><span class="paper-card-title">${paper.shortTitle}</span><span class="paper-card-arrow" aria-hidden="true">↗</span>`;
    button.addEventListener('click', () => openPaper(paper));
    return button;
  }
  function render() {
    board.replaceChildren();
    const found = papers.filter(matches);
    $('empty-state').hidden = found.length > 0;
    board.hidden = found.length === 0;
    $('result-label').textContent = `显示 ${found.length} / ${papers.length} 篇论文 · ${new Set(found.map(p => p.category)).size} 条研究路线`;
    $('visible-count').textContent = `${visible.size} / ${papers.length}`;

    const ruler = document.createElement('div'); ruler.className = 'year-ruler';
    const label = document.createElement('div'); label.className = 'ruler-label'; label.innerHTML = '<span>主题路线</span><small>研究方向</small>'; ruler.append(label);
    years.forEach(year => { const cell = document.createElement('div'); cell.className = 'ruler-year'; cell.textContent = year; ruler.append(cell); });
    board.append(ruler);

    routes.forEach(route => {
      const routePapers = found.filter(paper => paper.category === route.id);
      if (!routePapers.length) return;
      const row = document.createElement('section'); row.className = 'route-row';
      row.style.setProperty('--route', route.color); row.style.setProperty('--route-tint', route.tint);
      const heading = document.createElement('div'); heading.className = 'route-heading';
      heading.innerHTML = `<div class="route-heading-top"><span class="route-number">${route.number}</span><span class="route-note">${route.note}</span></div><h3>${route.title}</h3><p>${route.subtitle}</p><span class="route-count">${routePapers.length} PAPERS</span>`;
      row.append(heading);
      years.forEach(year => {
        const cell = document.createElement('div'); cell.className = `route-cell${year === years[0] ? ' first-cell' : ''}`;
        routePapers.filter(paper => paper.year === year).forEach(paper => cell.append(makeCard(paper, route)));
        row.append(cell);
      });
      board.append(row);
    });
  }
  $('reset-filters').addEventListener('click', () => {
    activeRoute = 'all'; activeYear = 'all'; search.value = ''; $('year-filter').value = 'all';
    $('category-filters').querySelectorAll('.filter-chip').forEach((button, index) => button.classList.toggle('active', index === 0));
    render();
  });
  $('dialog-close').addEventListener('click', () => $('paper-dialog').close());
  $('paper-dialog').addEventListener('click', event => { if (event.target === $('paper-dialog')) $('paper-dialog').close(); });
  search.addEventListener('input', render);
  document.addEventListener('keydown', event => { if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); search.focus(); } });
  createFilters(); createManager(); render();
})();
