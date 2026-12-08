// 应用生命周期与全局初始化调度
function init() {
  // 1. 读取主题偏好
  const savedTheme = localStorage.getItem('edugrow_theme') || 'dark';
  applyTheme(savedTheme);

  // 2. 读取板块与笔记（遵从删除黑名单，不强制注入）
  const savedCats = localStorage.getItem('edugrow_categories');
  const savedNotes = localStorage.getItem('edugrow_notes');
  state.categories = savedCats ? JSON.parse(savedCats) : DEFAULT_CATEGORIES;
  let loadedNotes = savedNotes ? JSON.parse(savedNotes) : DEFAULT_NOTES;

  // 获取用户已显式删除的黑名单
  let deletedIds = [];
  try {
    deletedIds = JSON.parse(localStorage.getItem('edugrow_deleted_notes') || '[]');
  } catch(e) {}

  if (!savedNotes) {
    state.notes = DEFAULT_NOTES;
  } else {
    state.notes = loadedNotes.filter(n => !deletedIds.includes(n.id));
  }

  // 3. 读取云同步配置
  const savedCloud = localStorage.getItem('edugrow_cloud_config');
  if (savedCloud) {
    state.cloud = JSON.parse(savedCloud);
    if (state.cloud.enabled && state.cloud.url && state.cloud.key) {
      initSupabaseSync();
    }
  }

  // 4. 初始化画册数据
  initGalleryData();

  // 5. 渲染视图
  renderCategoriesNav();
  renderNotes();
  updateCategorySelectOptions();
  updateSyncStatusUI();

  // 6. 绑定全局图片粘贴与拖拽监听
  setupPasteAndDropListeners();
}

// 页面加载完毕后启动
document.addEventListener('DOMContentLoaded', init);
