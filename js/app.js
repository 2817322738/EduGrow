// 应用生命周期与全局初始化调度
function cloneDefaultCategories() {
  return DEFAULT_CATEGORIES.map(c => ({ ...c }));
}

function cloneDefaultNotes() {
  return DEFAULT_NOTES.map(n => ({ ...n, tags: Array.isArray(n.tags) ? [...n.tags] : [] }));
}

// 清洗历史缓存中因未转义 LaTeX 残留的破损符号（保留用户正文其余修改）
function sanitizeLegacyLatex(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/\$\r?ightarrow\$/g, '→')
    .replace(/\$\\rightarrow\$/g, '→')
    .replace(/\$\u0007pprox\$/g, '≈')
    .replace(/\$\$\\mathbf\{n \t?ext\{ 年级 S 班\} = \\mathbf\{\(n\+1\) \t?ext\{ 年级 A\+ 班\} = \\mathbf\{\(n\+2\) \t?ext\{ 年级 A 班\}\$\$/g,
      '**n 年级 S 班 ≈ (n+1) 年级 A+ 班 ≈ (n+2) 年级 A 班**');
}

function init() {
  // 1. 读取主题偏好与节日皮肤
  const savedTheme = localStorage.getItem('edugrow_theme') || 'dark';
  applyTheme(savedTheme);
  const savedSkin = localStorage.getItem('edugrow_skin') || 'default';
  if (typeof applySkin === 'function') {
    applySkin(savedSkin);
  }

  // 2. 读取板块与笔记（带 JSON 容错，遵从删除黑名单，不污染默认常量）
  const savedCats = safeParseStorage('edugrow_categories', null);
  const savedNotes = safeParseStorage('edugrow_notes', null);
  const deletedCatIds = getDeletedCategoryIds();
  const deletedIds = getDeletedNoteIds();

  state.categories = Array.isArray(savedCats)
    ? savedCats
    : cloneDefaultCategories().filter(c => !deletedCatIds.includes(c.id));

  if (!Array.isArray(savedNotes)) {
    state.notes = cloneDefaultNotes().filter(n => !deletedIds.includes(n.id));
  } else {
    let loadedNotes = savedNotes;
    let notesChanged = false;

    loadedNotes.forEach(n => {
      // 自动平滑升级课本笔记中的旧 webp 路径为 100% 原始高清 PNG 路径
      if (n.categoryId === 'cat-textbook' && typeof n.content === 'string' && n.content.includes('课本介绍/optimized/')) {
        const matched = DEFAULT_NOTES.find(d => d.id === n.id);
        if (matched) {
          n.content = matched.content;
          notesChanged = true;
        }
      }
      // 修复历史本地缓存中遗留的破损 LaTeX 控制字符
      if (typeof n.content === 'string') {
        const cleaned = sanitizeLegacyLatex(n.content);
        if (cleaned !== n.content) {
          n.content = cleaned;
          notesChanged = true;
        }
      }
    });

    // 一次性平滑融合「体系端 Q&A」更新到原有分班与六年蓝图笔记（保留置顶与换色，带 updatedAt 同步至云端，不复活已删笔记）
    if (!localStorage.getItem('edugrow_qa_fusion_v2')) {
      const fusionIds = ['note-cb-1-placement', 'note-cb-3-roadmap'];
      const fusionTs = new Date().toISOString();
      fusionIds.forEach(fid => {
        if (deletedIds.includes(fid)) return;
        const target = loadedNotes.find(n => n.id === fid);
        const matched = DEFAULT_NOTES.find(d => d.id === fid);
        if (target && matched) {
          target.title = matched.title;
          target.tags = [...matched.tags];
          target.date = matched.date;
          target.content = matched.content;
          target.updatedAt = fusionTs;
          if (!target.colorClass && matched.colorClass) {
            target.colorClass = matched.colorClass;
          }
          notesChanged = true;
        }
      });
      localStorage.setItem('edugrow_qa_fusion_v2', '1');
    }

    // 自动合入新增的预置笔记（如用户未曾删除）
    DEFAULT_NOTES.forEach(dn => {
      if (!deletedIds.includes(dn.id) && !loadedNotes.some(n => n.id === dn.id)) {
        loadedNotes.push({ ...dn, tags: Array.isArray(dn.tags) ? [...dn.tags] : [] });
        notesChanged = true;
      }
    });

    if (notesChanged) {
      localStorage.setItem('edugrow_notes', JSON.stringify(loadedNotes));
    }
    state.notes = loadedNotes.filter(n => !deletedIds.includes(n.id));
  }

  // 首次启用「置顶常用」时，自动预置 4 篇高频教研笔记（仅执行一次，用户可随时取消）
  if (!localStorage.getItem('edugrow_pin_initialized') && !state.notes.some(n => n.pinned)) {
    const starterPins = [
      'note-cb-9-parent-faq',
      'note-cb-faq-2-path-and-ket',
      'note-cb-10-formula-ending',
      'note-tb-0-overview'
    ];
    let pinOrder = 0;
    starterPins.forEach(id => {
      const target = state.notes.find(n => n.id === id);
      if (target) {
        target.pinned = true;
        target.pinnedAt = `2026-01-01T00:00:0${pinOrder++}.000Z`;
      }
    });
    localStorage.setItem('edugrow_pin_initialized', '1');
    if (savedNotes) {
      localStorage.setItem('edugrow_notes', JSON.stringify(state.notes));
    }
  }

  // 3. 读取云同步配置
  const savedCloud = safeParseStorage('edugrow_cloud_config', null);
  if (savedCloud && typeof savedCloud === 'object') {
    state.cloud = { ...state.cloud, ...savedCloud };
    if (state.cloud.enabled && state.cloud.url && state.cloud.key) {
      initSupabaseSync();
    }
  }

  // 4. 初始化画册、授课准备与 To Do 日程数据
  initGalleryData();
  if (typeof initPrepData === 'function') {
    initPrepData();
  }
  if (typeof initFirstLessonData === 'function') {
    initFirstLessonData();
  }
  if (typeof initTrialLessonData === 'function') {
    initTrialLessonData();
  }
  if (typeof initFeedbackData === 'function') {
    initFeedbackData();
  }
  if (typeof initTodoData === 'function') {
    initTodoData();
  }

  // 5. 渲染视图（默认进入独立「首页工作台」，并初始化手机端返回栈，确保按返回键回到首页工作台而非直接退出）
  renderCategoriesNav();
  renderNotes();
  updateCategorySelectOptions();
  updateSyncStatusUI();

  // 首次升级至独立欢迎首页工作台时，默认展示全新首页
  if (!localStorage.getItem('edugrow_home_v1')) {
    localStorage.setItem('edugrow_home_v1', '1');
    localStorage.setItem('edugrow_active_view', 'home');
  }

  const requestedPage=(location.hash||'').slice(1).split('-')[0];
  // 先压入 #home 作为历史栈底层，即使从子页刷新后点返回也能回到首页工作台
  try {
    if (window.history && window.history.replaceState) {
      window.history.replaceState({ view: 'home' }, '', '#home');
    }
  } catch (e) {}

  const rawHash = requestedPage;
  const savedView = localStorage.getItem('edugrow_active_view');
  if (rawHash==='home') openHomeView();
  else if (rawHash === 'primary' || (!rawHash && savedView==='primary')) PrimaryHub.open();
  else if (typeof openTodoView === 'function' && (rawHash === 'todo' || savedView === 'todo')) {
    openTodoView();
  } else if (typeof openPrepView === 'function' && (rawHash === 'prep' || savedView === 'prep')) {
    openPrepView();
  } else if (rawHash === 'notes' || savedView === 'notes') {
    selectCategory(state.currentCategory || 'all');
  } else if (typeof openHomeView === 'function') {
    openHomeView();
  }

  setupMobileBackNavigation();

  // 6. 绑定全局图片粘贴、拖拽与弹窗 Esc/遮罩关闭监听
  setupPasteAndDropListeners();
  if (typeof setupGlobalModalDismiss === 'function') {
    setupGlobalModalDismiss();
  }

  // 恢复当前会话的家长演示模式（若已开启）
  try {
    if (sessionStorage.getItem('edugrow_presentation') === '1' && typeof applyPresentationMode === 'function') {
      applyPresentationMode(true, false);
    }
  } catch (e) {}
}

// ==========================================
// 手机端返回上一页 / 浏览器历史栈导航（返回到首页工作台或关闭弹窗，不直接退出）
// ==========================================
let isHandlingPopState = false;

function getCurrentActiveViewName() {
  if (PrimaryHub.active())return 'primary';
  if (typeof isTodoViewActive === 'function' && isTodoViewActive()) return 'todo';
  if (typeof isPrepViewActive === 'function' && isPrepViewActive()) return 'prep';
  if (typeof isHomeViewActive === 'function' && isHomeViewActive()) return 'home';
  return 'notes';
}

function pushViewHistory(view, modalName) {
  if (isHandlingPopState) return;
  try {
    if (!window.history || !window.history.pushState) return;
    const targetHash = modalName ? `#${view}-${modalName}` : `#${view}`;
    if (window.location.hash === targetHash) return;
    window.history.pushState({ view, modal: modalName || '' }, '', targetHash);
  } catch (e) {}
}

function closeOpenModalsForBack() {
  const modalIds = [
    'appLightboxModal',
    'detailModal',
    'textbookGalleryModal',
    'feedbackModal',
    'noteModal',
    'courseModal',
    'todoModal',
    'categoryModal',
    'manageCategoriesModal',
    'syncModal'
  ];
  let closedAny = false;
  modalIds.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.classList.contains('active')) {
      el.classList.remove('active');
      closedAny = true;
    }
  });
  return closedAny;
}

function setupMobileBackNavigation() {
  window.addEventListener('popstate', (event) => {
    isHandlingPopState = true;
    try {
      const targetModal = event.state && event.state.modal;
      if (!targetModal) {
        closeOpenModalsForBack();
      }
      const rawHash = (window.location.hash || '').replace('#', '').split('-')[0];
      const targetView = (event.state && event.state.view) || rawHash || 'home';

      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      if (targetView==='primary')PrimaryHub.open();
      else if (targetView === 'todo' && typeof openTodoView === 'function') {
        openTodoView();
      } else if (targetView === 'prep' && typeof openPrepView === 'function') {
        openPrepView();
      } else if (targetView === 'notes' && typeof selectCategory === 'function') {
        selectCategory(state.currentCategory || 'all');
      } else if (typeof openHomeView === 'function') {
        openHomeView();
      }
    } finally {
      isHandlingPopState = false;
    }
  });
}

// 页面加载完毕后启动
document.addEventListener('DOMContentLoaded', init);
