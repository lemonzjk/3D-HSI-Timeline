(() => {
  const categories = {
    representation: { label: '场景表示', color: '#5899ce', bg: '#e2edf5' },
    spectral: { label: '高光谱新视角合成', color: '#72a66f', bg: '#e7efe3' },
    dataset: { label: '数据集与多模态', color: '#5899ce', bg: '#e2edf5' },
    materials: { label: '材料理解与解混', color: '#d7a62d', bg: '#f7efda' }
  };
  const papers = [...window.PAPERS].sort((a, b) => a.year - b.year || a.shortTitle.localeCompare(b.shortTitle));
  const visible = new Set(JSON.parse(localStorage.getItem('timeline-visible') || 'null') || papers.map(p => p.id));
  let activeCategory = 'all';
  let activeYear = 'all';
  const $ = (id) => document.getElementById(id);
  const search = $('search');
  const timeline = $('timeline');

  function saveVisibility() { localStorage.setItem('timeline-visible', JSON.stringify([...visible])); }
  function buildFilters() {
    const wrap = $('category-filters');
    const all = document.createElement('button');
    all.className = 'filter-chip active'; all.dataset.category = 'all'; all.textContent = '全部'; wrap.append(all);
    [...new Set(papers.map(p => p.category))].forEach(key => {
      const btn = document.createElement('button'); btn.className = 'filter-chip'; btn.dataset.category = key;
      btn.innerHTML = `<i class="dot" style="background:${categories[key].color}"></i>${categories[key].label}`; wrap.append(btn);
    });
    wrap.addEventListener('click', e => {
      const btn = e.target.closest('.filter-chip'); if (!btn) return;
      activeCategory = btn.dataset.category;
      wrap.querySelectorAll('.filter-chip').forEach(item => item.classList.toggle('active', item === btn));
      render();
    });
    [...new Set(papers.map(p => p.year))].sort((a,b) => a-b).forEach(year => $('year-filter').add(new Option(year, year)));
    $('year-filter').addEventListener('change', e => { activeYear = e.target.value; render(); });
  }
  function buildManager() {
    const wrap = $('paper-checkboxes');
    papers.forEach(p => {
      const label = document.createElement('label'); label.className = 'paper-check';
      label.innerHTML = `<input type="checkbox" value="${p.id}" ${visible.has(p.id) ? 'checked' : ''}><span>${p.year} · ${p.shortTitle}</span>`;
      wrap.append(label);
    });
    wrap.addEventListener('change', e => {
      if (e.target.type !== 'checkbox') return;
      e.target.checked ? visible.add(e.target.value) : visible.delete(e.target.value);
      saveVisibility(); render();
    });
    $('show-all').addEventListener('click', () => {
      papers.forEach(p => visible.add(p.id)); wrap.querySelectorAll('input').forEach(input => input.checked = true); saveVisibility(); render();
    });
    $('manage-toggle').addEventListener('click', () => {
      const panel = $('paper-manager'); const opening = panel.hidden;
      panel.hidden = !opening; $('manage-toggle').setAttribute('aria-expanded', String(opening));
    });
  }
  function openPaper(p) {
    const category = categories[p.category];
    $('dialog-category').textContent = category.label;
    $('dialog-category').style.background = category.bg; $('dialog-category').style.color = category.color;
    $('dialog-meta').textContent = `${p.year}  /  ${p.venue}`;
    $('dialog-title').textContent = p.title; $('dialog-authors').textContent = p.authors;
    $('dialog-problem').textContent = p.problem;
    const list = $('dialog-contributions'); list.replaceChildren(...p.contributions.map(item => { const li = document.createElement('li'); li.textContent = item; return li; }));
    $('dialog-pdf').href = `paper/${encodeURIComponent(p.file)}`;
    $('paper-dialog').showModal();
  }
  function render() {
    const query = search.value.trim().toLocaleLowerCase();
    const shown = papers.filter(p => visible.has(p.id) && (activeCategory === 'all' || p.category === activeCategory) && (activeYear === 'all' || String(p.year) === activeYear) && (!query || `${p.title} ${p.shortTitle} ${p.venue} ${p.problem} ${p.contributions.join(' ')}`.toLocaleLowerCase().includes(query)));
    timeline.replaceChildren(); $('empty-state').hidden = shown.length > 0;
    timeline.hidden = shown.length === 0;
    $('result-label').textContent = `${shown.length} / ${papers.length} PAPERS`;
    $('visible-count').textContent = `${visible.size}/${papers.length}`;
    shown.forEach((p, i) => {
      const c = categories[p.category]; const item = document.createElement('article');
      item.className = `timeline-item ${i % 2 ? 'bottom' : 'top'}`; item.style.setProperty('--cat', c.color); item.style.setProperty('--cat-bg', c.bg);
      item.innerHTML = `<span class="axis-dot" aria-hidden="true"></span><button class="timeline-card" type="button" aria-label="查看 ${p.title}"><span class="timeline-year">${p.venue}</span><span class="timeline-name">${p.shortTitle}</span><span class="timeline-venue">${p.year} · ${c.label}</span></button>`;
      item.querySelector('button').addEventListener('click', () => openPaper(p)); timeline.append(item);
    });
    $('legend').replaceChildren(...Object.entries(categories).map(([key, c]) => {
      const el = document.createElement('span'); el.className = 'legend-item'; el.innerHTML = `<i style="--cat:${c.color}"></i>${c.label}`; return el;
    }));
  }
  $('dialog-close').addEventListener('click', () => $('paper-dialog').close());
  $('paper-dialog').addEventListener('click', e => { if (e.target === $('paper-dialog')) $('paper-dialog').close(); });
  search.addEventListener('input', render);
  buildFilters(); buildManager(); render();
})();
