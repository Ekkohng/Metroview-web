const $ = selector => document.querySelector(selector);
const view = $('metro-view');
const demo = $('#demo');
const settings = $('#settings');
const system = matchMedia('(prefers-color-scheme: dark)');
let mode = 'system';
try { mode = localStorage.getItem('metroview-theme') || mode; } catch {}

function setTheme() {
  document.documentElement.dataset.theme = mode === 'system' ? (system.matches ? 'dark' : 'light') : mode;
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.setAttribute('aria-pressed',button.dataset.mode === mode);
  });
}
$('.themes').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  mode = button.dataset.mode;
  try { localStorage.setItem('metroview-theme',mode); } catch {}
  setTheme();
};
system.addEventListener('change',setTheme);
setTheme();

// Page shortcuts also work before the component has keyboard focus.
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
      $('dialog[open], :popover-open') || e.target !== document.body) return;
  if (e.key === 'Escape' && demo.classList.contains('expanded')) toggleFullscreen();
  const box = view.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  if (e.key === 'ArrowLeft') view.previous();
  if (e.key === 'ArrowRight') view.next();
});

function updateSettings() {
  for (const input of settings.querySelectorAll('input[type=range]')) {
    view[input.id] = input.valueAsNumber;
    const unit = input.id === 'slideDuration' ? ' ms' : ' px';
    settings.querySelector('[for="'+input.id+'"]').textContent = input.value + unit;
  }
  if (view.flipTiles !== $('#flipTiles').checked) view.flipTiles = $('#flipTiles').checked;
  updateMarkup();
}
function updateMarkup() {
  $('#colorButton i').style.background = view.colorScheme;
  $('code').textContent = `<script defer src="metroview.js"></script>
<metro-color-picker for="hero"></metro-color-picker>
<metro-view id="hero" color-scheme="${view.colorScheme}"
  slide-duration="${view.slideDuration}" flip-tiles="${view.flipTiles}"
  spacing="${view.spacing}" radius="${view.radius}" strip-width="${view.stripWidth}">
  <metro-item header="Moraine Lake">
    <img src="assets/moraine.jpg" alt="Moraine Lake"
         style="width:100%;height:100%;object-fit:cover">
  </metro-item>
  <metro-item header="Live tiles">
    <metro-tile style="width:60%;height:40%">
      <span>Banff</span>
      <span slot="back">Alberta, Canada</span>
    </metro-tile>
  </metro-item>
  <metro-item header="Gallery"></metro-item>
</metro-view>`;
}
settings.oninput = updateSettings;
settings.onreset = () => {
  view.removeAttribute('color-scheme');
  requestAnimationFrame(updateSettings);
};
view.addEventListener('metro-color-change',updateMarkup);
updateSettings();
function positionPanel() {
  const panel = $('#demo :popover-open');
  if (!panel) return;
  const anchor = $(panel === settings ? '#settingsButton' : '#colorButton').getBoundingClientRect();
  panel.style.top = Math.max(8,Math.min(anchor.bottom+8,innerHeight-panel.offsetHeight-8))+'px';
  panel.style.left = Math.max(8,anchor.right-panel.offsetWidth)+'px';
}
$('#colors').ontoggle = settings.ontoggle = positionPanel;
window.addEventListener('resize',positionPanel);
window.addEventListener('scroll',positionPanel);
$('#copy').onclick = async () => {
  const button = $('#copy');
  try {
    await navigator.clipboard.writeText($('code').textContent);
    button.textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren($('code'));
    button.textContent = 'Selected';
  }
  setTimeout(() => button.textContent = 'Copy',1800);
};

function expandedState() {
  const active = !!document.fullscreenElement || demo.classList.contains('expanded');
  const button = $('#expand');
  button.title = active ? 'Exit full screen' : 'Full screen';
  button.setAttribute('aria-label',button.title);
  button.querySelector('path').setAttribute('d',active ?
    'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6' : 'M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6');
}
async function toggleFullscreen() {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (!demo.classList.contains('expanded') && document.fullscreenEnabled) {
    try { await demo.requestFullscreen(); return; } catch {}
  }
  demo.classList.toggle('expanded');
  expandedState();
}
document.addEventListener('fullscreenchange',expandedState);
$('#expand').onclick = toggleFullscreen;

function tick() {
  const now = new Date();
  const timeZone = 'America/Edmonton';
  $('time').textContent = now.toLocaleTimeString('en-US',{timeZone,hour:'numeric',minute:'2-digit'});
  $('time').dateTime = now.toISOString();
  $('#today').textContent = now.toLocaleDateString('en-US',{timeZone,weekday:'long',month:'long',day:'numeric'});
}
tick();
setInterval(tick,10000);
$('#packing').onclick = () => $('#check').showModal();
$('#check').onchange = () => {
  const count = document.querySelectorAll('#check :checked').length;
  $('#packing b').textContent = count;
  $('progress').value = count;
};
const photos = document.querySelectorAll('.gallery img');
for (const button of document.querySelectorAll('[data-photo]')) {
  button.onclick = () => {
    const image = photos[button.dataset.photo];
    $('#lightbox img').src = image.src;
    $('#lightbox img').alt = $('#lightbox span').textContent = image.alt;
    $('#lightbox').showModal();
  };
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog && !dialog.matches(':hover')) dialog.close();
  };
}
