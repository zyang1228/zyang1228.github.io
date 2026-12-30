'use strict';
document.documentElement.classList.add('js');

const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 46rem)').addEventListener('change', () => setMenu(false));

// Each set of buttons controls only its own figure or project list.
function bindChoice(attr, onChoose) {
  document.querySelectorAll('[' + attr + ']').forEach(button => {
    button.addEventListener('click', () => {
      button.parentElement.querySelectorAll('[' + attr + ']').forEach(sibling => {
        sibling.setAttribute('aria-pressed', String(sibling === button));
      });
      onChoose(button.getAttribute(attr));
    });
  });
}

bindChoice('data-filter', category => {
  let count = 0;
  document.querySelectorAll('[data-category]').forEach(card => {
    card.hidden = category !== 'all' && card.dataset.category !== category;
    if (!card.hidden) count++;
  });
  document.querySelector('#filter-status').textContent = 'Showing ' + count + (count === 1 ? ' project' : ' projects');
});

bindChoice('data-metric', key => {
  document.querySelectorAll('.bar-row').forEach(row => {
    const value = row.dataset[key];
    row.querySelector('i').style.width = (Number(value) / 16 * 100) + '%';
    row.querySelector('.reading').textContent = value;
  });
  const metric = key === 'mae' ? 'Mean absolute error' : 'Root mean squared error';
  document.querySelector('#metric-note').textContent = metric + ' in percentage points. Lower is better.';
});

bindChoice('data-layer', layer => {
  const ndvi = layer === 'ndvi';
  const raster = document.querySelector('.raster');
  const button = raster.querySelector('button');
  const img = button.querySelector('img');
  button.dataset.zoom = 'assets/sentinel-' + layer + '.webp';
  img.src = button.dataset.zoom;
  button.dataset.caption = (ndvi ? 'NDVI' : 'Natural colour') + ' · Southern Interior, BC · Summer 2021';
  img.alt = ndvi ? 'Vegetation index of the pilot area, with greener areas showing higher NDVI' : 'Forest, open areas and lakes in the BC Southern Interior';
  button.setAttribute('aria-label','Enlarge ' + button.dataset.caption);
  raster.querySelector('.legend').hidden = !ndvi;
  document.querySelector('#layer-copy').textContent = ndvi
    ? 'Darker greens show higher NDVI. This index measures vegetation greenness. Grasses and shrubs can also have high values, so a green pixel alone doesn’t tell us how much tree cover it has.'
    : 'The natural colour view combines red, green and blue light. Lakes appear dark and clearings look lighter than the surrounding forest.';
});

bindChoice('data-cut', state => {
  const after = state === 'after';
  const img = document.querySelector('#cut-map');
  img.src = after ? 'assets/cutblocks-resolved.svg' : 'assets/cutblocks.svg';
  img.alt = after ? 'The newer green cutblock now contains the whole shared area' : 'Two cutblocks share a hatched area recorded in both 2021 and 2024';
  document.querySelector('#cut-note').textContent = after
    ? 'Only the 2024 cutblock keeps the shared area. The remaining part of the 2021 cutblock stays unchanged.'
    : 'The hatched area appears in both records. Adding the two areas would count it twice.';
});

const dialog = document.querySelector('.image-dialog');
const canvas = dialog.querySelector('.large-image');
const enlarged = new Image();
enlarged.tabIndex = 0;
enlarged.setAttribute('role', 'button');
enlarged.setAttribute('aria-label', 'Zoom image');
canvas.append(enlarged);
function zoom(on) {
  canvas.classList.toggle('zoomed', on);
  enlarged.setAttribute('aria-pressed',String(on));
  enlarged.setAttribute('aria-label',on ? 'Fit image to screen' : 'Zoom image');
}
function toggleZoom() {
  const on = !canvas.classList.contains('zoomed');
  zoom(on);
  if (on) {
    canvas.scrollLeft = (canvas.scrollWidth-canvas.clientWidth)/2;
    canvas.scrollTop = (canvas.scrollHeight-canvas.clientHeight)/2;
  }
}
enlarged.addEventListener('click', toggleZoom);
enlarged.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    toggleZoom();
  }
});

document.querySelectorAll('[data-zoom]').forEach(button => {
  button.addEventListener('click', () => {
    enlarged.src = button.dataset.zoom;
    enlarged.alt = button.querySelector('img').alt;
    dialog.querySelector('#caption').textContent = button.dataset.caption;
    zoom(false);
    dialog.showModal();
    dialog.querySelector('.dialog-close').focus();
  });
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
