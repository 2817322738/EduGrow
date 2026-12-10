// 板块分类与管理面板模块
const CATEGORY_DOT_COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#F43F5E', '#8B5CF6', '#06B6D4', '#6366F1'];

// 渲染「全部知识笔记」内的专业成长维度分类胶囊栏 + 同步更新侧栏总数与首页模块卡片
    function renderCategoriesNav() {
      const badgeAll = document.getElementById('badge-all');
      if (badgeAll) badgeAll.innerText = state.notes.length;

      const bar = document.getElementById('notesCategoryBar');
      if (bar) {
        const allActive = state.currentCategory === 'all';
        let html = `
          <button type="button" class="notes-cat-pill ${allActive ? 'active' : ''}" onclick="selectCategory('all')">
            <i class="fa-solid fa-layer-group"></i>
            <span>全部</span>
            <span class="notes-cat-count">${state.notes.length}</span>
          </button>`;

        state.categories.forEach((cat, idx) => {
          const count = state.notes.filter(n => n.categoryId === cat.id).length;
          const dotColor = CATEGORY_DOT_COLORS[idx % CATEGORY_DOT_COLORS.length];
          const isActive = state.currentCategory === cat.id;
          html += `
            <button type="button" class="notes-cat-pill ${isActive ? 'active' : ''}" onclick="selectCategory('${cat.id}')">
              <span class="cat-dot" style="background:${dotColor};"></span>
              <span>${escapeHtml(cat.name)}</span>
              <span class="notes-cat-count">${count}</span>
            </button>`;
        });

        bar.innerHTML = html;
      }

      if (typeof renderHomeModulesGrid === 'function') {
        renderHomeModulesGrid();
      }
    }

    function selectCategory(catId) {
      if (typeof showNotesView === 'function') showNotesView();
      state.currentCategory = catId;
      state.activeTag = '';

      document.querySelectorAll('.sidebar .nav-item').forEach(el => el.classList.remove('active'));
      const navAll = document.getElementById('navItemAll') || document.querySelector('[data-category="all"]');
      if (navAll) navAll.classList.add('active');

      const titleEl = document.getElementById('currentCategoryTitle');
      const descEl = document.getElementById('currentCategoryDesc');
      if (catId === 'all') {
        if (titleEl) titleEl.innerHTML = '<i class="fa-solid fa-layer-group" style="color:var(--accent-primary);"></i> 全部知识笔记';
        if (descEl) descEl.innerText = '系统化梳理教育教学经验、赋能课收获与专业技能实践';
      } else {
        const cat = state.categories.find(c => c.id === catId);
        if (cat) {
          if (titleEl) titleEl.innerHTML = `<i class="fa-solid ${cat.icon || 'fa-folder'}" style="color:var(--accent-primary);"></i> ${escapeHtml(cat.name)}`;
          if (descEl) descEl.innerText = cat.desc || '沉淀专属于本板块的专业技能与教研反思';
        }
      }

      renderCategoriesNav();
      renderNotes();
      toggleMobileSidebar(false);
    }

function updateCategorySelectOptions() {
      const select = document.getElementById('noteCategorySelect');
      select.innerHTML = '';
      state.categories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.innerText = c.name;
        select.appendChild(opt);
      });
    }

// 创建/编辑板块
    function openCreateCategoryModal() {
      document.getElementById('categoryModalTitle').innerText = '创建专属成长板块';
      document.getElementById('editCategoryId').value = '';
      document.getElementById('newCategoryName').value = '';
      document.getElementById('newCategoryDesc').value = '';
      document.getElementById('newCategoryIcon').value = 'fa-book-open';
      document.getElementById('categoryModal').classList.add('active');
      toggleMobileSidebar(false);
    }

    function editCategory(event, catId) {
      if (event) event.stopPropagation();
      const cat = state.categories.find(c => c.id === catId);
      if (!cat) return;

      document.getElementById('categoryModalTitle').innerText = '修改成长板块';
      document.getElementById('editCategoryId').value = cat.id;
      document.getElementById('newCategoryName').value = cat.name || '';
      document.getElementById('newCategoryDesc').value = cat.desc || '';
      const iconSelect = document.getElementById('newCategoryIcon');
      const targetIcon = cat.icon || 'fa-book-open';
      iconSelect.value = Array.from(iconSelect.options).some(opt => opt.value === targetIcon)
        ? targetIcon
        : 'fa-book-open';
      document.getElementById('categoryModal').classList.add('active');
      toggleMobileSidebar(false);
    }

    function closeCategoryModal() {
      document.getElementById('categoryModal').classList.remove('active');
    }

    function saveCategory() {
      const editId = document.getElementById('editCategoryId').value;
      const name = document.getElementById('newCategoryName').value.trim();
      const desc = document.getElementById('newCategoryDesc').value.trim();
      const icon = document.getElementById('newCategoryIcon').value;

      if (!name) {
        alert('请输入板块名称！');
        return;
      }

      if (editId) {
        // 编辑已有板块（包括基础板块）
        const cat = state.categories.find(c => c.id === editId);
        if (cat) {
          cat.name = name;
          cat.desc = desc;
          cat.icon = icon;
          cat.updatedAt = new Date().toISOString();
          showToast(`板块「${name}」已更新！`);
        }
      } else {
        // 新建板块
        const newCat = {
          id: 'cat-' + Date.now(),
          name,
          desc,
          icon,
          updatedAt: new Date().toISOString()
        };
        state.categories.push(newCat);
        showToast(`板块「${name}」已创建！`);
      }

      saveState();
      closeCategoryModal();
      if (editId) {
        selectCategory(editId);
      } else {
        selectCategory(state.categories[state.categories.length - 1].id);
      }
      renderManageCategoriesList();
    }

    // 删除板块（支持任意板块，包括预设板块）
    function deleteCategory(event, catId) {
      if (event) event.stopPropagation();

      const cat = state.categories.find(c => c.id === catId);
      if (!cat) return;

      const linkedNotes = state.notes.filter(n => n.categoryId === catId);
      let confirmMsg = `确定要删除板块「${cat.name}」吗？`;
      if (linkedNotes.length > 0) {
        confirmMsg += `\n该板块下包含 ${linkedNotes.length} 篇笔记，删除后这些笔记将自动保留在「全部知识笔记」中（不会被丢弃）。`;
      }

      if (!confirm(confirmMsg)) return;

      // 寻找一个现存的替补板块，或者重置为空/通用
      const remainingCats = state.categories.filter(c => c.id !== catId);
      const fallbackCatId = remainingCats[0]?.id || 'general';

      // 将该板块下的笔记平滑迁移，确保内容永远不丢失
      if (linkedNotes.length > 0) {
        state.notes.forEach(n => {
          if (n.categoryId === catId) {
            n.categoryId = fallbackCatId;
          }
        });
      }

      // 移除板块并写入板块删除黑名单，防止云同步时复活预设板块
      state.categories = remainingCats;
      saveDeletedCategoryIds([...getDeletedCategoryIds(), catId]);

      // 无论是否正在查看被删除板块，都必须先持久化并同步云端
      saveState();

      // 如果当前正处于被删除的板块视图，重置到全部笔记
      if (state.currentCategory === catId) {
        selectCategory('all');
      } else {
        renderNotes();
      }

      showToast(`板块「${cat.name}」已成功删除`);
      renderManageCategoriesList(); // 联动刷新管理弹窗
    }

    // 板块管理面板交互
    function openManageCategoriesModal() {
      renderManageCategoriesList();
      document.getElementById('manageCategoriesModal').classList.add('active');
      toggleMobileSidebar(false);
    }

    function closeManageCategoriesModal() {
      document.getElementById('manageCategoriesModal').classList.remove('active');
    }

    function renderManageCategoriesList() {
      const container = document.getElementById('manageCategoriesList');
      if (!container) return;
      container.innerHTML = '';

      state.categories.forEach(cat => {
        const count = state.notes.filter(n => n.categoryId === cat.id).length;

        const row = document.createElement('div');
        row.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:var(--bg-input); border-radius:var(--radius-md); border:1px solid var(--border-subtle);';

        const actionButtons = `
          <div style="display:flex; gap:6px; align-items:center;">
            <button class="btn-outline" style="padding:4px 8px; font-size:0.78rem;" onclick="editCategory(event, '${cat.id}'); closeManageCategoriesModal();">
              <i class="fa-solid fa-pen"></i> 修改
            </button>
            <button class="btn-outline" style="color:#EF4444; border-color:rgba(239,68,68,0.3); padding:4px 8px; font-size:0.78rem;" onclick="deleteCategory(event, '${cat.id}')">
              <i class="fa-solid fa-trash-can"></i> 删除
            </button>
          </div>
        `;

        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:10px; flex:1; min-width:0;">
            <i class="fa-solid ${cat.icon || 'fa-folder'}" style="color:var(--accent-primary); width:18px; flex-shrink:0;"></i>
            <div style="min-width:0; flex:1;">
              <div style="font-size:0.88rem; font-weight:600; color:var(--text-main); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(cat.name)}</div>
              <div style="font-size:0.72rem; color:var(--text-dim);">${count} 篇笔记${cat.desc ? ' · ' + escapeHtml(cat.desc) : ''}</div>
            </div>
          </div>
          ${actionButtons}
        `;
        container.appendChild(row);
      });
    }
