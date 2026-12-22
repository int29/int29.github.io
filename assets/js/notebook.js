(() => {
  const book = document.querySelector('.nb');
  const toolbar = book.querySelector('.nb-toolbar');
  const cells = [...book.querySelectorAll('.nb-cell')];
  const outputs = book.querySelectorAll('.nb-output').length;
  toolbar.hidden = false;
  toolbar.querySelector('span').textContent = `코드 ${cells.length}개 · 출력 ${outputs}개`;
  for (const button of toolbar.querySelectorAll('button')) {
    button.onclick = () => {
      const mode = button.dataset.view;
      book.dataset.mode = mode;
      for (const other of toolbar.querySelectorAll('button')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
      toolbar.querySelector('span').textContent = mode === 'all'
        ? `코드 ${cells.length}개 · 출력 ${outputs}개` : outputs ? `출력 ${outputs}개` : '저장된 출력이 없습니다';
      window.dispatchEvent(new Event('resize'));
    };
  }
  for (const cell of cells) {
    const button = cell.querySelector('.nb-copy');
    button.hidden = false;
    let timer;
    button.onclick = async () => {
      const source = cell.querySelector('code').textContent;
      try {
        await navigator.clipboard.writeText(source);
        button.textContent = '복사됨';
        clearTimeout(timer);
        timer = setTimeout(() => button.textContent = '복사', 1500);
      } catch {
        window.prompt('코드를 복사하세요', source);
      }
    };
  }

  for (const frame of book.querySelectorAll('.nb-frame')) {
    const table = frame.querySelector('table');
    const rows = [...table.tBodies[0].rows];
    const size = 5;
    let page = 0, column = -1, order = 1, expanded = false;
    const controls = document.createElement('div');
    controls.innerHTML = '<span aria-live="polite"></span><button>이전</button><button>다음</button><button>전체 보기</button>';
    const [prev, next, more] = controls.querySelectorAll('button');
    const label = controls.querySelector('span');
    const heads = [...table.tHead.rows[0].cells];
    const collator = new Intl.Collator('ko', {numeric:true});
    function render() {
      const start = expanded ? 0 : page * size;
      const end = expanded ? rows.length : Math.min(rows.length, start + size);
      rows.forEach((row, i) => row.hidden = i < start || i >= end);
      label.textContent = `${start+1}–${end} / ${rows.length}행`;
      prev.disabled = start === 0;
      next.disabled = end === rows.length;
      more.textContent = expanded ? '접기' : '전체 보기';
    }
    heads.forEach((head, i) => {
      const button = document.createElement('button');
      button.textContent = head.textContent || '행 번호';
      head.replaceChildren(button);
      button.onclick = () => {
        order = column === i ? -order : 1;
        column = i;
        page = 0;
        const value = row => row.cells[i]?.textContent.trim() || '';
        rows.sort((a,b) => {
          const x = value(a), y = value(b);
          return order * (x && y && Number.isFinite(+x) && Number.isFinite(+y)
            ? Number(x)-Number(y) : collator.compare(x,y));
        });
        for (const row of rows) table.tBodies[0].append(row);
        heads.forEach(h => h.removeAttribute('aria-sort'));
        head.setAttribute('aria-sort', order === 1 ? 'ascending' : 'descending');
        render();
      };
    });
    if (rows.length > size) {
      frame.append(controls);
      prev.onclick = () => { page--; render(); };
      next.onclick = () => { page++; render(); };
      more.onclick = () => { expanded = !expanded; render(); };
      render();
    }
  }

  const dialog = book.querySelector('dialog');
  dialog.querySelector('button').onclick = () => dialog.close();
  for (const link of book.querySelectorAll('figure a')) {
    link.onclick = event => {
      event.preventDefault();
      const img = dialog.querySelector('img');
      img.src = link.href;
      img.alt = link.firstElementChild.alt;
      dialog.showModal();
    };
  }

  // Load the chart library only for saved figures that need its renderer.
  let plotLibrary;
  function renderFullPlot(target, plot) {
    if (!plotLibrary) {
      plotLibrary = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.plot.ly/plotly-3.0.1.min.js';
        script.onload = () => resolve(window.Plotly);
        script.onerror = reject;
        document.head.append(script);
      });
    }
    const fallback = target.textContent;
    plotLibrary.then(lib => {
      target.replaceChildren();
      return lib.newPlot(target, plot.data, {...plot.layout, width:undefined, autosize:true},
        {responsive:true, displaylogo:false});
    }).catch(() => { target.textContent = fallback || '원본 노트북에서 그래프를 확인하세요.'; });
  }

  // Keep simple Plotly bars readable and interactive even without a CDN.
  for (const target of book.querySelectorAll('.nb-plot')) {
    const plot = JSON.parse(target.dataset.plot);
    const trace = plot.data?.[0];
    if (plot.data?.length !== 1 || trace?.type !== 'bar' ||
        !Array.isArray(trace.x) || !Array.isArray(trace.y) || trace.orientation === 'h' ||
        !trace.y.every(n => Number.isFinite(n) && n >= 0)) {
      renderFullPlot(target, plot);
      continue;
    }
    const limit = Math.max(1, plot.layout?.yaxis?.range?.[1] || 0, ...trace.y);
    target.replaceChildren();
    const status = document.createElement('output');
    const bars = document.createElement('div');
    const summary = '막대를 선택해 값을 확인하세요';
    status.textContent = summary;
    trace.y.forEach((n,i) => {
      const button = document.createElement('button');
      button.textContent = String(trace.x[i]);
      const fill = document.createElement('i');
      fill.style.height = (100*n/limit)+'%';
      const track = document.createElement('span');
      track.append(fill);
      button.prepend(track);
      button.setAttribute('aria-pressed','false');
      button.setAttribute('aria-label', trace.x[i] + ' ' + n);
      button.onclick = () => {
        for (const b of bars.children) b.setAttribute('aria-pressed', String(b===button));
        status.textContent = trace.x[i] + ' · ' + n;
      };
      bars.append(button);
    });
    target.append(status,bars);
  }
})();
