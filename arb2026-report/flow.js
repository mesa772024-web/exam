// Flows each section's blocks into as many A4 pages as they need (continuation pages get the
// slim header), keeps headings with the block after them, then writes the page numbers.
(async function () {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const slimTpl = document.getElementById('slim-tpl');
  for (const first of document.querySelectorAll('.page.flow-first')) {
    const src = document.getElementById('blocks-' + first.dataset.flow);
    if (!src) continue;
    let pg = first, body = pg.querySelector('.body');
    const fits = () => {
      const limit = pg.querySelector('.foot').getBoundingClientRect().top - 8;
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
      while (body.lastElementChild && body.lastElementChild.classList.contains('keep')) {
        carry.unshift(body.lastElementChild); body.removeChild(body.lastElementChild);
      }
      newPage();
      carry.forEach(c => body.appendChild(c));
      body.appendChild(el);
    }
    // a section that ends high on its last page gets a photo panel in the space left
    if (first.dataset.end && body.lastElementChild) {
      const pr = pg.getBoundingClientRect(), mm = pr.width / 210;
      const top = body.lastElementChild.getBoundingClientRect().bottom - pr.top + 7 * mm;
      const bottom = pg.querySelector('.foot').getBoundingClientRect().top - pr.top - 6 * mm;
      if (bottom - top > 48 * mm) {
        const d = document.createElement('div');
        d.className = 'endph';
        d.style.top = top + 'px'; d.style.height = (bottom - top) + 'px';
        d.innerHTML = '<img src="assets/ph/' + first.dataset.end + '.jpg" alt=""><i></i>';
        pg.appendChild(d);
        await new Promise(r => { const i = d.querySelector('img'); if (i.complete) r(); else i.onload = i.onerror = r; });
      }
    }
  }
  document.querySelectorAll('.page').forEach((p, i) => {
    const c = p.querySelector('.pnum'); if (c) c.textContent = String(i + 1);
  });
  document.body.dataset.ready = '1';
})();
