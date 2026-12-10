// 日程待办（To Do）模块：交互式 DDL 日历、最优先事项大提醒、优先级、资料链接与执行备注
const TODO_STORAGE_KEY = 'edugrow_todo_state';

const PRIORITY_META = {
  high: { label: '高优先级', short: '高', rank: 0, color: '#F43F5E' },
  medium: { label: '中优先级', short: '中', rank: 1, color: '#F59E0B' },
  low: { label: '低优先级', short: '低', rank: 2, color: '#3B82F6' }
};

let todoState = {
  items: [],
  filter: 'active', // active | all | overdue | today | done
  searchQuery: '',
  selectedDate: '', // YYYY-MM-DD when user clicks a calendar day
  calendarYear: new Date().getFullYear(),
  calendarMonth: new Date().getMonth(), // 0-11
  updatedAt: ''
};

function createDefaultTodoState() {
  const now = new Date();
  return {
    items: [],
    filter: 'active',
    selectedDate: '',
    calendarYear: now.getFullYear(),
    calendarMonth: now.getMonth(),
    updatedAt: ''
  };
}

function initTodoData() {
  const saved = safeParseStorage(TODO_STORAGE_KEY, null);
  const defaults = createDefaultTodoState();
  if (saved && typeof saved === 'object') {
    todoState = {
      items: Array.isArray(saved.items) ? saved.items : [],
      filter: saved.filter || 'active',
      selectedDate: '',
      calendarYear: defaults.calendarYear,
      calendarMonth: defaults.calendarMonth,
      updatedAt: saved.updatedAt || ''
    };
  } else {
    todoState = defaults;
  }
  updateTodoNavBadge();
}

function saveTodoState(skipCloudPush = false) {
  todoState.updatedAt = new Date().toISOString();
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify({
    items: todoState.items,
    filter: todoState.filter,
    updatedAt: todoState.updatedAt
  }));
  updateTodoNavBadge();
  if (isTodoViewActive()) {
    renderTodoView();
  }
  if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
    pushDataToCloud();
  }
}

function isTodoViewActive() {
  const el = document.getElementById('todoView');
  return !!(el && el.style.display !== 'none');
}

function openTodoView() {
  const homeView = document.getElementById('homeView');
  const notesView = document.getElementById('notesView');
  const prepView = document.getElementById('prepView');
  const todoView = document.getElementById('todoView');
  if (homeView) homeView.style.display = 'none';
  if (notesView) notesView.style.display = 'none';
  if (prepView) prepView.style.display = 'none';
  if (todoView) todoView.style.display = 'flex';

  try {
    localStorage.setItem('edugrow_active_view', 'todo');
    if (window.location.hash !== '#todo' && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#todo');
    }
  } catch (e) {}

  document.querySelectorAll('.sidebar .nav-item').forEach(el => el.classList.remove('active'));
  const navTodo = document.getElementById('navItemTodo');
  if (navTodo) navTodo.classList.add('active');

  renderTodoView();
  if (typeof syncSearchBarContext === 'function') syncSearchBarContext('todo');
  toggleMobileSidebar(false);
}

// ==========================================
// ⏳ DDL 剩余天数计算与优先级排序
// ==========================================
function getDayDiffFromToday(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return null;
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetMid = new Date(y, m - 1, d);
  return Math.round((targetMid.getTime() - todayMid.getTime()) / 86400000);
}

function getDdlBadgeInfo(dateStr, timeStr, done) {
  if (!dateStr) {
    return { text: '无截止日期', cls: 'none', diff: null };
  }
  const diff = getDayDiffFromToday(dateStr);
  if (done) {
    return { text: `${dateStr}${timeStr ? ' ' + timeStr : ''}`, cls: 'done', diff };
  }
  if (diff < 0) {
    return { text: `已逾期 ${Math.abs(diff)} 天`, cls: 'overdue', diff };
  }
  if (diff === 0) {
    return { text: timeStr ? `今天 ${timeStr} 截止` : '今天截止', cls: 'today', diff };
  }
  if (diff === 1) {
    return { text: timeStr ? `明天 ${timeStr} 截止` : '还剩 1 天（明天）', cls: 'soon', diff };
  }
  if (diff <= 3) {
    return { text: `还剩 ${diff} 天`, cls: 'soon', diff };
  }
  return { text: `还剩 ${diff} 天`, cls: 'normal', diff };
}

function sortTodoItems(items) {
  return [...items].sort((a, b) => {
    // 未完成在前，已完成在后
    if (!!a.done !== !!b.done) return a.done ? 1 : -1;
    // 按 DDL 紧急度：有 DDL 的优先于无 DDL，越早越靠前
    const hasA = !!a.ddlDate;
    const hasB = !!b.ddlDate;
    if (hasA !== hasB) return hasA ? -1 : 1;
    if (hasA && hasB) {
      const cmpDate = `${a.ddlDate} ${a.ddlTime || '23:59'}`.localeCompare(`${b.ddlDate} ${b.ddlTime || '23:59'}`);
      if (cmpDate !== 0) return cmpDate;
    }
    // 同日按优先级 高 > 中 > 低
    const rankA = (PRIORITY_META[a.priority] || PRIORITY_META.medium).rank;
    const rankB = (PRIORITY_META[b.priority] || PRIORITY_META.medium).rank;
    if (rankA !== rankB) return rankA - rankB;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
}

function getTopPriorityTodo() {
  const active = todoState.items.filter(i => !i.done);
  if (active.length === 0) return null;
  // 最先做的一件事：已逾期/今日优先，其次 3 天内按 DDL+高优，其余按优先级+DDL
  return [...active].sort((a, b) => {
    const diffA = getDayDiffFromToday(a.ddlDate);
    const diffB = getDayDiffFromToday(b.ddlDate);
    const urgentA = diffA !== null && diffA <= 1 ? 0 : (diffA !== null && diffA <= 3 ? 1 : 2);
    const urgentB = diffB !== null && diffB <= 1 ? 0 : (diffB !== null && diffB <= 3 ? 1 : 2);
    if (urgentA !== urgentB) return urgentA - urgentB;
    if (diffA !== null && diffB !== null && diffA !== diffB) return diffA - diffB;
    const rankA = (PRIORITY_META[a.priority] || PRIORITY_META.medium).rank;
    const rankB = (PRIORITY_META[b.priority] || PRIORITY_META.medium).rank;
    if (rankA !== rankB) return rankA - rankB;
    if (diffA !== null && diffB === null) return -1;
    if (diffA === null && diffB !== null) return 1;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  })[0];
}

function updateTodoNavBadge() {
  const badge = document.getElementById('badge-todo-count');
  if (!badge) return;
  const activeCount = todoState.items.filter(i => !i.done).length;
  const overdueCount = todoState.items.filter(i => !i.done && i.ddlDate && getDayDiffFromToday(i.ddlDate) < 0).length;
  if (overdueCount > 0) {
    badge.innerText = `${overdueCount}逾期`;
  } else {
    badge.innerText = String(activeCount);
  }
}

// ==========================================
// 🎨 渲染 To Do 主页面
// ==========================================
function renderTodoView() {
  renderTodoSpotlight();
  renderTodoCalendar();
  renderTodoListSection();
}

// ① 顶部大提醒卡片：接下来最先做的一件事
function renderTodoSpotlight() {
  const box = document.getElementById('todoSpotlightCard');
  if (!box) return;

  const top = getTopPriorityTodo();
  if (!top) {
    box.innerHTML = `
      <div class="todo-spotlight-empty">
        <div class="todo-spotlight-icon"><i class="fa-solid fa-circle-check"></i></div>
        <div class="todo-spotlight-empty-text">
          <h3>当前没有待办事项，轻松一下吧</h3>
          <p>点击右侧添加待办，标记好 DDL、优先级、资料链接和执行备注，这里会自动置顶提醒你接下来最先要做的事。</p>
        </div>
        <button type="button" class="btn-primary" onclick="openTodoModal()"><i class="fa-solid fa-plus"></i> 新建待办</button>
      </div>`;
    return;
  }

  const pMeta = PRIORITY_META[top.priority] || PRIORITY_META.medium;
  const ddl = getDdlBadgeInfo(top.ddlDate, top.ddlTime, false);
  const safeUrl = typeof sanitizeExternalUrl === 'function' ? sanitizeExternalUrl(top.link) : '';

  box.innerHTML = `
    <div class="todo-spot-top">
      <div class="todo-spot-badges">
        <span class="todo-spot-label"><i class="fa-solid fa-bolt"></i> 接下来最先做的一件事</span>
        <span class="todo-ddl-badge ${ddl.cls}"><i class="fa-regular fa-clock"></i> ${escapeHtml(ddl.text)}</span>
        <span class="todo-priority-badge ${top.priority || 'medium'}">${pMeta.label}</span>
      </div>
      <div class="todo-spot-actions">
        <button type="button" class="btn-primary" onclick="toggleTodoDone('${top.id}')"><i class="fa-solid fa-check"></i> 标记完成</button>
        <button type="button" class="btn-outline" onclick="openTodoModal('${top.id}')"><i class="fa-solid fa-pen"></i> 编辑</button>
      </div>
    </div>

    <div class="todo-spot-main">
      <h2 class="todo-spot-title">${escapeHtml(top.title)}</h2>
      ${top.ddlDate ? `<div class="todo-spot-date"><i class="fa-regular fa-calendar"></i> 截止时间：${escapeHtml(top.ddlDate)}${top.ddlTime ? ' ' + escapeHtml(top.ddlTime) : ''}</div>` : ''}
      ${top.note ? `
        <div class="todo-spot-note">
          <i class="fa-solid fa-list-ol"></i>
          <div><strong>怎么做 / 备注：</strong>${escapeHtml(top.note).replace(/\n/g, '<br>')}</div>
        </div>` : ''}
      ${safeUrl ? `
        <div class="todo-spot-link-row">
          <a class="btn-prep-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> 打开关联资料链接
          </a>
        </div>` : ''}
    </div>
  `;
}

// ② 交互式 DDL 月历
function changeTodoCalendarMonth(delta) {
  let y = todoState.calendarYear;
  let m = todoState.calendarMonth + delta;
  if (m < 0) { m = 11; y -= 1; }
  if (m > 11) { m = 0; y += 1; }
  todoState.calendarYear = y;
  todoState.calendarMonth = m;
  renderTodoCalendar();
}

function goTodoCalendarToday() {
  const now = new Date();
  todoState.calendarYear = now.getFullYear();
  todoState.calendarMonth = now.getMonth();
  todoState.selectedDate = '';
  renderTodoCalendar();
  renderTodoListSection();
}

function selectTodoCalendarDate(dateStr) {
  todoState.selectedDate = todoState.selectedDate === dateStr ? '' : dateStr;
  renderTodoCalendar();
  renderTodoListSection();
}

function renderTodoCalendar() {
  const box = document.getElementById('todoCalendarCard');
  if (!box) return;

  const y = todoState.calendarYear;
  const m = todoState.calendarMonth;
  const todayStr = getLocalDateStr();
  const firstDay = new Date(y, m, 1);
  const startDow = firstDay.getDay(); // 0=日..6=六
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  // 按日期聚合所有待办
  const byDate = new Map();
  todoState.items.forEach(item => {
    if (!item.ddlDate) return;
    if (!byDate.has(item.ddlDate)) byDate.set(item.ddlDate, []);
    byDate.get(item.ddlDate).push(item);
  });

  const pad = n => String(n).padStart(2, '0');
  const cells = [];
  for (let i = 0; i < startDow; i++) {
    cells.push('<div class="todo-cal-cell empty"></div>');
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${y}-${pad(m + 1)}-${pad(day)}`;
    const dayItems = byDate.get(dateStr) || [];
    const activeItems = dayItems.filter(i => !i.done);
    const isToday = dateStr === todayStr;
    const isSelected = todoState.selectedDate === dateStr;
    const hasOverdue = activeItems.some(i => getDayDiffFromToday(i.ddlDate) < 0);

    // 最多显示 3 个优先级圆点
    const dots = dayItems.slice(0, 3).map(it => {
      const color = it.done ? 'var(--text-dim)' : (PRIORITY_META[it.priority] || PRIORITY_META.medium).color;
      return `<span class="todo-cal-dot" style="background:${color};"></span>`;
    }).join('');

    cells.push(`
      <button type="button" class="todo-cal-cell ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${hasOverdue ? 'has-overdue' : ''} ${dayItems.length ? 'has-items' : ''}" onclick="selectTodoCalendarDate('${dateStr}')">
        <span class="todo-cal-num">${day}</span>
        <span class="todo-cal-dots">${dots}</span>
      </button>`);
  }

  const selectedInfo = todoState.selectedDate
    ? `<div class="todo-cal-selected-bar">
        <span>已筛选：<strong>${todoState.selectedDate}</strong>（${(byDate.get(todoState.selectedDate) || []).length} 项）</span>
        <div class="todo-cal-selected-btns">
          <button type="button" class="btn-text-link" onclick="openTodoModal(null, '${todoState.selectedDate}')"><i class="fa-solid fa-plus"></i> 该日新增</button>
          <button type="button" class="btn-text-link" onclick="selectTodoCalendarDate('${todoState.selectedDate}')">取消筛选</button>
        </div>
      </div>`
    : `<div class="todo-cal-legend">
        <span><i style="background:#F43F5E;"></i>高优</span>
        <span><i style="background:#F59E0B;"></i>中优</span>
        <span><i style="background:#3B82F6;"></i>低优</span>
        <span style="margin-left:auto; color:var(--text-dim);">点击日期可筛选或新增 DDL</span>
      </div>`;

  box.innerHTML = `
    <div class="todo-cal-head">
      <h3><i class="fa-solid fa-calendar-check" style="color:var(--accent-primary);"></i> ${y} 年 ${m + 1} 月</h3>
      <div class="todo-cal-nav">
        <button type="button" class="btn-action-icon" title="上个月" onclick="changeTodoCalendarMonth(-1)"><i class="fa-solid fa-chevron-left"></i></button>
        <button type="button" class="btn-outline todo-cal-today-btn" onclick="goTodoCalendarToday()">今天</button>
        <button type="button" class="btn-action-icon" title="下个月" onclick="changeTodoCalendarMonth(1)"><i class="fa-solid fa-chevron-right"></i></button>
      </div>
    </div>
    <div class="todo-cal-weekdays">
      <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
    </div>
    <div class="todo-cal-grid">${cells.join('')}</div>
    ${selectedInfo}
  `;
}

// ③ 待办清单列表
function setTodoFilter(filter) {
  todoState.filter = filter;
  todoState.selectedDate = '';
  saveTodoState(true);
  renderTodoCalendar();
  renderTodoListSection();
}

function renderTodoListSection() {
  const box = document.getElementById('todoListCard');
  if (!box) return;

  const allItems = todoState.items;
  const activeCount = allItems.filter(i => !i.done).length;
  const overdueCount = allItems.filter(i => !i.done && i.ddlDate && getDayDiffFromToday(i.ddlDate) < 0).length;
  const todayCount = allItems.filter(i => !i.done && i.ddlDate && getDayDiffFromToday(i.ddlDate) === 0).length;
  const doneCount = allItems.filter(i => i.done).length;

  let filtered = allItems;
  if (todoState.selectedDate) {
    filtered = filtered.filter(i => i.ddlDate === todoState.selectedDate);
  } else if (todoState.filter === 'active') {
    filtered = filtered.filter(i => !i.done);
  } else if (todoState.filter === 'overdue') {
    filtered = filtered.filter(i => !i.done && i.ddlDate && getDayDiffFromToday(i.ddlDate) < 0);
  } else if (todoState.filter === 'today') {
    filtered = filtered.filter(i => !i.done && i.ddlDate && getDayDiffFromToday(i.ddlDate) === 0);
  } else if (todoState.filter === 'done') {
    filtered = filtered.filter(i => i.done);
  }

  const q = (todoState.searchQuery || '').trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(i =>
      (i.title || '').toLowerCase().includes(q) ||
      (i.note || '').toLowerCase().includes(q) ||
      (i.ddlDate || '').toLowerCase().includes(q)
    );
  }

  const sorted = sortTodoItems(filtered);
  const filters = [
    { key: 'active', label: `进行中 (${activeCount})` },
    { key: 'today', label: `今日 (${todayCount})` },
    { key: 'overdue', label: `已逾期 (${overdueCount})` },
    { key: 'all', label: `全部 (${allItems.length})` },
    { key: 'done', label: `已完成 (${doneCount})` }
  ];

  const listHtml = sorted.length > 0
    ? sorted.map(item => {
        const pMeta = PRIORITY_META[item.priority] || PRIORITY_META.medium;
        const ddl = getDdlBadgeInfo(item.ddlDate, item.ddlTime, item.done);
        const safeUrl = typeof sanitizeExternalUrl === 'function' ? sanitizeExternalUrl(item.link) : '';

        return `
          <div class="todo-item-card ${item.done ? 'is-done' : ''} priority-${item.priority || 'medium'}">
            <div class="todo-item-top">
              <label class="todo-item-check">
                <input type="checkbox" ${item.done ? 'checked' : ''} onchange="toggleTodoDone('${item.id}')">
                <span class="todo-item-title">${escapeHtml(item.title)}</span>
              </label>
              <div class="todo-item-actions">
                ${safeUrl ? `<a class="btn-action-icon todo-link-btn" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" title="打开关联资料"><i class="fa-solid fa-link"></i></a>` : ''}
                <button type="button" class="btn-action-icon" title="编辑待办" onclick="openTodoModal('${item.id}')"><i class="fa-solid fa-pen"></i></button>
                <button type="button" class="btn-action-icon" title="删除待办" onclick="deleteTodoItem('${item.id}')"><i class="fa-solid fa-trash-can"></i></button>
              </div>
            </div>
            <div class="todo-item-meta">
              <span class="todo-priority-badge ${item.priority || 'medium'}">${pMeta.short}优</span>
              <span class="todo-ddl-badge ${ddl.cls}"><i class="fa-regular fa-clock"></i> ${escapeHtml(ddl.text)}</span>
              ${item.ddlDate ? `<span class="todo-raw-date">${escapeHtml(item.ddlDate)}${item.ddlTime ? ' ' + escapeHtml(item.ddlTime) : ''}</span>` : ''}
            </div>
            ${item.note ? `<div class="todo-item-note"><i class="fa-solid fa-list-ol"></i> <span>${escapeHtml(item.note).replace(/\n/g, '<br>')}</span></div>` : ''}
          </div>`;
      }).join('')
    : `<div class="todo-list-empty">
        <i class="fa-regular fa-calendar-check"></i>
        <p>${todoState.selectedDate ? `${todoState.selectedDate} 暂无待办事项` : '当前筛选下暂无待办事项'}</p>
      </div>`;

  box.innerHTML = `
    <div class="todo-list-header">
      <div>
        <h3><i class="fa-solid fa-list-check" style="color:var(--accent-primary);"></i> 我的日程待办</h3>
      </div>
      <div class="todo-list-header-actions">
        ${doneCount > 0 ? `<button type="button" class="btn-outline" onclick="clearDoneTodos()"><i class="fa-solid fa-broom"></i> 清理已完成</button>` : ''}
        <button type="button" class="btn-primary" onclick="openTodoModal(null, '${todoState.selectedDate || ''}')"><i class="fa-solid fa-plus"></i> 新建待办</button>
      </div>
    </div>

    <div class="tag-filter-bar todo-filter-bar">
      ${filters.map(f => `<button type="button" class="tag-pill ${!todoState.selectedDate && todoState.filter === f.key ? 'active' : ''}" onclick="setTodoFilter('${f.key}')">${f.label}</button>`).join('')}
    </div>

    <div class="todo-items-list">${listHtml}</div>
  `;
}

// ==========================================
// ✏️ 待办增删改弹窗
// ==========================================
function openTodoModal(itemId = null, presetDate = '') {
  const modal = document.getElementById('todoModal');
  if (!modal) return;
  const titleEl = document.getElementById('todoModalTitle');
  document.getElementById('editTodoId').value = itemId || '';

  if (itemId) {
    const item = todoState.items.find(x => x.id === itemId);
    if (!item) return;
    titleEl.innerText = '编辑日程待办';
    document.getElementById('todoTitleInput').value = item.title || '';
    document.getElementById('todoDdlDateInput').value = item.ddlDate || '';
    document.getElementById('todoDdlTimeInput').value = item.ddlTime || '';
    document.getElementById('todoPrioritySelect').value = item.priority || 'medium';
    document.getElementById('todoLinkInput').value = item.link || '';
    document.getElementById('todoNoteInput').value = item.note || '';
  } else {
    titleEl.innerText = '新建日程待办';
    document.getElementById('todoTitleInput').value = '';
    document.getElementById('todoDdlDateInput').value = presetDate || getLocalDateStr();
    document.getElementById('todoDdlTimeInput').value = '';
    document.getElementById('todoPrioritySelect').value = 'medium';
    document.getElementById('todoLinkInput').value = '';
    document.getElementById('todoNoteInput').value = '';
  }

  modal.classList.add('active');
}

function closeTodoModal() {
  const modal = document.getElementById('todoModal');
  if (modal) modal.classList.remove('active');
}

function saveTodoItem() {
  const editId = document.getElementById('editTodoId').value;
  const title = document.getElementById('todoTitleInput').value.trim();
  const ddlDate = document.getElementById('todoDdlDateInput').value;
  const ddlTime = document.getElementById('todoDdlTimeInput').value;
  const priority = document.getElementById('todoPrioritySelect').value || 'medium';
  const link = document.getElementById('todoLinkInput').value.trim();
  const note = document.getElementById('todoNoteInput').value.trim();

  if (!title) {
    alert('请填写待办事项标题！');
    return;
  }

  const nowIso = new Date().toISOString();
  if (editId) {
    const item = todoState.items.find(x => x.id === editId);
    if (item) {
      item.title = title;
      item.ddlDate = ddlDate;
      item.ddlTime = ddlTime;
      item.priority = priority;
      item.link = link;
      item.note = note;
      item.updatedAt = nowIso;
      showToast('待办事项已更新');
    }
  } else {
    todoState.items.unshift({
      id: 'todo-' + Date.now(),
      title,
      ddlDate,
      ddlTime,
      priority,
      link,
      note,
      done: false,
      createdAt: nowIso,
      updatedAt: nowIso
    });
    showToast('已添加到日程待办');
  }

  saveTodoState();
  closeTodoModal();
}

function toggleTodoDone(itemId) {
  const item = todoState.items.find(x => x.id === itemId);
  if (!item) return;
  item.done = !item.done;
  item.updatedAt = new Date().toISOString();
  saveTodoState();
  showToast(item.done ? '已完成该事项' : '已恢复为进行中');
}

function deleteTodoItem(itemId) {
  const item = todoState.items.find(x => x.id === itemId);
  if (!item) return;
  if (!confirm(`确定删除待办「${item.title}」吗？`)) return;
  todoState.items = todoState.items.filter(x => x.id !== itemId);
  saveTodoState();
  showToast('待办已删除');
}

function clearDoneTodos() {
  const count = todoState.items.filter(x => x.done).length;
  if (count === 0) return;
  if (!confirm(`确定清理已完成的 ${count} 条待办吗？`)) return;
  todoState.items = todoState.items.filter(x => !x.done);
  saveTodoState();
  showToast('已清理已完成的待办');
}
