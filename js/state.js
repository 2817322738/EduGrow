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
    christmas: '🎄 圣诞冬韵',
    spring: '🏮 新春雅韵',
    sakura: '🌸 樱花春日',
    ocean: '🌊 夏日海洋',
    midautumn: '🌕 中秋桂月',
    mono: '◼️ 极简黑白'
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
  if (typeof renderHeroGreeting === 'function') {
    renderHeroGreeting();
  }
}

function renderSidebarFestiveDecor(skin) {
  const box = document.getElementById('sidebarFestiveDecor');
  if (!box) return;

  if (skin === 'christmas') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-xmas-card">
        <svg class="decor-xmas-tree" viewBox="0 0 110 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 雪地 -->
          <ellipse cx="55" cy="112" rx="44" ry="7" fill="rgba(255,255,255,0.22)"/>
          <!-- 树干 -->
          <rect x="48" y="94" width="14" height="16" rx="3" fill="#78350F"/>
          <!-- 三层松树 -->
          <path d="M55 44L17 96H93L55 44Z" fill="#15803D"/>
          <path d="M55 28L24 72H86L55 28Z" fill="#16A34A"/>
          <path d="M55 14L33 48H77L55 14Z" fill="#22C55E"/>
          <!-- 顶部星星 -->
          <path class="decor-twinkle" d="M55 2L58.2 9.2L66 10L60 15.2L61.8 23L55 19L48.2 23L50 15.2L44 10L51.8 9.2L55 2Z" fill="#FBBF24"/>
          <!-- 彩灯装饰球 -->
          <circle class="decor-twinkle" cx="46" cy="40" r="3.4" fill="#EF4444"/>
          <circle class="decor-twinkle d2" cx="64" cy="44" r="3.2" fill="#FDE047"/>
          <circle class="decor-twinkle d3" cx="38" cy="64" r="3.6" fill="#38BDF8"/>
          <circle class="decor-twinkle" cx="58" cy="62" r="3.6" fill="#EF4444"/>
          <circle class="decor-twinkle d2" cx="72" cy="68" r="3.2" fill="#FBBF24"/>
          <circle class="decor-twinkle d3" cx="32" cy="86" r="3.8" fill="#FDE047"/>
          <circle class="decor-twinkle" cx="52" cy="84" r="3.8" fill="#F43F5E"/>
          <circle class="decor-twinkle d2" cx="76" cy="88" r="3.6" fill="#38BDF8"/>
          <!-- 礼物盒 -->
          <rect x="20" y="98" width="16" height="13" rx="2.5" fill="#DC2626"/>
          <rect x="26.5" y="98" width="3" height="13" fill="#FDE047"/>
          <rect x="20" y="103" width="16" height="2.8" fill="#FDE047"/>
          <rect x="75" y="100" width="14" height="11" rx="2.5" fill="#F59E0B"/>
          <rect x="80.8" y="100" width="2.6" height="11" fill="#FEF3C7"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-xmas-title">Merry Christmas</div>
          <div class="decor-xmas-sub">冬日暖光 · 教研生辉</div>
          <div class="decor-xmas-icons">🎅 🦌 🎁 ❄️</div>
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
        <svg class="decor-sakura-svg" viewBox="0 0 110 92" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 樱花枝干 -->
          <path d="M6 76C26 60 48 44 98 22" stroke="#9D4B63" stroke-width="4" stroke-linecap="round"/>
          <path d="M40 53C50 40 60 32 72 16" stroke="#9D4B63" stroke-width="2.6" stroke-linecap="round"/>
          <!-- 樱花朵 -->
          <g class="decor-float">
            <circle cx="34" cy="50" r="6" fill="#F9A8D4"/><circle cx="43" cy="54" r="6" fill="#F472B6"/>
            <circle cx="39" cy="63" r="6" fill="#FBCFE8"/><circle cx="30" cy="60" r="6" fill="#F472B6"/>
            <circle cx="36.5" cy="56.5" r="3" fill="#FDE047"/>
          </g>
          <g class="decor-float d2">
            <circle cx="68" cy="24" r="5.5" fill="#FBCFE8"/><circle cx="76" cy="28" r="5.5" fill="#F472B6"/>
            <circle cx="72" cy="36" r="5.5" fill="#F9A8D4"/><circle cx="64" cy="32" r="5.5" fill="#EC4899"/>
            <circle cx="70" cy="30" r="2.6" fill="#FDE047"/>
          </g>
          <g class="decor-float d3">
            <circle cx="88" cy="48" r="4.5" fill="#FBCFE8"/><circle cx="94" cy="52" r="4.5" fill="#F9A8D4"/>
            <circle cx="90" cy="57" r="4.5" fill="#F472B6"/><circle cx="90.5" cy="52.5" r="2" fill="#FDE047"/>
          </g>
          <!-- 飘落花瓣 -->
          <ellipse cx="22" cy="28" rx="4.5" ry="2.4" transform="rotate(-25 22 28)" fill="#F9A8D4" opacity="0.85"/>
          <ellipse cx="62" cy="72" rx="4" ry="2.2" transform="rotate(20 62 72)" fill="#F472B6" opacity="0.75"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-sakura-title">樱花春日</div>
          <div class="decor-xmas-sub">春风化雨 · 满径芬芳</div>
          <div class="decor-xmas-icons">🌸 🌷 🍃 ✨</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'ocean') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-ocean-card">
        <svg class="decor-ocean-svg" viewBox="0 0 110 92" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 夏日暖阳 -->
          <circle cx="84" cy="22" r="11" fill="#FBBF24" opacity="0.9"/>
          <circle cx="84" cy="22" r="16" fill="#FBBF24" opacity="0.22"/>
          <!-- 小帆船 -->
          <g class="decor-boat">
            <path d="M46 22L46 56L26 56L46 22Z" fill="#F8FAFC"/>
            <path d="M50 28L50 56L66 56L50 28Z" fill="#7DD3FC"/>
            <path d="M22 59H72L65 69H29L22 59Z" fill="#0284C7"/>
          </g>
          <!-- 双层海浪 -->
          <path d="M4 72C18 65 32 79 48 72C64 65 78 79 94 72C100 69 105 70 108 72V88H4V72Z" fill="#06B6D4" opacity="0.65"/>
          <path d="M4 79C20 73 34 85 52 79C70 73 84 85 108 79V90H4V79Z" fill="#0284C7" opacity="0.85"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-ocean-title">夏日海洋</div>
          <div class="decor-xmas-sub">扬帆学海 · 乘风破浪</div>
          <div class="decor-xmas-icons">⛵ 🌊 🐚 ☀️</div>
        </div>
      </div>`;
    return;
  }

  if (skin === 'midautumn') {
    box.style.display = 'block';
    box.innerHTML = `
      <div class="decor-moon-card">
        <svg class="decor-moon-svg" viewBox="0 0 110 92" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- 满月与月晕 -->
          <circle cx="52" cy="40" r="28" fill="#FBBF24" opacity="0.18"/>
          <circle cx="52" cy="40" r="21" fill="#FDE68A"/>
          <!-- 玉兔剪影 -->
          <path d="M48 48C45 48 43 45.5 44 42.5C44.8 40 47.5 39 50 39.5C49 35 49.5 30 51.5 29C53 28.5 53.5 33 52.8 38C54.5 33.5 56.5 30.5 58 31.5C59 32.5 57.5 36.5 55.5 40C58.5 41 60.5 44 59.5 47C58.8 49.2 55 50 51 50C49.5 50 48.5 49 48 48Z" fill="#B45309" opacity="0.72"/>
          <!-- 祥云 -->
          <path d="M12 66C12 62 16 59 20 60C22 56 28 56 31 60C35 59 39 62 39 66C39 69 36 71 33 71H17C14 71 12 69 12 66Z" fill="#F59E0B" opacity="0.45"/>
          <path d="M68 62C68 59 71 57 75 57.5C77 54.5 82 54.5 84 57.5C87 57 91 59.5 91 62.5C91 65 89 67 86 67H72C69.5 67 68 65 68 62Z" fill="#FDE68A" opacity="0.5"/>
          <!-- 桂花点缀 -->
          <circle class="decor-twinkle" cx="22" cy="24" r="2.2" fill="#FBBF24"/>
          <circle class="decor-twinkle d2" cx="88" cy="28" r="2.6" fill="#FDE68A"/>
          <circle class="decor-twinkle d3" cx="94" cy="44" r="1.8" fill="#FBBF24"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-moon-title">中秋桂月</div>
          <div class="decor-xmas-sub">丹桂飘香 · 花好月圆</div>
          <div class="decor-xmas-icons">🌕 🐇 🥮 ✨</div>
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

// Markdown 转纯文本摘要（去除图片、表格竖线、标记符号与多余空白）
function toPlainText(md, maxLen = 110) {
  return String(md || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\|?\s*:?-{3,}.*$/gm, '')
    .replace(/^\s*-{3,}\s*$/gm, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/[#*`>|_~]/g, '')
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
