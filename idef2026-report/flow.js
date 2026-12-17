// Flows each section's blocks (recommendations, appendix) into as many A4 pages
// as they need, then writes the page number in every footer.
(async function () {
  await document.fonts.ready;
  const slimTpl = document.getElementById('slim-tpl');
  for (const first of document.querySelectorAll('.page.flow-first')) {
    const src = document.getElementById('blocks-' + first.dataset.flow);
    if (!src || !slimTpl) continue;
    let pg = first, body = pg.querySelector('.body');
    const fits = () => {
      const limit = pg.querySelector('.foot').getBoundingClientRect().top - 6;
      const last = body.lastElementChild;
      return !last || last.getBoundingClientRect().bottom <= limit;
    };
    const newPage = () => {
      const n = slimTpl.content.firstElementChild.cloneNode(true);
      pg.after(n); pg = n; body = n.querySelector('.body');
    };
    for (const b of [...src.content.children]) {
      const el = b.cloneNode(true);
      body.appendChild(el);
      if (fits()) continue;
      body.removeChild(el);
      const carry = [];
      const prev = body.lastElementChild;
      if (prev && (prev.classList.contains('sess-h') || prev.classList.contains('keep'))) { body.removeChild(prev); carry.push(prev); }
      newPage();
      carry.forEach(c => body.appendChild(c));
      body.appendChild(el);
    }
  }
  document.querySelectorAll('.page').forEach((p, i) => {
    const c = p.querySelector('.pnum'); if (c) c.textContent = String(i + 1);
  });
  document.body.dataset.ready = '1';
})();
