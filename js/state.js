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
  const darkMap = { default: '#0B0F19', christmas: '#091311', spring: '#160A0D' };
  const lightMap = { default: '#F6F7FB', christmas: '#FAF8F3', spring: '#FDF8F3' };
  const skin = state.skin || 'default';
  metaTheme.setAttribute('content', state.theme === 'light' ? (lightMap[skin] || '#F6F7FB') : (darkMap[skin] || '#0B0F19'));
}

// ==========================================
// 🎨 节日界面皮肤切换（默认靛紫 / 圣诞冬韵 / 新春雅韵）
// ==========================================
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
  const names = { default: '默认靛紫', christmas: '🎄 圣诞冬韵', spring: '🏮 新春雅韵' };
  showToast(`已切换皮肤：${names[skin] || '默认靛紫'}`);
}

function applySkin(skin) {
  const valid = ['default', 'christmas', 'spring'].includes(skin) ? skin : 'default';
  state.skin = valid;
  document.documentElement.setAttribute('data-skin', valid);
  updateMetaThemeColor();

  document.querySelectorAll('#skinPopover .skin-opt').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-skin') === valid);
  });

  renderSkinAtmosphere(valid);
  if (typeof renderHeroGreeting === 'function') {
    renderHeroGreeting();
  }
}

function renderSkinAtmosphere(skin) {
  const layer = document.getElementById('skinAtmosphere');
  if (!layer) return;
  if (skin === 'default') {
    layer.innerHTML = '';
    return;
  }

  const count = skin === 'christmas' ? 14 : 12;
  const glyph = skin === 'christmas' ? '❄' : '✦';
  const cls = skin === 'christmas' ? 'skin-flake' : 'skin-sparkle';
  const parts = [];
  for (let i = 0; i < count; i++) {
    const left = Math.round(((i + 0.5) / count) * 96 + ((i * 17) % 7) - 3);
    const delay = -((i * 1.37) % 10).toFixed(2);
    const duration = (9 + (i % 5) * 2.2).toFixed(1);
    const size = skin === 'christmas' ? (10 + (i % 4) * 3) : (9 + (i % 3) * 3);
    parts.push(`<span class="${cls}" style="left:${left}%; font-size:${size}px; animation-delay:${delay}s; animation-duration:${duration}s;">${glyph}</span>`);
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
