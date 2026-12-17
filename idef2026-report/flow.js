// Flows the appendix blocks into as many A4 pages as they need, then numbers every page.
(async function () {
  await document.fonts.ready;
  const src = document.getElementById('appx-blocks');
  const slimTpl = document.getElementById('slim-tpl');
  let pg = document.querySelector('.page.flow-first');
  if (src && slimTpl && pg) {
    let body = pg.querySelector('.body');
    const fits = () => {
      const limit = pg.querySelector('.foot').getBoundingClientRect().top - 6;
      const last = body.lastElementChild;
      return !last || last.getBoundingClientRect().bottom <= limit;
    };
    const newPage = () => {
      const n = slimTpl.content.firstElementChild.cloneNode(true);
      pg.after(n); pg = n; body = n.querySelector('.body');
    };
    const heads = {};
    for (const b of [...src.content.children]) {
      const el = b.cloneNode(true);
      if (el.classList.contains('sess-h')) heads[el.dataset.s] = el;
      body.appendChild(el);
      if (fits()) continue;
      body.removeChild(el);
      const carry = [];
      const prev = body.lastElementChild;
      if (prev && (prev.classList.contains('sess-h') || prev.classList.contains('keep'))) { body.removeChild(prev); carry.push(prev); }
      newPage();
      if (!carry.length && el.classList.contains('sp')) {
        const h = heads[el.dataset.s].cloneNode(true); h.classList.add('cont'); body.appendChild(h);
      }
      carry.forEach(c => body.appendChild(c));
      body.appendChild(el);
    }
  }
  const pages = document.querySelectorAll('.page');
  const t = String(pages.length).padStart(2, '0');
  pages.forEach((p, i) => { const c = p.querySelector('.counter'); if (c) c.textContent = String(i + 1).padStart(2, '0') + ' / ' + t; });
  document.body.dataset.ready = '1';
})();
