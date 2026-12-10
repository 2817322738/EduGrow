// 授课准备模块：双模式课表（周循环 + 寒暑假连上）、下次课倒计时、通用/专属清单与个人备忘录
const PREP_STORAGE_KEY = 'edugrow_prep_state';
const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const PREP_TERMS = ['春季', '暑假', '秋季', '寒假'];

let prepState = {
  courses: [],
  commonItems: [],
  softPrepItems: [],
  memos: [],
  termFilter: 'all',
  searchQuery: '',
  checklistTab: 'common',
  updatedAt: ''
};

function createDefaultPrepState() {
  return {
    courses: [],
    commonItems: [
      { id: 'ci-1', text: '翻页笔（检查电量）', checked: false },
      { id: 'ci-2', text: '白板笔 & 黑板磁铁', checked: false },
      { id: 'ci-3', text: '积分贴纸 / 奖励印章', checked: false },
      { id: 'ci-4', text: '电脑 / iPad & 充电器转接头', checked: false }
    ],
    softPrepItems: [
      { id: 'sp-1', text: '试播本课 PPT 与听力音频', checked: false },
      { id: 'sp-2', text: '梳理板书框架与核心句型', checked: false },
      { id: 'sp-3', text: '确认课堂互动游戏与考级题型', checked: false },
      { id: 'sp-4', text: '确认本节作业与课后反馈要点', checked: false }
    ],
    memos: [],
    termFilter: 'all',
    checklistTab: 'common',
    updatedAt: ''
  };
}

function initPrepData() {
  const saved = safeParseStorage(PREP_STORAGE_KEY, null);
  const defaults = createDefaultPrepState();
  if (saved && typeof saved === 'object') {
    prepState = {
      courses: Array.isArray(saved.courses) ? saved.courses : defaults.courses,
      commonItems: Array.isArray(saved.commonItems) ? saved.commonItems : defaults.commonItems,
      softPrepItems: Array.isArray(saved.softPrepItems) ? saved.softPrepItems : defaults.softPrepItems,
      memos: Array.isArray(saved.memos) ? saved.memos : defaults.memos,
      termFilter: saved.termFilter || 'all',
      checklistTab: saved.checklistTab === 'soft' ? 'soft' : 'common',
      updatedAt: saved.updatedAt || ''
    };
  } else {
    prepState = defaults;
  }
  updatePrepNavBadge();
}

function savePrepState(skipCloudPush = false) {
  prepState.updatedAt = new Date().toISOString();
  localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(prepState));
  updatePrepNavBadge();
  if (isPrepViewActive()) {
    renderPrepView();
  }
  if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
    pushDataToCloud();
  }
}

function isPrepViewActive() {
  const el = document.getElementById('prepView');
  return !!(el && el.style.display !== 'none');
}

// 视图切换：进入「授课准备」并记住当前页面（刷新不跳回全部笔记）
function openPrepView() {
  const homeView = document.getElementById('homeView');
  const notesView = document.getElementById('notesView');
  const prepView = document.getElementById('prepView');
  const todoView = document.getElementById('todoView');
  if (homeView) homeView.style.display = 'none';
  if (notesView) notesView.style.display = 'none';
  if (todoView) todoView.style.display = 'none';
  if (prepView) prepView.style.display = 'flex';

  try {
    localStorage.setItem('edugrow_active_view', 'prep');
    if (window.location.hash !== '#prep' && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#prep');
    }
  } catch (e) {}

  document.querySelectorAll('.sidebar .nav-item').forEach(el => el.classList.remove('active'));
  const navPrep = document.getElementById('navItemPrep');
  if (navPrep) navPrep.classList.add('active');

  renderPrepView();
  if (typeof updateFirstLessonBadge === 'function') updateFirstLessonBadge();
  if (typeof updateTrialLessonBadge === 'function') updateTrialLessonBadge();
  try {
    const savedSubTab = localStorage.getItem('edugrow_prep_subtab');
    if ((savedSubTab === 'first-lesson' || savedSubTab === 'trial-lesson') && typeof switchPrepSubTab === 'function') {
      switchPrepSubTab(savedSubTab);
    }
  } catch (e) {}
  if (typeof syncSearchBarContext === 'function') syncSearchBarContext('prep');
  toggleMobileSidebar(false);
}

// 切回笔记视图（供 selectCategory 调用）
function showNotesView() {
  const homeView = document.getElementById('homeView');
  const notesView = document.getElementById('notesView');
  const prepView = document.getElementById('prepView');
  const todoView = document.getElementById('todoView');
  if (homeView) homeView.style.display = 'none';
  if (prepView) prepView.style.display = 'none';
  if (todoView) todoView.style.display = 'none';
  if (notesView) notesView.style.display = 'block';

  try {
    localStorage.setItem('edugrow_active_view', 'notes');
    if (window.location.hash !== '#notes' && window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#notes');
    }
  } catch (e) {}
  if (typeof syncSearchBarContext === 'function') syncSearchBarContext('notes');
}

// ==========================================
// ⏰ 双模式排课算法：统一计算「下次课」
// ==========================================
function parseLocalDateTime(dateStr, timeStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const [hh, mm] = String(timeStr || '09:00').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
}

function formatDateYMD(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function computeNextOccurrence(course, now = new Date()) {
  if (!course || !course.enabled) return null;
  const startTime = course.startTime || '09:00';
  const endTime = course.endTime || '11:00';

  if (course.scheduleType === 'intensive') {
    if (!course.startDate || !course.endDate) return null;
    const skipSet = new Set(Array.isArray(course.skipDates) ? course.skipDates : []);
    const startBase = parseLocalDateTime(course.startDate, '00:00');
    const endBase = parseLocalDateTime(course.endDate, '00:00');
    if (isNaN(startBase.getTime()) || isNaN(endBase.getTime()) || endBase < startBase) return null;

    // 统计总有效天数
    const validDays = [];
    const cursor = new Date(startBase);
    for (let guard = 0; guard < 90 && cursor <= endBase; guard++) {
      const ymd = formatDateYMD(cursor);
      if (!skipSet.has(ymd)) validDays.push(ymd);
      cursor.setDate(cursor.getDate() + 1);
    }

    for (let i = 0; i < validDays.length; i++) {
      const ymd = validDays[i];
      const startDt = parseLocalDateTime(ymd, startTime);
      const endDt = parseLocalDateTime(ymd, endTime);
      if (endDt >= now) {
        return {
          course,
          dateStr: ymd,
          startDt,
          endDt,
          dayIndex: i + 1,
          totalDays: validDays.length,
          isOngoing: now >= startDt && now <= endDt
        };
      }
    }
    return null; // 该期连上课程已全部结束
  }

  // 默认周循环模式（weekly）
  const targetDow = Number(course.dayOfWeek);
  const dow = isNaN(targetDow) ? 6 : targetDow;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let diff = (dow - todayStart.getDay() + 7) % 7;

  const candidateDate = new Date(todayStart);
  candidateDate.setDate(todayStart.getDate() + diff);
  let ymd = formatDateYMD(candidateDate);
  let startDt = parseLocalDateTime(ymd, startTime);
  let endDt = parseLocalDateTime(ymd, endTime);

  if (diff === 0 && endDt < now) {
    candidateDate.setDate(candidateDate.getDate() + 7);
    ymd = formatDateYMD(candidateDate);
    startDt = parseLocalDateTime(ymd, startTime);
    endDt = parseLocalDateTime(ymd, endTime);
  }

  return {
    course,
    dateStr: ymd,
    startDt,
    endDt,
    dayIndex: null,
    totalDays: null,
    isOngoing: now >= startDt && now <= endDt
  };
}

function getUpcomingOccurrences(now = new Date()) {
  return prepState.courses
    .map(c => computeNextOccurrence(c, now))
    .filter(Boolean)
    .sort((a, b) => a.startDt.getTime() - b.startDt.getTime());
}

function formatCountdownBadge(occ, now = new Date()) {
  if (occ.isOngoing) return '正在上课中';
  const diffMs = occ.startDt.getTime() - now.getTime();
  const diffMin = Math.max(1, Math.round(diffMs / 60000));
  if (diffMin < 60) return `还有 ${diffMin} 分钟上课`;
  const diffHours = Math.floor(diffMin / 60);
  const remMin = diffMin % 60;
  if (diffHours < 24) {
    return remMin > 0 ? `还有 ${diffHours} 小时 ${remMin} 分` : `还有 ${diffHours} 小时`;
  }
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;
  return remHours > 0 ? `还有 ${diffDays} 天 ${remHours} 小时` : `还有 ${diffDays} 天`;
}

function formatRelativeDayLabel(dateStr, now = new Date()) {
  const todayStr = formatDateYMD(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowStr = formatDateYMD(tomorrow);
  const dt = parseLocalDateTime(dateStr, '00:00');
  const dowText = WEEKDAY_NAMES[dt.getDay()];
  const md = `${dt.getMonth() + 1}月${dt.getDate()}日`;

  if (dateStr === todayStr) return `今天 ${dowText}`;
  if (dateStr === tomorrowStr) return `明天 ${dowText}`;
  return `${md} ${dowText}`;
}

function updatePrepNavBadge() {
  const badge = document.getElementById('badge-prep-status');
  if (!badge) return;
  const upcoming = getUpcomingOccurrences();
  if (upcoming.length === 0) {
    badge.innerText = '未排课';
    return;
  }
  const next = upcoming[0];
  const todayStr = formatDateYMD(new Date());
  if (next.isOngoing) {
    badge.innerText = '上课中';
  } else if (next.dateStr === todayStr) {
    badge.innerText = '今日有课';
  } else {
    badge.innerText = WEEKDAY_NAMES[next.startDt.getDay()];
  }
}

// ==========================================
// 🎨 渲染「授课准备」主页面
// ==========================================
function renderPrepView() {
  renderNextClassHero();
  renderPrepChecklist();
  renderPrepMemos();
  renderCoursesGrid();
}

function renderNextClassHero() {
  const container = document.getElementById('prepNextClassCard');
  if (!container) return;

  const now = new Date();
  const upcoming = getUpcomingOccurrences(now);

  if (upcoming.length === 0) {
    container.innerHTML = `
      <div class="prep-next-empty">
        <div class="prep-next-empty-icon"><i class="fa-solid fa-calendar-plus"></i></div>
        <div class="prep-next-empty-text">
          <h3>还没有启用中的课表</h3>
          <p>录入你的常规周课（春/秋）或连上集训课（寒/暑假），这里会自动算出距离最近的下一节课与教具提醒。</p>
        </div>
        <button class="btn-primary" onclick="openCourseModal()"><i class="fa-solid fa-plus"></i> 添加第一节课</button>
      </div>`;
    return;
  }

  const next = upcoming[0];
  const c = next.course;
  const countdownText = formatCountdownBadge(next, now);
  const dayLabel = formatRelativeDayLabel(next.dateStr, now);
  const modeTag = c.scheduleType === 'intensive'
    ? `<span class="prep-pill intensive"><i class="fa-solid fa-fire"></i> 连上第 ${next.dayIndex}/${next.totalDays} 天</span>`
    : `<span class="prep-pill weekly"><i class="fa-solid fa-repeat"></i> 每${WEEKDAY_NAMES[Number(c.dayOfWeek) || 0]}</span>`;

  const safeUrl = sanitizeExternalUrl(c.lessonUrl);
  const linkBtn = safeUrl
    ? `<a class="btn-prep-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i> 打开课头内容</a>`
    : `<button class="btn-prep-link muted" onclick="openQuickLessonModal('${c.id}')"><i class="fa-solid fa-link"></i> 贴上课件链接</button>`;

  const props = Array.isArray(c.props) ? c.props : [];
  const propsHtml = props.length > 0
    ? props.map(p => `
        <label class="prep-prop-chip ${p.checked ? 'checked' : ''}">
          <input type="checkbox" ${p.checked ? 'checked' : ''} onchange="toggleCourseProp('${c.id}', '${p.id}')">
          <span>${escapeHtml(p.text)}</span>
          <button type="button" class="prep-prop-del" title="删除" onclick="deleteCourseProp(event, '${c.id}', '${p.id}')"><i class="fa-solid fa-xmark"></i></button>
        </label>`).join('')
    : `<span class="prep-prop-empty">暂无专属教具，可在右侧随时添加</span>`;

  // 同日后续课程
  const todayStr = formatDateYMD(now);
  const moreToday = upcoming.slice(1).filter(o => o.dateStr === todayStr);
  const moreTodayHtml = moreToday.length > 0
    ? `<div class="prep-more-today">
        <span class="prep-more-label"><i class="fa-regular fa-clock"></i> 今日后续课程：</span>
        ${moreToday.map(o => `
          <span class="prep-more-chip" onclick="openQuickLessonModal('${o.course.id}')">
            ${escapeHtml(o.course.startTime)} ${escapeHtml(o.course.name)}（${escapeHtml(o.course.campus || '')} ${escapeHtml(o.course.room || '')}）
          </span>`).join('')}
      </div>`
    : '';

  container.innerHTML = `
    <div class="prep-next-top">
      <div class="prep-next-badges">
        <span class="prep-countdown ${next.isOngoing ? 'ongoing' : ''}">
          <i class="fa-solid fa-bell"></i> ${escapeHtml(countdownText)}
        </span>
        <span class="prep-time-text">${escapeHtml(dayLabel)} ${escapeHtml(c.startTime)}–${escapeHtml(c.endTime)}</span>
        <span class="prep-pill term">${escapeHtml(c.term || '春季')}</span>
        ${modeTag}
      </div>
      <div class="prep-next-actions">
        <button class="btn-outline" onclick="openFeedbackModal('${c.id}')"><i class="fa-solid fa-wand-magic-sparkles"></i> 学情反馈</button>
        <button class="btn-outline" onclick="openQuickLessonModal('${c.id}')"><i class="fa-solid fa-pen-to-square"></i> 更新课头</button>
        <button class="btn-outline" onclick="openCourseModal('${c.id}')"><i class="fa-solid fa-sliders"></i> 编辑班级</button>
      </div>
    </div>

    <div class="prep-next-main">
      <div class="prep-next-class-title">
        <h2>${escapeHtml(c.name)}</h2>
        <span class="prep-location">
          <i class="fa-solid fa-location-dot"></i>
          ${escapeHtml(c.campus || '未填校区')}${c.room ? ' · ' + escapeHtml(c.room) : ''}
        </span>
      </div>

      <div class="prep-lesson-row">
        <div class="prep-lesson-info">
          <span class="prep-lesson-label">本次课头</span>
          <strong class="prep-lesson-title">${escapeHtml(c.lessonTitle || '尚未填写课头，点右上角快速更新')}</strong>
        </div>
        ${linkBtn}
      </div>

      ${c.classNote ? `
        <div class="prep-class-note">
          <i class="fa-solid fa-thumbtack"></i>
          <span><strong>本班小记：</strong>${escapeHtml(c.classNote)}</span>
        </div>` : ''}

      <div class="prep-props-box">
        <div class="prep-props-head">
          <span><i class="fa-solid fa-toolbox"></i> 本节专属教具（自己编辑）</span>
          <div class="prep-props-add">
            <input type="text" id="nextPropInput" placeholder="添加本节专属教具…" onkeydown="handleNextPropKey(event, '${c.id}')">
            <button type="button" class="btn-mini-add" onclick="addCoursePropFromNext('${c.id}')"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
        <div class="prep-props-list">${propsHtml}</div>
      </div>
    </div>
    ${moreTodayHtml}
  `;
}

function sanitizeExternalUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(s)) return 'https://' + s;
  return '';
}

// ==========================================
// 🎒 课前核对清单（通用必带物品 + 课前软准备）
// ==========================================
function switchPrepChecklistTab(tab) {
  prepState.checklistTab = tab === 'soft' ? 'soft' : 'common';
  savePrepState(true);
  renderPrepChecklist();
}

function renderPrepChecklist() {
  const box = document.getElementById('prepChecklistCard');
  if (!box) return;

  const isSoft = prepState.checklistTab === 'soft';
  const list = isSoft ? prepState.softPrepItems : prepState.commonItems;
  const doneCount = list.filter(i => i.checked).length;

  const itemsHtml = list.length > 0
    ? list.map(item => `
        <div class="prep-check-item ${item.checked ? 'checked' : ''}">
          <label class="prep-check-label">
            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleChecklistItem('${item.id}')">
            <span>${escapeHtml(item.text)}</span>
          </label>
          <button type="button" class="btn-icon-subtle" title="删除" onclick="deleteChecklistItem('${item.id}')">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>`).join('')
    : `<div class="prep-list-empty">清单为空，在下方输入添加你的常备项</div>`;

  box.innerHTML = `
    <div class="prep-card-head">
      <div class="prep-tabs">
        <button type="button" class="prep-tab-btn ${!isSoft ? 'active' : ''}" onclick="switchPrepChecklistTab('common')">
          <i class="fa-solid fa-bag-shopping"></i> 通用必带 (${prepState.commonItems.filter(i => i.checked).length}/${prepState.commonItems.length})
        </button>
        <button type="button" class="prep-tab-btn ${isSoft ? 'active' : ''}" onclick="switchPrepChecklistTab('soft')">
          <i class="fa-solid fa-list-check"></i> 课前软准备 (${prepState.softPrepItems.filter(i => i.checked).length}/${prepState.softPrepItems.length})
        </button>
      </div>
      ${doneCount > 0 ? `<button type="button" class="btn-text-link" onclick="resetCurrentChecklist()"><i class="fa-solid fa-rotate-left"></i> 重置勾选</button>` : ''}
    </div>

    <div class="prep-check-list">${itemsHtml}</div>

    <div class="prep-inline-add">
      <input type="text" id="prepChecklistInput" placeholder="${isSoft ? '添加课前软准备项（如：试播音频）…' : '添加通用必带物品（如：翻页笔）…'}" onkeydown="handleChecklistKey(event)">
      <button type="button" class="btn-mini-add" onclick="addChecklistItem()" title="添加"><i class="fa-solid fa-plus"></i> 添加</button>
    </div>
  `;
}

function handleChecklistKey(event) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  addChecklistItem();
}

function addChecklistItem() {
  const input = document.getElementById('prepChecklistInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const list = prepState.checklistTab === 'soft' ? prepState.softPrepItems : prepState.commonItems;
  list.push({ id: 'chk-' + Date.now(), text, checked: false });
  input.value = '';
  savePrepState();
}

function toggleChecklistItem(id) {
  const list = prepState.checklistTab === 'soft' ? prepState.softPrepItems : prepState.commonItems;
  const item = list.find(i => i.id === id);
  if (!item) return;
  item.checked = !item.checked;
  savePrepState();
}

function deleteChecklistItem(id) {
  if (prepState.checklistTab === 'soft') {
    prepState.softPrepItems = prepState.softPrepItems.filter(i => i.id !== id);
  } else {
    prepState.commonItems = prepState.commonItems.filter(i => i.id !== id);
  }
  savePrepState();
}

function resetCurrentChecklist() {
  const list = prepState.checklistTab === 'soft' ? prepState.softPrepItems : prepState.commonItems;
  list.forEach(i => { i.checked = false; });
  savePrepState();
  showToast('已重置本清单勾选状态');
}

// ==========================================
// 📝 个人授课备忘录
// ==========================================
function renderPrepMemos() {
  const box = document.getElementById('prepMemoCard');
  if (!box) return;

  const doneCount = prepState.memos.filter(m => m.done).length;
  const memosHtml = prepState.memos.length > 0
    ? prepState.memos.map(m => `
        <div class="prep-check-item ${m.done ? 'checked' : ''}">
          <label class="prep-check-label">
            <input type="checkbox" ${m.done ? 'checked' : ''} onchange="togglePrepMemo('${m.id}')">
            <span>${escapeHtml(m.text)}</span>
          </label>
          <button type="button" class="btn-icon-subtle" title="删除" onclick="deletePrepMemo('${m.id}')">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>`).join('')
    : `<div class="prep-list-empty">暂无备忘，随手记下要打印的材料、要跟进的家长或事务…</div>`;

  box.innerHTML = `
    <div class="prep-card-head">
      <h3><i class="fa-solid fa-note-sticky" style="color:var(--accent-primary);"></i> 个人授课备忘录</h3>
      ${doneCount > 0 ? `<button type="button" class="btn-text-link" onclick="clearDonePrepMemos()"><i class="fa-solid fa-broom"></i> 清理已完成 (${doneCount})</button>` : ''}
    </div>

    <div class="prep-check-list">${memosHtml}</div>

    <div class="prep-inline-add">
      <input type="text" id="prepMemoInput" placeholder="随手记一条备忘，回车保存…" onkeydown="handlePrepMemoKey(event)">
      <button type="button" class="btn-mini-add" onclick="addPrepMemo()" title="添加"><i class="fa-solid fa-plus"></i> 记下</button>
    </div>
  `;
}

function handlePrepMemoKey(event) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  addPrepMemo();
}

function addPrepMemo() {
  const input = document.getElementById('prepMemoInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  prepState.memos.unshift({
    id: 'memo-' + Date.now(),
    text,
    done: false,
    createdAt: new Date().toISOString()
  });
  input.value = '';
  savePrepState();
}

function togglePrepMemo(id) {
  const m = prepState.memos.find(x => x.id === id);
  if (!m) return;
  m.done = !m.done;
  savePrepState();
}

function deletePrepMemo(id) {
  prepState.memos = prepState.memos.filter(x => x.id !== id);
  savePrepState();
}

function clearDonePrepMemos() {
  prepState.memos = prepState.memos.filter(x => !x.done);
  savePrepState();
  showToast('已清理已完成的备忘');
}

// ==========================================
// 📅 全部课表卡片列表（支持寒/春/暑/秋筛选）
// ==========================================
function setPrepTermFilter(term) {
  prepState.termFilter = term;
  savePrepState(true);
  renderCoursesGrid();
}

function renderCoursesGrid() {
  const filterBar = document.getElementById('prepTermFilterBar');
  const grid = document.getElementById('prepCoursesGrid');
  if (!filterBar || !grid) return;

  const terms = ['all', ...PREP_TERMS];
  filterBar.innerHTML = terms.map(t => {
    const label = t === 'all' ? '全部学期' : t;
    const count = t === 'all'
      ? prepState.courses.length
      : prepState.courses.filter(c => c.term === t).length;
    return `<button type="button" class="tag-pill ${prepState.termFilter === t ? 'active' : ''}" onclick="setPrepTermFilter('${t}')">${label} (${count})</button>`;
  }).join('');

  let list = prepState.termFilter === 'all'
    ? prepState.courses
    : prepState.courses.filter(c => c.term === prepState.termFilter);

  const q = (prepState.searchQuery || '').trim().toLowerCase();
  if (q) {
    list = list.filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.campus || '').toLowerCase().includes(q) ||
      (c.room || '').toLowerCase().includes(q) ||
      (c.lessonTitle || '').toLowerCase().includes(q) ||
      (c.classNote || '').toLowerCase().includes(q)
    );
  }

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="prep-courses-empty">
        <i class="fa-regular fa-calendar"></i>
        <p>${prepState.termFilter === 'all' ? '还没有添加班级课表，点击右上角「新增班级」开始排课' : `「${prepState.termFilter}」暂无班级课表`}</p>
      </div>`;
    return;
  }

  const now = new Date();
  // 启用中的排前面，已暂停的排后面
  const sorted = [...list].sort((a, b) => Number(!!b.enabled) - Number(!!a.enabled));

  grid.innerHTML = sorted.map(c => {
    const occ = computeNextOccurrence(c, now);
    const scheduleDesc = c.scheduleType === 'intensive'
      ? `${c.startDate || ''} 至 ${c.endDate || ''} · 每天 ${c.startTime}–${c.endTime}`
      : `每${WEEKDAY_NAMES[Number(c.dayOfWeek) || 0]} ${c.startTime}–${c.endTime}`;
    const safeUrl = sanitizeExternalUrl(c.lessonUrl);
    const propsCount = Array.isArray(c.props) ? c.props.length : 0;

    return `
      <div class="prep-course-card ${c.enabled ? '' : 'is-paused'}">
        <div class="prep-course-top">
          <div class="prep-course-badges">
            <span class="prep-pill term">${escapeHtml(c.term || '春季')}</span>
            <span class="prep-pill ${c.scheduleType === 'intensive' ? 'intensive' : 'weekly'}">
              ${c.scheduleType === 'intensive' ? '连上集训' : '每周一次'}
            </span>
            ${occ ? `<span class="prep-next-mini">下次：${escapeHtml(formatRelativeDayLabel(occ.dateStr, now))}</span>` : (c.enabled ? `<span class="prep-next-mini ended">已结课</span>` : `<span class="prep-next-mini ended">已暂停</span>`)}
          </div>
          <label class="prep-switch" title="${c.enabled ? '启用中（点击暂停）' : '已暂停（点击启用）'}">
            <input type="checkbox" ${c.enabled ? 'checked' : ''} onchange="toggleCourseEnabled('${c.id}')">
            <span class="prep-switch-slider"></span>
          </label>
        </div>

        <div class="prep-course-name">${escapeHtml(c.name)}</div>
        <div class="prep-course-meta">
          <span><i class="fa-regular fa-clock"></i> ${escapeHtml(scheduleDesc)}</span>
          <span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(c.campus || '未填校区')}${c.room ? ' · ' + escapeHtml(c.room) : ''}</span>
        </div>

        <div class="prep-course-lesson">
          <div class="prep-course-lesson-text">
            <i class="fa-solid fa-book-open"></i>
            <span>${escapeHtml(c.lessonTitle || '未填课头')}</span>
          </div>
          ${safeUrl ? `<a class="prep-course-link-icon" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" title="打开课头链接"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
        </div>

        ${c.classNote ? `<div class="prep-course-note"><i class="fa-solid fa-thumbtack"></i> ${escapeHtml(c.classNote)}</div>` : ''}

        <div class="prep-course-footer">
          <span class="prep-course-props-count"><i class="fa-solid fa-toolbox"></i> ${propsCount} 项专属教具</span>
          <div class="prep-course-actions">
            <button type="button" class="btn-outline" onclick="openFeedbackModal('${c.id}')"><i class="fa-solid fa-wand-magic-sparkles"></i> 反馈</button>
            <button type="button" class="btn-outline" onclick="openQuickLessonModal('${c.id}')"><i class="fa-solid fa-forward-step"></i> 改课头</button>
            <button type="button" class="btn-action-icon" title="编辑班级" onclick="openCourseModal('${c.id}')"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="btn-action-icon" title="删除班级" onclick="deleteCourse('${c.id}')"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ==========================================
// 🎒 专属教具操作（下次课卡片 & 班级弹窗）
// ==========================================
function handleNextPropKey(event, courseId) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  addCoursePropFromNext(courseId);
}

function addCoursePropFromNext(courseId) {
  const input = document.getElementById('nextPropInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const course = prepState.courses.find(c => c.id === courseId);
  if (!course) return;
  if (!Array.isArray(course.props)) course.props = [];
  course.props.push({ id: 'p-' + Date.now(), text, checked: false });
  course.updatedAt = new Date().toISOString();
  input.value = '';
  savePrepState();
}

function toggleCourseProp(courseId, propId) {
  const course = prepState.courses.find(c => c.id === courseId);
  if (!course || !Array.isArray(course.props)) return;
  const p = course.props.find(x => x.id === propId);
  if (!p) return;
  p.checked = !p.checked;
  course.updatedAt = new Date().toISOString();
  savePrepState();
}

function deleteCourseProp(event, courseId, propId) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  const course = prepState.courses.find(c => c.id === courseId);
  if (!course || !Array.isArray(course.props)) return;
  course.props = course.props.filter(x => x.id !== propId);
  course.updatedAt = new Date().toISOString();
  savePrepState();
}

// ==========================================
// ✏️ 班级课表增删改弹窗 & 快速改课头弹窗
// ==========================================
function onCourseScheduleTypeChange() {
  const type = document.getElementById('courseScheduleType').value;
  const weeklyGroup = document.getElementById('courseWeeklyGroup');
  const intensiveGroup = document.getElementById('courseIntensiveGroup');
  if (weeklyGroup) weeklyGroup.style.display = type === 'intensive' ? 'none' : 'block';
  if (intensiveGroup) intensiveGroup.style.display = type === 'intensive' ? 'block' : 'none';
}

function openCourseModal(courseId = null) {
  const modal = document.getElementById('courseModal');
  if (!modal) return;

  const titleEl = document.getElementById('courseModalTitle');
  document.getElementById('editCourseId').value = courseId || '';

  if (courseId) {
    const c = prepState.courses.find(x => x.id === courseId);
    if (!c) return;
    titleEl.innerText = '编辑班级课表';
    document.getElementById('courseNameInput').value = c.name || '';
    document.getElementById('courseTermSelect').value = c.term || '春季';
    document.getElementById('courseScheduleType').value = c.scheduleType || 'weekly';
    document.getElementById('courseDayOfWeek').value = String(c.dayOfWeek ?? 6);
    document.getElementById('courseStartDate').value = c.startDate || getLocalDateStr();
    document.getElementById('courseEndDate').value = c.endDate || getLocalDateStr();
    document.getElementById('courseSkipDates').value = Array.isArray(c.skipDates) ? c.skipDates.join(', ') : '';
    document.getElementById('courseStartTime').value = c.startTime || '09:00';
    document.getElementById('courseEndTime').value = c.endTime || '11:00';
    document.getElementById('courseCampusInput').value = c.campus || '';
    document.getElementById('courseRoomInput').value = c.room || '';
    document.getElementById('courseLessonTitleInput').value = c.lessonTitle || '';
    document.getElementById('courseLessonUrlInput').value = c.lessonUrl || '';
    document.getElementById('courseClassNoteInput').value = c.classNote || '';
    document.getElementById('coursePropsInput').value = Array.isArray(c.props)
      ? c.props.map(p => p.text).join('\n')
      : '';
  } else {
    titleEl.innerText = '新增班级课表';
    const today = new Date();
    const sevenLater = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 6);
    document.getElementById('courseNameInput').value = '';
    document.getElementById('courseTermSelect').value = prepState.termFilter !== 'all' ? prepState.termFilter : '春季';
    document.getElementById('courseScheduleType').value = (prepState.termFilter === '暑假' || prepState.termFilter === '寒假') ? 'intensive' : 'weekly';
    document.getElementById('courseDayOfWeek').value = '6';
    document.getElementById('courseStartDate').value = formatDateYMD(today);
    document.getElementById('courseEndDate').value = formatDateYMD(sevenLater);
    document.getElementById('courseSkipDates').value = '';
    document.getElementById('courseStartTime').value = '09:00';
    document.getElementById('courseEndTime').value = '11:00';
    document.getElementById('courseCampusInput').value = '';
    document.getElementById('courseRoomInput').value = '';
    document.getElementById('courseLessonTitleInput').value = '';
    document.getElementById('courseLessonUrlInput').value = '';
    document.getElementById('courseClassNoteInput').value = '';
    document.getElementById('coursePropsInput').value = '';
  }

  onCourseScheduleTypeChange();
  modal.classList.add('active');
}

function closeCourseModal() {
  const modal = document.getElementById('courseModal');
  if (modal) modal.classList.remove('active');
}

function saveCourse() {
  const editId = document.getElementById('editCourseId').value;
  const name = document.getElementById('courseNameInput').value.trim();
  const term = document.getElementById('courseTermSelect').value;
  const scheduleType = document.getElementById('courseScheduleType').value;
  const dayOfWeek = Number(document.getElementById('courseDayOfWeek').value);
  const startDate = document.getElementById('courseStartDate').value;
  const endDate = document.getElementById('courseEndDate').value;
  const skipDates = document.getElementById('courseSkipDates').value
    .split(/[,，\s]+/)
    .map(s => s.trim())
    .filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s));
  const startTime = document.getElementById('courseStartTime').value || '09:00';
  const endTime = document.getElementById('courseEndTime').value || '11:00';
  const campus = document.getElementById('courseCampusInput').value.trim();
  const room = document.getElementById('courseRoomInput').value.trim();
  const lessonTitle = document.getElementById('courseLessonTitleInput').value.trim();
  const lessonUrl = document.getElementById('courseLessonUrlInput').value.trim();
  const classNote = document.getElementById('courseClassNoteInput').value.trim();
  const propsLines = document.getElementById('coursePropsInput').value
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  if (!name) {
    alert('请填写班级名称！');
    return;
  }
  if (scheduleType === 'intensive' && (!startDate || !endDate || endDate < startDate)) {
    alert('请选择有效的连上起止日期（结束日期不能早于开始日期）！');
    return;
  }

  const nowIso = new Date().toISOString();
  if (editId) {
    const existing = prepState.courses.find(c => c.id === editId);
    if (existing) {
      const prevCheckedMap = new Map((existing.props || []).map(p => [p.text, !!p.checked]));
      existing.name = name;
      existing.term = term;
      existing.scheduleType = scheduleType;
      existing.dayOfWeek = dayOfWeek;
      existing.startDate = startDate;
      existing.endDate = endDate;
      existing.skipDates = skipDates;
      existing.startTime = startTime;
      existing.endTime = endTime;
      existing.campus = campus;
      existing.room = room;
      existing.lessonTitle = lessonTitle;
      existing.lessonUrl = lessonUrl;
      existing.classNote = classNote;
      existing.props = propsLines.map((text, idx) => ({
        id: 'p-' + Date.now() + '-' + idx,
        text,
        checked: prevCheckedMap.get(text) || false
      }));
      existing.updatedAt = nowIso;
      showToast(`班级「${name}」已更新`);
    }
  } else {
    prepState.courses.push({
      id: 'course-' + Date.now(),
      name,
      term,
      scheduleType,
      dayOfWeek,
      startDate,
      endDate,
      skipDates,
      startTime,
      endTime,
      campus,
      room,
      lessonTitle,
      lessonUrl,
      classNote,
      props: propsLines.map((text, idx) => ({
        id: 'p-' + Date.now() + '-' + idx,
        text,
        checked: false
      })),
      enabled: true,
      updatedAt: nowIso
    });
    showToast(`班级「${name}」已添加到课表`);
  }

  savePrepState();
  closeCourseModal();
}

function toggleCourseEnabled(courseId) {
  const c = prepState.courses.find(x => x.id === courseId);
  if (!c) return;
  c.enabled = !c.enabled;
  c.updatedAt = new Date().toISOString();
  savePrepState();
  showToast(c.enabled ? `已启用「${c.name}」` : `已暂停「${c.name}」`);
}

function deleteCourse(courseId) {
  const c = prepState.courses.find(x => x.id === courseId);
  if (!c) return;
  if (!confirm(`确定删除班级「${c.name}」吗？`)) return;
  prepState.courses = prepState.courses.filter(x => x.id !== courseId);
  savePrepState();
  showToast('班级已删除');
}

// 快速更新课头弹窗（上完一节课一键切下一讲）
function openQuickLessonModal(courseId) {
  const c = prepState.courses.find(x => x.id === courseId);
  if (!c) return;
  document.getElementById('quickLessonCourseId').value = c.id;
  document.getElementById('quickLessonCourseLabel').innerText = `${c.name} · ${c.campus || ''} ${c.room || ''}`.trim();
  document.getElementById('quickLessonTitleInput').value = c.lessonTitle || '';
  document.getElementById('quickLessonUrlInput').value = c.lessonUrl || '';
  document.getElementById('quickLessonNoteInput').value = c.classNote || '';
  document.getElementById('quickLessonModal').classList.add('active');
}

function closeQuickLessonModal() {
  const modal = document.getElementById('quickLessonModal');
  if (modal) modal.classList.remove('active');
}

function saveQuickLesson() {
  const id = document.getElementById('quickLessonCourseId').value;
  const c = prepState.courses.find(x => x.id === id);
  if (!c) return;
  c.lessonTitle = document.getElementById('quickLessonTitleInput').value.trim();
  c.lessonUrl = document.getElementById('quickLessonUrlInput').value.trim();
  c.classNote = document.getElementById('quickLessonNoteInput').value.trim();
  c.updatedAt = new Date().toISOString();
  savePrepState();
  closeQuickLessonModal();
  showToast('课头与本班小记已更新');
}
