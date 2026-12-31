// 笔记卡片浏览、增删改查、置顶、标签过滤与颜色体系
function extractFirstImage(md) {
  if (!md) return '';
  const match = String(md).match(/!\[[^\]]*\]\(([^)]+)\)/);
  return match ? match[1].trim() : '';
}

function togglePinNote(event, noteId) {
  if (event) event.stopPropagation();
  const note = state.notes.find(n => n.id === noteId);
  if (!note) return;

  if (note.pinned) {
    note.pinned = false;
    delete note.pinnedAt;
    showToast('已取消置顶');
  } else {
    const pinnedCount = state.notes.filter(n => n.pinned).length;
    const limit = typeof MAX_PINNED !== 'undefined' ? MAX_PINNED : 6;
    if (pinnedCount >= limit) {
      showToast(`最多可置顶 ${limit} 篇常用笔记，请先取消一篇`);
      return;
    }
    note.pinned = true;
    note.pinnedAt = new Date().toISOString();
    showToast('已置顶到首页常用区');
  }

  note.updatedAt = new Date().toISOString();
  saveState();
  renderNotes();
}

function renderNotes() {
      const grid = document.getElementById('notesGrid');
      const empty = document.getElementById('emptyState');
      grid.innerHTML = '';

      if (typeof renderDashboard === 'function') {
        renderDashboard();
      }

      let filtered = presenting27()?state.notes.filter(n=>n.id!=='note-trial-lesson-sop'):state.notes;
      if (state.currentCategory !== 'all') {
        filtered = filtered.filter(n => n.categoryId === state.currentCategory);
      }
      if (state.activeTag) {
        filtered = filtered.filter(n => n.tags && n.tags.includes(state.activeTag));
      }
      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase();
        filtered = filtered.filter(n => 
          n.title.toLowerCase().includes(q) || 
          n.content.toLowerCase().includes(q) ||
          (n.tags && n.tags.some(t => t.toLowerCase().includes(q)))
        );
      }

      renderTagsBar(filtered);
      mobileCategories();

      if (filtered.length === 0) {
        empty.style.display = 'block';
      } else {
        empty.style.display = 'none';
        filtered.forEach(note => {
          const cat = state.categories.find(c => c.id === note.categoryId) || { name: '通用' };
          const card = document.createElement('div');
          card.className = `note-card ${note.id==='note-trial-lesson-sop'?'internal27':''} ${note.colorClass || ''}${note.pinned ? ' is-pinned' : ''}`;
          card.onclick = (e) => {
            if (e.target.closest('.card-actions')) return;
            openDetailModal(note.id);
          };

          const plainSnippet = toPlainText(note.content, 100);
          const coverImg = extractFirstImage(note.content);
          const thumbHtml = coverImg
            ? `<div class="card-cover-wrap"><img class="card-cover" src="${escapeHtml(coverImg)}" alt="${escapeHtml(note.title)}" loading="lazy"></div>`
            : '';

          card.innerHTML = `
            <div class="card-meta-top">
              <span class="card-category-badge">${escapeHtml(cat.name)}</span>
              <span class="card-date">${note.date}</span>
            </div>
            <div class="card-title">${escapeHtml(note.title)}</div>
            ${thumbHtml}
            <div class="card-snippet">${escapeHtml(plainSnippet)}${plainSnippet.length >= 100 ? '…' : ''}</div>
            <div class="card-footer">
              <div class="card-tags">
                ${(note.tags || []).slice(0, 4).map(t => `<span class="card-tag">#${escapeHtml(t)}</span>`).join('')}
              </div>
              <div class="card-actions">
                <button class="btn-action-icon ${note.pinned ? 'pinned-active' : ''}" title="${note.pinned ? '取消置顶' : '置顶到首页常用'}" onclick="togglePinNote(event, '${note.id}')">
                  <i class="fa-solid fa-thumbtack"></i>
                </button>
                <div class="card-color-menu-btn" style="position:relative;">
                  <button class="btn-action-icon" title="更换卡片颜色" onclick="toggleCardColorMenu(event, '${note.id}')">
                    <i class="fa-solid fa-palette"></i>
                  </button>
                  <div class="card-color-popover" id="colorPopover_${note.id}">
                    <span class="popover-color-dot" style="background:#6366F1;" title="默认靛蓝" onclick="quickSetCardColor(event, '${note.id}', '')"></span>
                    <span class="popover-color-dot" style="background:#10B981;" title="翡翠绿" onclick="quickSetCardColor(event, '${note.id}', 'color-emerald')"></span>
                    <span class="popover-color-dot" style="background:#3B82F6;" title="海湾蓝" onclick="quickSetCardColor(event, '${note.id}', 'color-blue')"></span>
                    <span class="popover-color-dot" style="background:#F59E0B;" title="暖金琥珀" onclick="quickSetCardColor(event, '${note.id}', 'color-amber')"></span>
                    <span class="popover-color-dot" style="background:#F43F5E;" title="玫瑰绯红" onclick="quickSetCardColor(event, '${note.id}', 'color-rose')"></span>
                    <span class="popover-color-dot" style="background:#8B5CF6;" title="香芋紫" onclick="quickSetCardColor(event, '${note.id}', 'color-purple')"></span>
                    <span class="popover-color-dot" style="background:#06B6D4;" title="清透青蓝" onclick="quickSetCardColor(event, '${note.id}', 'color-cyan')"></span>
                  </div>
                </div>
                <button class="btn-action-icon" title="编辑笔记" onclick="editNote('${note.id}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-action-icon" title="删除笔记" onclick="deleteNote('${note.id}')"><i class="fa-solid fa-trash-can"></i></button>
              </div>
            </div>
          `;
          grid.appendChild(card);
        });
      }
      FamilyDesk.suggest();
    }

    function renderTagsBar(currentNotes) {
      const bar = document.getElementById('tagFilterBar');
      bar.innerHTML = '';

      const tagsSet = new Set();
      const sourceNotes = state.currentCategory === 'all' 
        ? state.notes 
        : state.notes.filter(n => n.categoryId === state.currentCategory);

      sourceNotes.forEach(n => {
        if (n.tags) n.tags.forEach(t => tagsSet.add(t));
      });

      if (tagsSet.size === 0) {
        bar.style.display = 'none';
        return;
      }
      bar.style.display = 'flex';

      const allTagPill = document.createElement('span');
      allTagPill.className = `tag-pill ${state.activeTag === '' ? 'active' : ''}`;
      allTagPill.innerText = '全部标签';
      allTagPill.onclick = () => filterByTag('');
      bar.appendChild(allTagPill);

      tagsSet.forEach(tag => {
        const pill = document.createElement('span');
        pill.className = `tag-pill ${state.activeTag === tag ? 'active' : ''}`;
        pill.innerText = `# ${tag}`;
        pill.onclick = () => filterByTag(tag);
        bar.appendChild(pill);
      });
    }

    function filterByTag(tag) {
      state.activeTag = tag;
      renderNotes();
    }

    function syncSearchBarContext(view) {
      const searchEl = document.getElementById('searchInput');
      if (!searchEl) return;
      if (view === 'prep') {
        searchEl.placeholder = '搜索班级、校区或课头...';
        searchEl.value = (typeof prepState !== 'undefined' && prepState.searchQuery) ? prepState.searchQuery : '';
      } else if (view === 'todo') {
        searchEl.placeholder = '搜索待办标题或执行备注...';
        searchEl.value = (typeof todoState !== 'undefined' && todoState.searchQuery) ? todoState.searchQuery : '';
      } else {
        searchEl.placeholder = '搜索标题或标签...';
        searchEl.value = state.searchQuery || '';
      }
    }

    function resetFilters() {
      if(PrimaryHub.active()){PrimaryHub.select(0);return;}
      const searchEl = document.getElementById('searchInput');
      if (typeof isPrepViewActive === 'function' && isPrepViewActive()) {
        prepState.searchQuery = '';
        prepState.termFilter = 'all';
        if (searchEl) searchEl.value = '';
        renderCoursesGrid();
        showToast('已重置课表搜索与学期筛选');
        return;
      }
      if (typeof isTodoViewActive === 'function' && isTodoViewActive()) {
        todoState.searchQuery = '';
        todoState.selectedDate = '';
        todoState.filter = 'active';
        if (searchEl) searchEl.value = '';
        renderTodoCalendar();
        renderTodoListSection();
        showToast('已重置日程搜索与筛选');
        return;
      }
      state.activeTag = '';
      state.searchQuery = '';
      if (searchEl) searchEl.value = '';
      renderNotes();
      showToast('已重置搜索与标签筛选');
    }

    function handleSearch() {
      if(PrimaryHub.active()){PrimaryHub.render();return;}
      const val = document.getElementById('searchInput').value;
      if (typeof isPrepViewActive === 'function' && isPrepViewActive()) {
        prepState.searchQuery = val;
        renderCoursesGrid();
        return;
      }
      if (typeof isTodoViewActive === 'function' && isTodoViewActive()) {
        todoState.searchQuery = val;
        renderTodoListSection();
        return;
      }
      if (typeof isHomeViewActive === 'function' && isHomeViewActive() && val.trim()) {
        state.searchQuery = val;
        selectCategory('all');
        return;
      }
      state.searchQuery = val;
      renderNotes();
    }

    
    // ==========================================
    // 🎨 笔记卡片颜色体系与交互逻辑
    // ==========================================
    function selectModalColor(colorClass) {
      document.getElementById('noteColorInput').value = colorClass;
      document.querySelectorAll('#noteColorPicker .color-dot-opt').forEach(dot => {
        if (dot.getAttribute('data-color') === colorClass) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    function toggleCardColorMenu(event, noteId) {
      event.stopPropagation();
      // 关闭其他已经打开的 popover
      document.querySelectorAll('.card-color-popover').forEach(p => {
        if (p.id !== 'colorPopover_' + noteId) p.classList.remove('show');
      });
      const popover = document.getElementById('colorPopover_' + noteId);
      if (popover) {
        popover.classList.toggle('show');
      }
    }

    // 点击空白处关闭调色浮层
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.card-color-menu-btn')) {
        document.querySelectorAll('.card-color-popover').forEach(p => p.classList.remove('show'));
      }
    });

    // 快捷一键更换卡片颜色（即时生效并同步云端）
    function quickSetCardColor(event, noteId, colorClass) {
      event.stopPropagation();
      const note = state.notes.find(n => n.id === noteId);
      if (!note) return;
      note.colorClass = colorClass;
      note.updatedAt = new Date().toISOString();
      saveState();
      renderNotes();
      showToast('卡片主题色已更换');
    }

// 笔记弹窗控制
    function openNoteModal(editId = null) {
      const modal = document.getElementById('noteModal');
      const titleEl = document.getElementById('noteModalTitle');
      document.getElementById('editNoteId').value = editId || '';

      switchEditorTab('edit');

      if (editId) {
        titleEl.innerText = '编辑专业成长笔记';
        const note = state.notes.find(n => n.id === editId);
        if (note) {
          document.getElementById('noteCategorySelect').value = note.categoryId;
          document.getElementById('noteTagsInput').value = (note.tags || []).join(', ');
          document.getElementById('noteTitleInput').value = note.title;
          document.getElementById('noteContentInput').value = note.content;
          selectModalColor(note.colorClass || '');
        }
      } else {
        titleEl.innerText = '新增专业成长笔记';
        document.getElementById('noteCategorySelect').value = state.currentCategory !== 'all' ? state.currentCategory : (state.categories[0]?.id || '');
        document.getElementById('noteTagsInput').value = '';
        document.getElementById('noteTitleInput').value = '';
        document.getElementById('noteContentInput').value = '';
        selectModalColor('');
      }
      modal.classList.add('active');
    }

    function closeNoteModal() {
      document.getElementById('noteModal').classList.remove('active');
    }

    function editNote(id) {
      openNoteModal(id);
    }

    function deleteNote(id) {
      if (confirm('确定要删除这篇笔记吗？删除后无法撤销。')) {
        // 记录删除黑名单，永久防止刷新或云端拉取时被重新注入复活
        saveDeletedNoteIds([...getDeletedNoteIds(), id]);

        state.notes = state.notes.filter(n => n.id !== id);
        saveState();
        renderNotes();
        showToast('笔记已成功删除');
      }
    }

    function saveNote() {
      const editId = document.getElementById('editNoteId').value;
      const categoryId = document.getElementById('noteCategorySelect').value;
      const title = document.getElementById('noteTitleInput').value.trim();
      const content = document.getElementById('noteContentInput').value.trim();
      const tagsRaw = document.getElementById('noteTagsInput').value;

      if (!title || !content) {
        alert('请填写笔记标题和正文！');
        return;
      }

      const tags = tagsRaw.split(/[,，、 ]/).map(t => t.trim()).filter(Boolean);
      const colorClass = document.getElementById('noteColorInput').value || '';
      const todayStr = getLocalDateStr();
      const nowIso = new Date().toISOString();

      if (editId) {
        const note = state.notes.find(n => n.id === editId);
        if (note) {
          note.categoryId = categoryId || 'general';
          note.title = title;
          note.content = content;
          note.tags = tags;
          note.colorClass = colorClass;
          note.updatedAt = nowIso;
          showToast('笔记已更新');
        }
      } else {
        const newNote = {
          id: 'note-' + Date.now(),
          categoryId: categoryId || 'general',
          title,
          content,
          tags,
          colorClass,
          date: todayStr,
          updatedAt: nowIso
        };
        state.notes.unshift(newNote);
        showToast('新笔记已成功保存');
      }

      saveState();
      renderNotes();
      closeNoteModal();
    }

    function switchEditorTab(tab) {
      const tabEdit = document.getElementById('tabEdit');
      const tabPrev = document.getElementById('tabPreview');
      const toolbar = document.getElementById('editorToolbar');
      const txt = document.getElementById('noteContentInput');
      const prev = document.getElementById('notePreviewPane');

      if (tab === 'edit') {
        tabEdit.classList.add('active');
        tabPrev.classList.remove('active');
        if (toolbar) toolbar.style.display = 'flex';
        txt.style.display = 'block';
        prev.style.display = 'none';
      } else {
        tabPrev.classList.add('active');
        tabEdit.classList.remove('active');
        if (toolbar) toolbar.style.display = 'none';
        txt.style.display = 'none';
        prev.style.display = 'block';
        updateMarkdownPreview();
      }
    }

    function bindMarkdownImagesLightbox(container) {
      if (!container) return;
      container.querySelectorAll('img').forEach(img => {
        img.title = img.title || '点击查看大图';
        img.onclick = (e) => {
          e.stopPropagation();
          if (typeof openAppLightbox === 'function') {
            openAppLightbox(img.getAttribute('src'));
          }
        };
      });
    }

function updateMarkdownPreview() {
      const md = document.getElementById('noteContentInput').value;
      const pane = document.getElementById('notePreviewPane');
      pane.innerHTML = renderMD(md || '暂无内容');
      bindMarkdownImagesLightbox(pane);
    }

    function openDetailModal(noteId) {
      if(noteId==='note-trial-lesson-sop' && presenting27()) return;
      const note = state.notes.find(n => n.id === noteId);
      if (!note) return;

      const cat = state.categories.find(c => c.id === note.categoryId) || { name: '通用' };
      document.getElementById('detailTitle').innerText = note.title;
      document.getElementById('detailCategoryBadge').innerText = cat.name;
      document.getElementById('detailDate').innerHTML = `<i class="fa-regular fa-clock"></i> ${note.date}`;

      const tagsDiv = document.getElementById('detailTags');
      tagsDiv.innerHTML = (note.tags || []).map(t => `<span class="card-tag">#${escapeHtml(t)}</span>`).join('');

      const detailPane = document.getElementById('detailContentPane');
      document.getElementById('detailModal').classList.toggle('internal27',noteId==='note-trial-lesson-sop');
      detailPane.innerHTML = renderMD(note.content);
      if(noteId==='note-trial-lesson-sop'){
        const box=document.createElement('div');
        box.className='quick27';
        const old=note.content.includes('26春')||!note.content.includes('27 寒春');
        if(old)box.textContent='已保存的文字可能来自旧版，请核对后再使用。';
        const btn=document.createElement('button');
        btn.className='btn-primary';btn.textContent='打开 27 寒春现场问答';btn.onclick=()=>open27();
        box.appendChild(btn);detailPane.prepend(box);
      }
      bindMarkdownImagesLightbox(detailPane);

      const copyBtn = document.getElementById('btnCopyDetailText');
      if (copyBtn) {
        copyBtn.onclick = async () => {
          const cleanText = `${note.title}\n\n${markdownToCleanText(note.content)}`;
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(cleanText);
            } else {
              const ta = document.createElement('textarea');
              ta.value = cleanText;
              document.body.appendChild(ta);
              ta.select();
              document.execCommand('copy');
              ta.remove();
            }
            showToast('已复制纯净文案，可直接粘贴到微信！');
          } catch (e) {
            showToast('复制失败，请手动选中复制');
          }
        };
      }

      const pinBtn = document.getElementById('btnPinFromDetail');
      if (pinBtn) {
        const updateDetailPinUI = () => {
          pinBtn.innerHTML = note.pinned
            ? '<i class="fa-solid fa-thumbtack"></i> 已置顶'
            : '<i class="fa-solid fa-thumbtack"></i> 置顶';
          pinBtn.classList.toggle('is-pinned-btn', !!note.pinned);
        };
        updateDetailPinUI();
        pinBtn.onclick = (e) => {
          togglePinNote(e, note.id);
          updateDetailPinUI();
        };
      }

      document.getElementById('btnEditFromDetail').onclick = () => {
        closeDetailModal();
        openNoteModal(note.id);
      };

      document.getElementById('btnDeleteFromDetail').onclick = () => {
        closeDetailModal();
        deleteNote(note.id);
      };

      document.getElementById('detailModal').classList.add('active');
      if (typeof pushViewHistory === 'function' && typeof getCurrentActiveViewName === 'function') {
        pushViewHistory(getCurrentActiveViewName(), 'detail');
      }
    }

    function closeDetailModal() {
      document.getElementById('detailModal').classList.remove('active');
    }
