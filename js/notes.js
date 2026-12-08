// 笔记卡片浏览、增删改查、标签过滤与颜色体系
function renderNotes() {
      const grid = document.getElementById('notesGrid');
      const empty = document.getElementById('emptyState');
      grid.innerHTML = '';

      let filtered = state.notes;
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

      if (filtered.length === 0) {
        empty.style.display = 'block';
      } else {
        empty.style.display = 'none';
        filtered.forEach(note => {
          const cat = state.categories.find(c => c.id === note.categoryId) || { name: '通用' };
          const card = document.createElement('div');
          card.className = `note-card ${note.colorClass || ''}`;
          card.onclick = (e) => {
            if (e.target.closest('.card-actions')) return;
            openDetailModal(note.id);
          };

          const plainSnippet = note.content.replace(/#|\*|`|>|\[|\]/g, '').slice(0, 110);

          card.innerHTML = `
            <div class="card-meta-top">
              <span class="card-category-badge">${escapeHtml(cat.name)}</span>
              <span class="card-date">${note.date}</span>
            </div>
            <div class="card-title">${escapeHtml(note.title)}</div>
            <div class="card-snippet">${escapeHtml(plainSnippet)}...</div>
            <div class="card-footer">
              <div class="card-tags">
                ${(note.tags || []).map(t => `<span class="card-tag">#${escapeHtml(t)}</span>`).join('')}
              </div>
              <div class="card-actions">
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

    function handleSearch() {
      state.searchQuery = document.getElementById('searchInput').value;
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
        let deletedIds = [];
        try {
          deletedIds = JSON.parse(localStorage.getItem('edugrow_deleted_notes') || '[]');
        } catch(e) {}
        if (!deletedIds.includes(id)) {
          deletedIds.push(id);
          localStorage.setItem('edugrow_deleted_notes', JSON.stringify(deletedIds));
        }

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
      const todayStr = new Date().toISOString().split('T')[0];

      if (editId) {
        const note = state.notes.find(n => n.id === editId);
        if (note) {
          note.categoryId = categoryId;
          note.title = title;
          note.content = content;
          note.tags = tags;
          note.colorClass = colorClass;
          showToast('笔记已更新');
        }
      } else {
        const newNote = {
          id: 'note-' + Date.now(),
          categoryId,
          title,
          content,
          tags,
          colorClass,
          date: todayStr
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
      const txt = document.getElementById('noteContentInput');
      const prev = document.getElementById('notePreviewPane');

      if (tab === 'edit') {
        tabEdit.classList.add('active');
        tabPrev.classList.remove('active');
        txt.style.display = 'block';
        prev.style.display = 'none';
      } else {
        tabPrev.classList.add('active');
        tabEdit.classList.remove('active');
        txt.style.display = 'none';
        prev.style.display = 'block';
        updateMarkdownPreview();
      }
    }

function updateMarkdownPreview() {
      const md = document.getElementById('noteContentInput').value;
      document.getElementById('notePreviewPane').innerHTML = marked.parse(md || '*暂无内容*');
    }

    function openDetailModal(noteId) {
      const note = state.notes.find(n => n.id === noteId);
      if (!note) return;

      const cat = state.categories.find(c => c.id === note.categoryId) || { name: '通用' };
      document.getElementById('detailTitle').innerText = note.title;
      document.getElementById('detailCategoryBadge').innerText = cat.name;
      document.getElementById('detailDate').innerHTML = `<i class="fa-regular fa-clock"></i> ${note.date}`;

      const tagsDiv = document.getElementById('detailTags');
      tagsDiv.innerHTML = (note.tags || []).map(t => `<span class="card-tag">#${escapeHtml(t)}</span>`).join('');

      document.getElementById('detailContentPane').innerHTML = marked.parse(note.content);

      document.getElementById('btnEditFromDetail').onclick = () => {
        closeDetailModal();
        openNoteModal(note.id);
      };

      document.getElementById('btnDeleteFromDetail').onclick = () => {
        closeDetailModal();
        deleteNote(note.id);
      };

      document.getElementById('detailModal').classList.add('active');
    }

    function closeDetailModal() {
      document.getElementById('detailModal').classList.remove('active');
    }
