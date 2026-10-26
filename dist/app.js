import { sites } from './sites.js';

const $ = (id) => document.getElementById(id);
const PREVIEW_TIMEOUT = 20000;
let currentSite;
let generation = 0;
let timeout;
let cleanupPreview = () => {};

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Browsing still works without storage. */ }
}

function domain(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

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
  savePreference('stylebook.theme', theme);
  updateThemeControl();
});

function renderList(query = '') {
  const filtered = sites.filter((site) => `${site.title} ${site.url}`.toLowerCase().includes(query.trim().toLowerCase()));
  $('site-list').replaceChildren(...filtered.map((site) => {
    const item = document.createElement('li');
    item.className = `site-item${site.id === currentSite?.id ? ' is-selected' : ''}`;
    item.dataset.siteId = site.id;
    const select = document.createElement('button');
    select.className = 'site-select';
    select.type = 'button';
    select.setAttribute('aria-label', `Preview ${site.title}`);
    select.setAttribute('aria-pressed', String(site.id === currentSite?.id));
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
      icon.width = 22;
      icon.height = 22;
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
    const title = document.createElement('span');
    title.className = 'site-title';
    title.textContent = site.title;
    const arrow = document.createElement('span');
    arrow.className = 'selection-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    select.append(mark, title, arrow);
    select.addEventListener('click', () => selectSite(site));
    const link = document.createElement('a');
    link.className = 'site-url';
    link.href = site.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `Open ${site.title} in a new tab`);
    link.textContent = domain(site.url);
    item.append(select, link);
    return item;
  }));
  $('site-count').textContent = String(filtered.length).padStart(2, '0');
  $('empty-search').hidden = filtered.length > 0;
}

function updateSelection() {
  // Keep the focused list button in place when switching references.
  for (const item of $('site-list').children) {
    const selected = item.dataset.siteId === currentSite.id;
    item.classList.toggle('is-selected', selected);
    item.querySelector('button').setAttribute('aria-pressed', String(selected));
  }
}

function selectSite(site) {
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
  $('preview-kind').textContent = snapshot ? 'SAVED PREVIEW' : 'LIVE PREVIEW';
  $('snapshot-notice').hidden = !snapshot;
  $('show-preview').hidden = snapshot;
  for (const id of ['open-site', 'snapshot-link', 'error-link']) $(id).href = site.url;
  $('preview-stage').setAttribute('aria-busy', 'true');
  $('loading').hidden = false;
  $('loading-title').textContent = snapshot ? 'Loading saved preview' : 'Loading your reference';
  $('loading-message').textContent = snapshot ? 'Your screenshot is on its way.' : `${site.title} is still loading.`;
  $('preview-error').hidden = true;
  $('status-dot').dataset.state = 'loading';

  const preview = document.createElement(snapshot ? 'img' : 'iframe');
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
