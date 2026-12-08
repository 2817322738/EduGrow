// 状态管理与通用辅助工具
let state = {
  categories: [],
  notes: [],
  currentCategory: 'all',
  searchQuery: '',
  activeTag: '',
  theme: 'dark',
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
      if (parsed.categories && parsed.notes) {
        state.categories = parsed.categories;
        state.notes = parsed.notes;
        if (parsed.gallery && typeof galleryState !== 'undefined') {
          galleryState.items = parsed.gallery;
          saveGalleryState();
        }
        saveState();
        renderNotes();
        showToast('备份恢复成功！');
      } else {
        alert('文件格式不符合 EduGrow 备份规范！');
      }
    } catch (err) {
      alert('读取备份文件失败，请检查文件格式！');
    }
  };
  reader.readAsText(file);
}

// 工具函数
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
