// 状态管理与通用辅助工具
let state = {
  categories: [],
  notes: [],
  currentCategory: 'all',
  searchQuery: '',
  activeTag: '',
  theme: 'dark',
  skin: 'default',
  cloud: {
    enabled: false,
    url: '',
    key: '',
    userKey: 'my_edugrow_vault'
  }
};

// 移动端抽屉开关
function toggleMobileSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (open) {
    sidebar.classList.add('mobile-open');
    overlay.classList.add('active');
  } else {
    sidebar.classList.remove('mobile-open');
    overlay.classList.remove('active');
  }
}

// 主题切换控制
function toggleTheme() {
  const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  localStorage.setItem('edugrow_theme', nextTheme);
  showToast(`已切换至${nextTheme === 'light' ? '清爽亮色' : '沉浸深色'}模式`);
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  updateMetaThemeColor();
  const icon = document.getElementById('themeIcon');
  if (icon) {
    if (theme === 'light') {
      icon.className = 'fa-solid fa-moon';
      icon.style.color = '#F59E0B';
    } else {
      icon.className = 'fa-solid fa-sun';
      icon.style.color = '#FCD34D';
    }
  }
}

function updateMetaThemeColor() {
  const metaTheme = document.getElementById('metaThemeColor');
  if (!metaTheme) return;
  const darkMap = {
    default: '#0B0F19',
    christmas: '#091311',
    spring: '#160A0D',
    sakura: '#150C14',
    ocean: '#06131C',
    midautumn: '#0C0F1E',
    mono: '#09090B'
  };
  const lightMap = {
    default: '#F6F7FB',
    christmas: '#FAF8F3',
    spring: '#FDF8F3',
    sakura: '#FFF8FA',
    ocean: '#F2FAFD',
    midautumn: '#FCF9F2',
    mono: '#FAFAFA'
  };
  const skin = state.skin || 'default';
  metaTheme.setAttribute('content', state.theme === 'light' ? (lightMap[skin] || '#F6F7FB') : (darkMap[skin] || '#0B0F19'));
}

// ==========================================
// 🎨 界面皮肤切换（默认 / 圣诞 / 新春 / 樱花 / 海洋 / 中秋 / 极简黑白）
// ==========================================
const VALID_SKINS = ['default', 'christmas', 'spring', 'sakura', 'ocean', 'midautumn', 'mono'];

function toggleSkinMenu(event) {
  if (event) event.stopPropagation();
  const pop = document.getElementById('skinPopover');
  if (pop) pop.classList.toggle('show');
}

function selectSkin(skin) {
  applySkin(skin);
  localStorage.setItem('edugrow_skin', skin);
  const pop = document.getElementById('skinPopover');
  if (pop) pop.classList.remove('show');
  const names = {
    default: '默认靛紫',
    christmas: '圣诞冬韵',
    spring: '新春雅韵',
    sakura: '樱花春日',
    ocean: '夏日海洋',
    midautumn: '中秋桂月',
    mono: '极简黑白'
  };
  showToast(`已切换皮肤：${names[skin] || '默认靛紫'}`);
}

function applySkin(skin) {
  const valid = VALID_SKINS.includes(skin) ? skin : 'default';
  state.skin = valid;
  document.documentElement.setAttribute('data-skin', valid);
  updateMetaThemeColor();

  document.querySelectorAll('#skinPopover .skin-opt').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-skin') === valid);
  });

  renderSkinAtmosphere(valid);
  renderSidebarFestiveDecor(valid);
  renderHeroBannerDecor(valid);
  if (typeof renderHeroGreeting === 'function') {
    renderHeroGreeting();
  }
}

// 欢迎栏右上角：各主题低透明度专属矢量线稿（pointer-events: none 不遮挡点击）
function renderHeroBannerDecor(skin) {
  const slot = document.getElementById('heroDecorSlot');
  if (!slot) return;

  if (skin === 'christmas') {
    slot.innerHTML = `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.38;">
        <g stroke="#6E857B" stroke-width="1.4" stroke-linecap="round">
          <path d="M52 24V52M38 38H66M42 28L62 48M62 28L42 48"/>
          <path d="M49 27L52 30L55 27M49 49L52 46L55 49M41 35L44 38L41 41M63 35L60 38L63 41"/>
        </g>
        <g stroke="#6E857B" stroke-width="1.2" stroke-linecap="round" opacity="0.75">
          <path d="M104 64V84M94 74H114M97 67L111 81M111 67L97 81"/>
        </g>
        <g stroke="#3F6251" stroke-width="1.5" stroke-linecap="round">
          <path d="M220 18C185 32 155 44 118 52"/>
          <path d="M198 27L186 10M192 29L208 42M180 34L168 15M174 36L190 52M160 41L148 22M154 43L170 59M140 47L130 30M134 48L148 64"/>
          <path d="M220 68C192 78 170 86 142 92"/>
          <path d="M202 74L192 58M196 76L210 90M182 81L172 64M176 83L190 98M162 87L154 72M156 89L168 103"/>
        </g>
      </svg>`;
    return;
  }

  if (skin === 'spring') {
    slot.innerHTML = `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.32;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M172 0V20"/>
          <rect x="165" y="20" width="14" height="4" rx="1"/>
          <ellipse cx="172" cy="40" rx="17" ry="16"/>
          <ellipse cx="172" cy="40" rx="8" ry="16" opacity="0.65"/>
          <rect x="166" y="56" width="12" height="3.5" rx="1"/>
          <path d="M172 60V76M168 62V72M176 62V72"/>
          <path d="M108 86C108 80 113 76 119 77C122 71 131 71 135 77C141 76 146 80 146 86C146 90 142 93 137 93H116C111 93 108 90 108 86Z" opacity="0.7"/>
          <path d="M58 34L62 42L70 46L62 50L58 58L54 50L46 46L54 42L58 34Z" opacity="0.55"/>
        </g>
      </svg>`;
    return;
  }

  if (skin === 'sakura') {
    slot.innerHTML = `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.34;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M220 22C184 34 152 46 112 64"/>
          <path d="M178 36C166 24 156 16 142 10"/>
          <circle cx="144" cy="48" r="7" opacity="0.8"/>
          <circle cx="154" cy="54" r="6" opacity="0.7"/>
          <circle cx="136" cy="56" r="6" opacity="0.7"/>
          <circle cx="145" cy="54" r="2.2"/>
          <circle cx="186" cy="24" r="5.5" opacity="0.75"/>
          <circle cx="194" cy="30" r="5" opacity="0.65"/>
          <path d="M88 32C94 28 100 32 96 38C92 42 84 36 88 32Z" opacity="0.6"/>
          <path d="M120 92C125 88 131 92 127 97C123 101 116 96 120 92Z" opacity="0.55"/>
        </g>
      </svg>`;
    return;
  }

  if (skin === 'ocean') {
    slot.innerHTML = `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.32;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <path d="M84 82C104 72 124 92 144 82C164 72 184 92 204 82C212 78 216 79 220 81"/>
          <path d="M98 98C118 88 138 108 158 98C178 88 198 108 220 97" opacity="0.75"/>
          <circle cx="174" cy="34" r="14" opacity="0.7"/>
          <path d="M174 12V16M174 52V56M152 34H156M192 34H196M158 18L161 21M187 47L190 50M190 18L187 21M161 47L158 50" opacity="0.6"/>
          <circle cx="122" cy="48" r="4" opacity="0.5"/>
          <circle cx="136" cy="34" r="2.5" opacity="0.45"/>
        </g>
      </svg>`;
    return;
  }

  if (skin === 'midautumn') {
    slot.innerHTML = `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.34;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <circle cx="164" cy="46" r="24"/>
          <circle cx="164" cy="46" r="32" stroke-dasharray="3 5" opacity="0.55"/>
          <path d="M112 78C112 73 117 69 122 70C125 65 133 65 136 70C141 69 146 73 146 78C146 82 143 85 138 85H119C115 85 112 82 112 78Z" opacity="0.7"/>
          <path d="M74 30L76.5 36L82.5 38.5L76.5 41L74 47L71.5 41L65.5 38.5L71.5 36L74 30Z" opacity="0.6"/>
          <circle cx="104" cy="24" r="2" opacity="0.6"/>
        </g>
      </svg>`;
    return;
  }

  if (skin === 'mono') {
    slot.innerHTML = `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.22;">
        <g stroke="currentColor" stroke-width="1.2">
          <circle cx="176" cy="44" r="34"/>
          <circle cx="176" cy="44" r="20"/>
          <line x1="120" y1="44" x2="220" y2="44"/>
          <line x1="176" y1="0" x2="176" y2="100"/>
        </g>
      </svg>`;
    return;
  }

  slot.innerHTML = '';
}

function renderSidebarFestiveDecor(skin) {
  const box = document.getElementById('sidebarFestiveDecor');
  if (!box) return;

  if (skin === 'christmas') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-xmas-card">
        <svg class="decor-xmas-tree" width="56" height="64" viewBox="0 0 56 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="decor-twinkle" d="M28 4L30.2 9.4L36 10L31.6 13.8L32.8 19.5L28 16.5L23.2 19.5L24.4 13.8L20 10L25.8 9.4L28 4Z" fill="#D4A853"/>
          <path d="M28 15L15 31H41L28 15Z" fill="#2E5A44"/>
          <path d="M28 24L11 43H45L28 24Z" fill="#234836"/>
          <path d="M28 34L8 54H48L28 34Z" fill="#1B3A2B"/>
          <rect x="25" y="54" width="6" height="6" rx="1.5" fill="#7A5638"/>
          <circle class="decor-twinkle" cx="24" cy="27" r="1.6" fill="#E6C27A"/>
          <circle class="decor-twinkle d2" cx="33" cy="36" r="1.8" fill="#C94A4A"/>
          <circle class="decor-twinkle d3" cx="21" cy="44" r="1.8" fill="#E6C27A"/>
          <circle cx="35" cy="49" r="1.6" fill="#F8FAFC"/>
          <circle cx="11" cy="21" r="1.2" fill="#D4A853" opacity="0.6"/>
          <circle cx="45" cy="25" r="1.2" fill="#D4A853" opacity="0.6"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-xmas-title">Merry Christmas</div>
          <div class="decor-xmas-sub">冬日暖光 · 教研生辉</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'spring') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-spring-card">
        <div class="decor-spring-top">
          <svg class="decor-lantern sway-l" viewBox="0 0 28 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="14" y1="0" x2="14" y2="6" stroke="#FBBF24" stroke-width="2"/>
            <rect x="10" y="5" width="8" height="3" rx="1" fill="#F59E0B"/>
            <ellipse cx="14" cy="17" rx="11" ry="10" fill="#DC2626"/>
            <ellipse cx="14" cy="17" rx="5.5" ry="10" stroke="#FBBF24" stroke-width="1" opacity="0.65"/>
            <rect x="10" y="26" width="8" height="3" rx="1" fill="#F59E0B"/>
            <line x1="14" y1="29" x2="14" y2="37" stroke="#FBBF24" stroke-width="2"/>
          </svg>
          <div class="decor-hengpi">桃李芬芳</div>
          <svg class="decor-lantern sway-r" viewBox="0 0 28 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="14" y1="0" x2="14" y2="6" stroke="#FBBF24" stroke-width="2"/>
            <rect x="10" y="5" width="8" height="3" rx="1" fill="#F59E0B"/>
            <ellipse cx="14" cy="17" rx="11" ry="10" fill="#DC2626"/>
            <ellipse cx="14" cy="17" rx="5.5" ry="10" stroke="#FBBF24" stroke-width="1" opacity="0.65"/>
            <rect x="10" y="26" width="8" height="3" rx="1" fill="#F59E0B"/>
            <line x1="14" y1="29" x2="14" y2="37" stroke="#FBBF24" stroke-width="2"/>
          </svg>
        </div>
        <div class="decor-spring-body">
          <div class="decor-couplet">三尺讲台育桃李</div>
          <div class="decor-fu-wrap">
            <div class="decor-fu"><span>福</span></div>
            <div class="decor-spring-wish">新春大吉</div>
          </div>
          <div class="decor-couplet">四季耕耘满园春</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'sakura') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-sakura-card">
        <svg class="decor-sakura-svg" width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 52C20 42 36 30 56 18" stroke="#9D4B63" stroke-width="2" stroke-linecap="round"/>
          <path d="M28 36C34 26 40 20 46 12" stroke="#9D4B63" stroke-width="1.6" stroke-linecap="round"/>
          <g class="decor-float">
            <circle cx="24" cy="34" r="4.5" fill="#F9A8D4"/>
            <circle cx="31" cy="37" r="4.5" fill="#F472B6"/>
            <circle cx="28" cy="44" r="4.5" fill="#FBCFE8"/>
            <circle cx="21" cy="41" r="4.5" fill="#F472B6"/>
            <circle cx="26" cy="39" r="2.2" fill="#FDE047"/>
          </g>
          <g class="decor-float d2">
            <circle cx="44" cy="18" r="4" fill="#FBCFE8"/>
            <circle cx="50" cy="21" r="4" fill="#F472B6"/>
            <circle cx="47" cy="27" r="4" fill="#F9A8D4"/>
            <circle cx="41" cy="24" r="4" fill="#EC4899"/>
            <circle cx="45.5" cy="22.5" r="1.9" fill="#FDE047"/>
          </g>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-sakura-title">樱花春日</div>
          <div class="decor-xmas-sub">春风化雨 · 满径芬芳</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'ocean') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-ocean-card">
        <svg class="decor-ocean-svg" width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="48" cy="15" r="6" fill="#FBBF24" opacity="0.88"/>
          <g class="decor-boat">
            <path d="M28 14L28 38L15 38L28 14Z" fill="#E0F2FE"/>
            <path d="M31 19L31 38L42 38L31 19Z" fill="#7DD3FC"/>
            <path d="M12 40H46L41 47H17L12 40Z" fill="#0284C7"/>
          </g>
          <path d="M4 50C14 45 24 55 34 50C44 45 52 55 60 50" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 56C18 52 28 60 38 56C48 52 54 58 60 56" stroke="#06B6D4" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-ocean-title">夏日海洋</div>
          <div class="decor-xmas-sub">扬帆学海 · 乘风破浪</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'midautumn') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-moon-card">
        <svg class="decor-moon-svg" width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="28" r="18" fill="#FBBF24" opacity="0.16"/>
          <circle cx="32" cy="28" r="13" fill="#FDE68A"/>
          <path d="M29 33C27 33 26 31.4 26.8 29.6C27.4 28 29.2 27.4 30.8 27.8C30.2 25 30.6 22 32 21.4C33 21 33.4 23.8 32.8 27C34 24.2 35.4 22.4 36.4 23C37 23.6 36 26.2 34.8 28.4C36.6 29 38 31 37.2 32.8C36.8 34.2 34.2 34.6 31.6 34.6C30.4 34.6 29.6 34 29 33Z" fill="#B45309" opacity="0.75"/>
          <path d="M10 47C10 44.5 12.5 42.5 15.2 43C16.8 40.5 20.8 40.5 22.6 43C25.2 42.5 27.8 44.5 27.8 47C27.8 49 26 50.5 23.8 50.5H13.5C11.5 50.5 10 49 10 47Z" fill="#F59E0B" opacity="0.48"/>
          <circle class="decor-twinkle" cx="14" cy="18" r="1.5" fill="#FBBF24"/>
          <circle class="decor-twinkle d2" cx="52" cy="22" r="1.8" fill="#FDE68A"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-moon-title">中秋桂月</div>
          <div class="decor-xmas-sub">丹桂飘香 · 花好月圆</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'mono') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-mono-card">
        <div class="decor-mono-top">
          <span class="decor-mono-tag">MONO EDITION</span>
          <span class="decor-mono-dot"></span>
        </div>
        <div class="decor-mono-quote">极简专注 · 回归教学本真</div>
      </div>`;
    return;
  }

  box.style.display = 'none';
  box.innerHTML = '';
}

function renderSkinAtmosphere(skin) {
  const layer = document.getElementById('skinAtmosphere');
  if (!layer) return;
  if (skin === 'default' || skin === 'mono') {
    layer.innerHTML = '';
    return;
  }

  const config = {
    christmas: { count: 14, glyph: '❄', cls: 'skin-flake', minSize: 10 },
    spring:    { count: 12, glyph: '✦', cls: 'skin-sparkle', minSize: 9 },
    sakura:    { count: 14, glyph: '❀', cls: 'skin-petal', minSize: 11 },
    ocean:     { count: 12, glyph: '○', cls: 'skin-bubble', minSize: 10 },
    midautumn: { count: 12, glyph: '✿', cls: 'skin-osmanthus', minSize: 10 }
  }[skin];

  if (!config) {
    layer.innerHTML = '';
    return;
  }

  const parts = [];
  for (let i = 0; i < config.count; i++) {
    const left = Math.round(((i + 0.5) / config.count) * 96 + ((i * 17) % 7) - 3);
    const delay = -((i * 1.37) % 10).toFixed(2);
    const duration = (9 + (i % 5) * 2.2).toFixed(1);
    const size = config.minSize + (i % 4) * 3;
    parts.push(`<span class="${config.cls}" style="left:${left}%; font-size:${size}px; animation-delay:${delay}s; animation-duration:${duration}s;">${config.glyph}</span>`);
  }
  layer.innerHTML = parts.join('');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.skin-switcher-wrap')) {
    const pop = document.getElementById('skinPopover');
    if (pop) pop.classList.remove('show');
  }
});

// 家长演示模式：一键隐藏个人日程/授课准备与编辑删除按钮
function togglePresentationMode() {
  const isOn = document.documentElement.getAttribute('data-presentation') === 'on';
  applyPresentationMode(!isOn, true);
}

function applyPresentationMode(enabled, notify = false) {
  document.documentElement.setAttribute('data-presentation', enabled ? 'on' : 'off');
  try {
    sessionStorage.setItem('edugrow_presentation', enabled ? '1' : '0');
  } catch (e) {}

  const btn = document.getElementById('btnPresentationToggle');
  const icon = document.getElementById('presentationIcon');
  if (btn) btn.classList.toggle('active', enabled);
  if (icon) {
    icon.className = enabled ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  }

  if (enabled) {
    const inPrivateView =
      (typeof isPrepViewActive === 'function' && isPrepViewActive()) ||
      (typeof isTodoViewActive === 'function' && isTodoViewActive());
    if (inPrivateView && typeof selectCategory === 'function') {
      selectCategory('all');
    }
  }

  if (notify) {
    showToast(enabled ? '已开启家长演示模式（隐藏个人日程与编辑按钮）' : '已退出演示模式，恢复完整编辑视图');
  }
}

// Markdown 转微信可粘贴的纯净多行文本（保留段落与列表换行，去掉 ** / ### / > 等标记）
function markdownToCleanText(md) {
  return String(md || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1（$2）')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-*_]{3,}\s*$/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 全局弹窗交互增强：按 Esc 关闭最顶层弹窗；点击非编辑类弹窗遮罩直接关闭
function setupGlobalModalDismiss() {
  const backdropDismissIds = [
    'detailModal',
    'textbookGalleryModal',
    'manageCategoriesModal',
    'syncModal',
    'feedbackModal'
  ];

  backdropDismissIds.forEach(id => {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const priorityIds = [
      'appLightboxModal',
      'galleryItemEditModal',
      'quickLessonModal',
      'courseModal',
      'todoModal',
      'feedbackModal',
      'noteModal',
      'categoryModal',
      'manageCategoriesModal',
      'syncModal',
      'detailModal',
      'textbookGalleryModal'
    ];
    for (const id of priorityIds) {
      const el = document.getElementById(id);
      if (el && el.classList.contains('active')) {
        el.classList.remove('active');
        break;
      }
    }
  });
}

// 本地存储安全解析与删除黑名单读写辅助
function safeParseStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn(`读取本地存储 ${key} 失败，已使用默认值`, e);
    return fallback;
  }
}

function getDeletedNoteIds() {
  const list = safeParseStorage('edugrow_deleted_notes', []);
  return Array.isArray(list) ? list : [];
}

function saveDeletedNoteIds(ids) {
  localStorage.setItem('edugrow_deleted_notes', JSON.stringify(Array.from(new Set(ids))));
}

function getDeletedCategoryIds() {
  const list = safeParseStorage('edugrow_deleted_categories', []);
  return Array.isArray(list) ? list : [];
}

function saveDeletedCategoryIds(ids) {
  localStorage.setItem('edugrow_deleted_categories', JSON.stringify(Array.from(new Set(ids))));
}

// 本地持久化与云端静默推送
function saveState(skipCloudPush = false) {
  localStorage.setItem('edugrow_categories', JSON.stringify(state.categories));
  localStorage.setItem('edugrow_notes', JSON.stringify(state.notes));
  renderCategoriesNav();
  updateCategorySelectOptions();

  if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
    pushDataToCloud();
  }
}

// 数据备份与导入恢复
function exportData() {
  const data = {
    categories: state.categories,
    notes: state.notes,
    gallery: typeof galleryState !== 'undefined' ? galleryState.items : [],
    prep: typeof prepState !== 'undefined' ? prepState : null,
    feedback: typeof feedbackState !== 'undefined' ? feedbackState : null,
    todo: typeof todoState !== 'undefined' ? { items: todoState.items, updatedAt: todoState.updatedAt } : null,
    exportTime: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EduGrow_备份_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('数据备份已导出');
}

function importDataClick() {
  document.getElementById('importFileInput').click();
}

function handleImportFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (Array.isArray(parsed.categories) && Array.isArray(parsed.notes)) {
        state.categories = parsed.categories;
        state.notes = parsed.notes;

        // 恢复备份时，将备份中包含的笔记/板块 ID 从删除黑名单移除，避免刷新后被误删
        const restoredNoteIds = new Set(parsed.notes.map(n => n.id));
        saveDeletedNoteIds(getDeletedNoteIds().filter(id => !restoredNoteIds.has(id)));

        const restoredCatIds = new Set(parsed.categories.map(c => c.id));
        saveDeletedCategoryIds(getDeletedCategoryIds().filter(id => !restoredCatIds.has(id)));

        if (Array.isArray(parsed.gallery) && typeof galleryState !== 'undefined') {
          galleryState.items = parsed.gallery;
          saveGalleryState(true);
        }

        if (parsed.prep && typeof parsed.prep === 'object' && typeof prepState !== 'undefined') {
          prepState = { ...createDefaultPrepState(), ...parsed.prep };
          savePrepState(true);
        }

        if (parsed.feedback && typeof parsed.feedback === 'object' && typeof feedbackState !== 'undefined') {
          feedbackState = { ...createDefaultFeedbackState(), ...parsed.feedback };
          saveFeedbackState(true);
        }

        if (parsed.todo && typeof parsed.todo === 'object' && typeof todoState !== 'undefined') {
          todoState = { ...createDefaultTodoState(), ...parsed.todo };
          saveTodoState(true);
        }

        if (state.currentCategory !== 'all' && !state.categories.some(c => c.id === state.currentCategory)) {
          state.currentCategory = 'all';
        }

        saveState();
        selectCategory(state.currentCategory);
        showToast('备份恢复成功！');
      } else {
        alert('文件格式不符合 EduGrow 备份规范！');
      }
    } catch (err) {
      alert('读取备份文件失败，请检查文件格式！');
    }
  };
  reader.readAsText(file);
  event.target.value = ''; // 允许重复导入同一备份文件
}

// 工具函数
// 本地日期字符串 YYYY-MM-DD（避免 toISOString 的 UTC 时差导致早上日期错一天）
function getLocalDateStr(d = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Markdown 转纯文本摘要（去除图片、表格竖线、标记符号、装饰性 Emoji 与多余空白）
function toPlainText(md, maxLen = 110) {
  return String(md || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, '')
    .replace(/^\s*-{3,}\s*$/gm, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/[#*`>|_~]/g, '')
    .replace(/[\u2600-\u27BF\uFE0F\u200D]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Markdown 渲染容错封装：marked 的 CDN 未加载成功时降级为纯文本，
// 保证课本画册、笔记预览与详情页永不因外部依赖缺失而白屏或报错。
function renderMD(md) {
  const text = (md === null || md === undefined) ? '' : String(md);
  if (window.marked && typeof window.marked.parse === 'function') {
    return window.marked.parse(text);
  }
  return text
    .split(/\n{2,}/)
    .map(block => '<p style="margin:0 0 10px;">' + escapeHtml(block).replace(/\n/g, '<br>') + '</p>')
    .join('');
}

function showToast(msg) {
  const box = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#10B981;"></i> <span>${escapeHtml(msg)}</span>`;
  box.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}
