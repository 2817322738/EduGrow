// 皮肤切换引擎（依赖 data/skins.js 的 SKIN_REGISTRY，自动渲染换肤菜单与专属装饰）
function getSkinList() {
  return (typeof SKIN_REGISTRY !== 'undefined' && Array.isArray(SKIN_REGISTRY) && SKIN_REGISTRY.length)
    ? SKIN_REGISTRY
    : [{ id: 'default', name: '默认靛紫', swatch: 'linear-gradient(135deg,#6366F1,#EC4899)', metaDark: '#0B0F19', metaLight: '#F6F7FB', atmosphere: null, bannerSvg: '', sidebarHtml: '' }];
}

function getSkinConfig(skinId) {
  const list = getSkinList();
  return list.find(s => s.id === skinId) || list[0];
}

// 根据 data/skins.js 动态生成换肤菜单，后续增删皮肤无需改 index.html
function renderSkinMenu() {
  const pop = document.getElementById('skinPopover');
  if (!pop) return;
  const list = getSkinList();
  pop.innerHTML = `<div class="skin-popover-title">选择界面皮肤</div>` +
    list.map(s => `
      <button type="button" class="skin-opt ${state.skin === s.id ? 'active' : ''}" data-skin="${escapeHtml(s.id)}" onclick="selectSkin('${escapeHtml(s.id)}')">
        <span class="skin-swatch" style="background:${s.swatch};"></span>
        <span>${escapeHtml(s.name)}</span>
      </button>`).join('');
}

function toggleSkinMenu(event) {
  if (event) event.stopPropagation();
  const pop = document.getElementById('skinPopover');
  if (!pop) return;
  if (!pop.children.length) renderSkinMenu();
  pop.classList.toggle('show');
}

function selectSkin(skinId) {
  const cfg = getSkinConfig(skinId);
  applySkin(cfg.id);
  localStorage.setItem('edugrow_skin', cfg.id);
  const pop = document.getElementById('skinPopover');
  if (pop) pop.classList.remove('show');
  showToast(`已切换皮肤：${cfg.name}`);
}

function applySkin(skinId) {
  const cfg = getSkinConfig(skinId);
  state.skin = cfg.id;
  document.documentElement.setAttribute('data-skin', cfg.id);
  updateMetaThemeColor();

  renderSkinMenu();
  renderSkinAtmosphere(cfg);
  renderSidebarFestiveDecor(cfg);
  renderHeroBannerDecor(cfg);
  if (typeof renderHeroGreeting === 'function') {
    renderHeroGreeting();
  }
}

function updateMetaThemeColor() {
  const metaTheme = document.getElementById('metaThemeColor');
  if (!metaTheme) return;
  const cfg = getSkinConfig(state.skin || 'default');
  metaTheme.setAttribute('content', state.theme === 'light' ? (cfg.metaLight || '#F6F7FB') : (cfg.metaDark || '#0B0F19'));
}

function renderHeroBannerDecor(cfg) {
  const slot = document.getElementById('heroDecorSlot');
  if (!slot) return;
  slot.innerHTML = (cfg && cfg.bannerSvg) ? cfg.bannerSvg : '';
}

function renderSidebarFestiveDecor(cfg) {
  const box = document.getElementById('sidebarFestiveDecor');
  if (!box) return;
  if (cfg && cfg.sidebarHtml) {
    box.style.display = 'block';
    box.innerHTML = cfg.sidebarHtml;
  } else {
    box.style.display = 'none';
    box.innerHTML = '';
  }
}

function renderSkinAtmosphere(cfg) {
  const layer = document.getElementById('skinAtmosphere');
  if (!layer) return;
  const atm = cfg && cfg.atmosphere;
  if (!atm) {
    layer.innerHTML = '';
    return;
  }

  const parts = [];
  for (let i = 0; i < atm.count; i++) {
    const left = Math.round(((i + 0.5) / atm.count) * 96 + ((i * 17) % 7) - 3);
    const delay = -((i * 1.37) % 10).toFixed(2);
    const duration = (9 + (i % 5) * 2.2).toFixed(1);
    const size = atm.minSize + (i % 4) * 3;
    parts.push(`<span class="${atm.cls}" style="left:${left}%; font-size:${size}px; animation-delay:${delay}s; animation-duration:${duration}s;">${atm.glyph}</span>`);
  }
  layer.innerHTML = parts.join('');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.skin-switcher-wrap')) {
    const pop = document.getElementById('skinPopover');
    if (pop) pop.classList.remove('show');
  }
});
