(() => {
  'use strict';

  const data = document.getElementById('albums');
  if (!data) return;
  const albums = JSON.parse(data.textContent);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const icon = path => `<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const dialog = document.createElement('dialog');
  dialog.className = 'tb-lightbox';
  dialog.setAttribute('aria-labelledby', 'tb-title');
  dialog.innerHTML = `
    <h2 class="tb-title" id="tb-title"></h2>
    <button class="tb-close" type="button" aria-label="Закрити галерею" autofocus>${icon('M6 6l12 12M6 18 18 6')}</button>
    <div class="tb-stage"><img class="tb-photo" draggable="false" alt=""></div>
    <button class="tb-prev" type="button" aria-label="Попереднє фото">${icon('M15 5 8 12l7 7')}</button>
    <span class="tb-position" role="status" aria-atomic="true"></span>
    <button class="tb-next" type="button" aria-label="Наступне фото">${icon('m9 5 7 7-7 7')}</button>
    <div class="tb-strip" role="group" aria-label="Вибрати фото"></div>`;
  document.body.append(dialog);
  const find = name => dialog.querySelector('.tb-' + name);
  const photo = find('photo'), stage = find('stage'), strip = find('strip');
  let album, opener, index, start;

  function centerThumb(animate) {
    const selected = strip.children[index];
    if (!selected) return;
    strip.scrollTo({
      left: selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2,
      behavior: animate && !reduced.matches ? 'smooth' : 'instant'
    });
  }

  function select(n, opening = false) {
    const count = album.images.length;
    const target = (n + count) % count;
    if (!opening && target === index) return;
    const direction = Math.sign(n - index);
    index = target;
    photo.getAnimations().forEach(animation => animation.cancel());
    photo.alt = `${album.title}, фото ${index + 1} з ${count}`;
    photo.onload = () => {
      if (!opening && !reduced.matches && dialog.open) {
        photo.animate([
          { opacity: .45, transform: `translateX(${direction * 24}px)` },
          { opacity: 1, transform: 'none' }
        ], { duration: 330, easing: 'cubic-bezier(.2,.75,.2,1)' });
      }
    };
    photo.src = album.images[index];
    find('position').textContent = `${index + 1} / ${count}`;
    for (const [i, button] of Array.from(strip.children).entries()) {
      button.setAttribute('aria-current', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    }
    if (strip.contains(document.activeElement)) strip.children[index].focus({ preventScroll: true });
    centerThumb(!opening);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-album]');
    if (!button || event.defaultPrevented || dialog.open) return;
    const item = albums[button.dataset.album];
    if (!item?.images?.length) return;
    event.preventDefault();
    opener = button;
    album = item;
    find('title').textContent = item.title;
    const single = item.images.length === 1;
    dialog.classList.toggle('tb-single', single);
    find('prev').hidden = find('next').hidden = find('position').hidden = strip.hidden = single;
    strip.replaceChildren();
    if (!single) item.images.forEach((src, i) => {
      const thumb = document.createElement('button');
      thumb.type = 'button';
      thumb.className = 'tb-thumb';
      thumb.setAttribute('aria-label', `Переглянути фото ${i + 1}`);
      const img = new Image();
      img.alt = '';
      img.loading = 'lazy';
      img.src = src;
      thumb.append(img);
      thumb.onclick = () => select(i);
      strip.append(thumb);
    });
    document.documentElement.classList.add('tb-viewing');
    dialog.showModal();
    const first = Number(button.dataset.photo);
    select(item.images[first] ? first : 0, true);
  });

  find('prev').onclick = () => select(index - 1);
  find('next').onclick = () => select(index + 1);
  find('close').onclick = () => dialog.close();
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || album.images.length < 2) return;
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: album.images.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    select(keys[event.key]);
  });

  function release() {
    start = null;
    stage.classList.remove('tb-dragging');
    photo.style.removeProperty('translate');
  }
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || album.images.length < 2) return;
    start = event;
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== start?.pointerId || reduced.matches) return;
    const dx = event.clientX - start.clientX;
    if (Math.abs(dx) <= Math.abs(event.clientY - start.clientY)) return;
    stage.classList.add('tb-dragging');
    photo.style.translate = Math.max(-44, Math.min(44, dx * .28)) + 'px';
  });
  stage.addEventListener('pointerup', event => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX, dy = event.clientY - start.clientY;
    release();
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) select(index + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('lostpointercapture', release);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    release();
    document.documentElement.classList.remove('tb-viewing');
    strip.replaceChildren();
    photo.removeAttribute('src');
    opener?.dispatchEvent(new CustomEvent('gallery-return',{detail:index}));
    opener?.focus({ preventScroll: true });
    opener = album = null;
  });
  window.addEventListener('resize', () => { if (dialog.open) centerThumb(false); });
})();
