import { categories, sites } from './sites.js';

const $ = (id) => document.getElementById(id);
const PREVIEW_TIMEOUT = 20000;
let currentSite;
let currentQuery = '';
let generation = 0;
let timeout;
let cleanupPreview = () => {};

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}
function readFolders() {
  try {
    const saved = JSON.parse(readPreference('stylebook.folders'));
    return new Set(Array.isArray(saved) ? saved.map((id) => id === 'inspo' ? 'websites' : id).filter((id) => categories.some((c) => c.id === id)) : []);
  } catch { return new Set(); }
}
const openFolders = readFolders();
function domain(url) { return new URL(url).hostname.replace(/^www\./, ''); }
function updateThemeControl() {
  const light = document.documentElement.dataset.theme === 'light';
  const label = `Switch to ${light ? 'dark' : 'light'} theme`;
  $('theme-toggle').setAttribute('aria-label', label);
  $('theme-toggle').title = label;
  document.querySelector('meta[name="theme-color"]').content = light ? '#ffffff' : '#000000';
}
$('theme-toggle').addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  savePreference('stylebook.theme.preference', theme);
  updateThemeControl();
});

function svgIcon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add(name === 'folder' ? 'folder-icon' : 'folder-chevron');
  if (name !== 'folder') svg.setAttribute('viewBox', '0 0 16 16');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', name === 'folder' ? 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z' : 'M4 6.5L8 10.5L12 6.5');
  svg.append(path);
  return svg;
}

function renderReference(site) {
  const item = document.createElement('li');
  item.className = `site-item${site.id === currentSite?.id ? ' is-selected' : ''}`;
  item.dataset.siteId = site.id;
  const select = document.createElement('button');
  select.className = 'site-select';
  select.type = 'button';
  select.setAttribute('aria-label', `Preview ${site.title}`);
  select.setAttribute('aria-pressed', String(site.id === currentSite?.id));
  select.title = site.title;
  const mark = document.createElement('span');
  mark.className = 'site-icon';
  mark.setAttribute('aria-hidden', 'true');
  const initials = document.createElement('span');
  initials.textContent = site.monogram.toUpperCase();
  mark.append(initials);
  if (site.favicon) {
    const icon = document.createElement('img');
    icon.className = 'site-favicon';
    icon.alt = '';
    icon.width = 24;
    icon.height = 24;
    icon.hidden = true;
    icon.addEventListener('load', () => {
      mark.classList.add('has-favicon');
      initials.hidden = true;
      icon.hidden = false;
    }, { once: true });
    icon.addEventListener('error', () => {
      mark.classList.remove('has-favicon');
      initials.hidden = false;
      icon.remove();
    }, { once: true });
    icon.src = site.favicon;
    mark.append(icon);
  }
  const copy = document.createElement('span');
  copy.className = 'site-copy';
  const title = document.createElement('span');
  title.className = 'site-title';
  title.textContent = site.title;
  const url = document.createElement('span');
  url.className = 'site-url';
  url.textContent = domain(site.url);
  copy.append(title, url);
  const arrow = document.createElement('span');
  arrow.className = 'selection-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '↗';
  select.append(mark, copy, arrow);
  select.addEventListener('click', () => selectSite(site));
  item.append(select);
  return item;
}

function renderList(query = '') {
  currentQuery = query.trim().toLowerCase();
  const filtered = sites.filter((site) => {
    const folders = categories.filter((c) => site.categories.includes(c.id)).map((c) => c.title).join(' ');
    return `${site.title} ${site.url} ${folders}`.toLowerCase().includes(currentQuery);
  });
  const groups = [];
  for (const category of categories) {
    const references = filtered.filter((site) => site.categories.includes(category.id));
    if (currentQuery && !references.length) continue;
    const group = document.createElement('div');
    group.className = 'category-group t-acc';
    group.dataset.categoryId = category.id;
    const expanded = Boolean(currentQuery) || openFolders.has(category.id);
    group.dataset.open = String(expanded);
    const head = document.createElement('button');
    head.type = 'button';
    head.className = 'category-row t-acc-head';
    head.setAttribute('aria-expanded', String(expanded));
    head.setAttribute('aria-controls', `category-panel-${category.id}`);
    const label = document.createElement('span');
    label.className = 'category-title';
    label.textContent = category.title;
    const count = document.createElement('span');
    count.className = 'category-count';
    count.textContent = references.length;
    const chevron = document.createElement('span');
    chevron.className = 't-acc-chevron';
    chevron.append(svgIcon('chevron'));
    head.append(svgIcon('folder'), label, count, chevron);
    const panel = document.createElement('div');
    panel.className = 't-acc-panel';
    panel.id = `category-panel-${category.id}`;
    panel.inert = !expanded;
    panel.setAttribute('aria-hidden', String(!expanded));
    const inner = document.createElement('div');
    inner.className = 't-acc-panel-inner';
    const list = document.createElement('ul');
    list.className = 'site-list';
    list.setAttribute('aria-label', `${category.title} references`);
    list.append(...references.map(renderReference));
    inner.append(list);
    panel.append(inner);
    group.append(head, panel);
    head.addEventListener('click', () => {
      const open = group.dataset.open !== 'true';
      group.dataset.open = String(open);
      head.setAttribute('aria-expanded', String(open));
      panel.inert = !open;
      panel.setAttribute('aria-hidden', String(!open));
      if (currentQuery) return;
      if (open) openFolders.add(category.id); else openFolders.delete(category.id);
      savePreference('stylebook.folders', JSON.stringify([...openFolders]));
    });
    groups.push(group);
  }
  $('site-list').replaceChildren(...groups);
  $('site-count').textContent = String(filtered.length).padStart(2, '0');
  $('empty-search').hidden = filtered.length > 0;
  updateSelection();
}

function updateSelection() {
  for (const item of document.querySelectorAll('.site-item')) {
    const selected = item.dataset.siteId === currentSite.id;
    item.classList.toggle('is-selected', selected);
    item.querySelector('button').setAttribute('aria-pressed', String(selected));
  }
  for (const group of document.querySelectorAll('.category-group')) {
    group.classList.toggle('contains-selection', currentSite.categories.includes(group.dataset.categoryId));
  }
}
function selectSite(site) {
  if (currentSite?.id === site.id) return;
  currentSite = site;
  savePreference('stylebook.selected', site.id);
  updateSelection();
  loadPreview();
}

function loadPreview() {
  cleanupPreview();
  clearTimeout(timeout);
  const run = ++generation;
  const site = currentSite;
  const snapshot = Boolean(site.snapshot);
  $('preview-heading').textContent = site.title;
  document.title = `${site.title} — Stylebook`;
  $('preview-kind').textContent = site.kind === 'prompt' ? 'PROMPT' : snapshot ? 'SAVED PREVIEW' : site.embedBlocked ? 'EXTERNAL LINK' : 'LIVE PREVIEW';
  $('snapshot-notice').hidden = !snapshot;
  $('show-preview').hidden = snapshot || site.embedBlocked || site.kind === 'prompt';
  $('retry').hidden = Boolean(site.embedBlocked);
  for (const id of ['open-site', 'snapshot-link', 'error-link']) $(id).href = site.url;
  $('preview-stage').setAttribute('aria-busy', 'true');
  $('loading').hidden = false;
  $('loading-title').textContent = snapshot ? 'Loading saved preview' : 'Loading your reference';
  $('loading-message').textContent = snapshot ? 'Your screenshot is on its way.' : `${site.title} is still loading.`;
  $('preview-error').hidden = true;
  $('status-dot').dataset.state = 'loading';

  let preview;
  const onReady = () => {
    if (run !== generation) return;
    clearTimeout(timeout);
    $('loading').hidden = true;
    $('preview-error').hidden = true;
    $('preview-stage').setAttribute('aria-busy', 'false');
    $('status-dot').dataset.state = snapshot ? 'snapshot' : 'ready';
  };
  const onError = () => {
    if (run !== generation) return;
    clearTimeout(timeout);
    $('loading').hidden = true;
    $('preview-error').hidden = false;
    $('preview-stage').setAttribute('aria-busy', 'false');
    $('status-dot').dataset.state = 'error';
    $('error-title').textContent = snapshot ? 'The saved preview couldn’t load' : 'This preview is taking a little longer';
    $('error-message').textContent = snapshot ? 'Try again, or explore the original website in a new tab.' : 'The website may be slow or may not allow embedded previews. You can still open the original.';
  };
  if (site.embedBlocked && !snapshot) {
    $('preview-content').replaceChildren();
    onError();
    $('error-title').textContent = 'This website blocks embedded previews';
    $('error-message').textContent = 'Open the original website to explore this reference.';
    return;
  }
  if (site.kind === 'prompt') {
    const controller = new AbortController();
    cleanupPreview = () => controller.abort();
    $('preview-content').replaceChildren();
    timeout = setTimeout(() => { controller.abort(); onError(); }, PREVIEW_TIMEOUT);
    fetch(site.content, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Prompt unavailable'); return response.text(); })
      .then((text) => {
        if (run !== generation) return;
        const article = document.createElement('article');
        article.className = 'prompt-document';
        const heading = document.createElement('h1');
        heading.textContent = site.title;
        const body = document.createElement('pre');
        body.textContent = text;
        article.append(heading, body);
        $('preview-content').replaceChildren(article);
        onReady();
      })
      .catch((error) => { if (run === generation && error.name !== 'AbortError') onError(); });
    return;
  }
  preview = document.createElement(snapshot ? 'img' : 'iframe');
  preview.addEventListener('load', onReady);
  preview.addEventListener('error', onError);
  cleanupPreview = () => {
    preview.removeEventListener('load', onReady);
    preview.removeEventListener('error', onError);
  };
  if (snapshot) {
    preview.className = 'site-snapshot';
    preview.alt = `Saved screenshot of the ${site.title} homepage`;
    preview.src = site.snapshot;
  } else {
    preview.className = 'site-frame';
    preview.title = `${site.title} website preview`;
    preview.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation');
    preview.referrerPolicy = 'no-referrer';
    // Install listeners before navigation and never infer cross-origin content access.
    preview.src = site.url;
  }
  $('preview-content').replaceChildren(preview);
  $('preview-content').scrollTop = 0;
  timeout = setTimeout(onError, PREVIEW_TIMEOUT);
}

$('search').addEventListener('input', (event) => renderList(event.target.value));
$('reload').addEventListener('click', loadPreview);
$('retry').addEventListener('click', loadPreview);
$('show-preview').addEventListener('click', () => {
  $('preview-error').hidden = true;
});
window.addEventListener('pagehide', () => { clearTimeout(timeout); cleanupPreview(); });
window.addEventListener('pageshow', (event) => { if (event.persisted) loadPreview(); });

updateThemeControl();
currentSite = sites.find((site) => site.id === readPreference('stylebook.selected')) || sites[0];
renderList();
loadPreview();
