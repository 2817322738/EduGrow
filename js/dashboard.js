// 欢迎首页工作台：问候语、高频动作直达、今日最优先联动聚焦、四大核心模块卡片、精简置顶常用与今日温故
const MAX_PINNED = 6;

const CARD_ACCENTS = {
  '': '#6366F1',
  'color-indigo': '#6366F1',
  'color-emerald': '#10B981',
  'color-blue': '#3B82F6',
  'color-amber': '#F59E0B',
  'color-rose': '#F43F5E',
  'color-purple': '#8B5CF6',
  'color-cyan': '#06B6D4'
};

function getNoteAccent(note) {
  return CARD_ACCENTS[(note && note.colorClass) || ''] || '#6366F1';
}

function isHomeViewActive() {
  const el = document.getElementById('homeView');
  return !!(el && el.style.display !== 'none');
}

function openHomeView() {
  const homeView = document.getElementById('homeView');
  const notesView = document.getElementById('notesView');
  const prepView = document.getElementById('prepView');
  const todoView = document.getElementById('todoView');
  if (homeView) homeView.style.display = 'flex';
  document.getElementById('primaryView').style.display='none';
  if (notesView) notesView.style.display = 'none';
  if (prepView) prepView.style.display = 'none';
  if (todoView) todoView.style.display = 'none';

  try {
    localStorage.setItem('edugrow_active_view', 'home');
    if (typeof pushViewHistory === 'function') {
      pushViewHistory('home');
    }
  } catch (e) {}

  document.querySelectorAll('.sidebar .nav-item').forEach(el => el.classList.remove('active'));
  const navHome = document.getElementById('navItemHome');
  if (navHome) navHome.classList.add('active');

  renderDashboard();
  if (typeof syncSearchBarContext === 'function') syncSearchBarContext('notes');
  toggleMobileSidebar(false);
}

function renderDashboard() {
  const homeView = document.getElementById('homeView');
  if (!homeView) return;

  renderHeroGreeting();
  renderHomeFocusRow();
  renderHomeModulesGrid();
  renderPinnedList();
  renderReviewCard();
}

// 问候语与日期
function renderHeroGreeting() {
  const now = new Date();
  const h = now.getHours();
  let greet = '晚上好';
  if (h < 5) greet = '夜深了';
  else if (h < 11) greet = '早上好';
  else if (h < 13) greet = '中午好';
  else if (h < 18) greet = '下午好';

  const weekday = '日一二三四五六'[now.getDay()];
  const greetEl = document.getElementById('heroGreeting');
  const dateEl = document.getElementById('heroDate');
  if (greetEl) greetEl.innerText = `${greet}，老师`;
  if (dateEl) dateEl.innerText = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weekday}`;
}

// 今日核心聚焦双看板：左侧「下次上什么课 / 体验课提醒」+ 右侧「最紧迫 To Do 提醒」
function renderHomeFocusRow() {
  const row = document.getElementById('homeFocusRow');
  if (!row) return;

  // 1. 下次上什么课 / 体验课焦点卡
  let prepKicker = '下次上什么课';
  let prepTitle = '暂未排课 · 点击配置课表或进入体验课 SOP';
  let prepMeta = '体验课多场次打勾清单与话术已就绪';
  let prepBadge = '去排课 / SOP';
  let prepCta = '打开体验课 SOP';
  let prepToneClass = 'tone-class';
  let prepAction = "openPrepView(); if (typeof switchPrepSubTab === 'function') switchPrepSubTab('trial-lesson');";

  const nextClass = (typeof getNextUpcomingClass === 'function') ? getNextUpcomingClass() : null;
  if (nextClass && nextClass.course) {
    const c = nextClass.course;
    prepKicker = '下次授课提醒';
    prepTitle = `${c.title || '下次课程'}${c.campus || c.room ? ` · ${[c.campus, c.room].filter(Boolean).join(' ')}` : ''}`;
    prepMeta = `${nextClass.timeLabel || '按课表时间上课'}${c.topic ? ` · ${c.topic}` : ''}`;
    prepBadge = nextClass.countdownText || '即将上课';
    prepCta = '查看课前清单';
    prepAction = "openPrepView(); if (typeof switchPrepSubTab === 'function') switchPrepSubTab('daily');";
  } else if (typeof getActiveTrialSession === 'function' && typeof getStagesProgress === 'function') {
    const sess = getActiveTrialSession();
    const prog = getStagesProgress(sess.stages);
    const totalSessions = (typeof trialLessonState !== 'undefined' && Array.isArray(trialLessonState.sessions))
      ? trialLessonState.sessions.length
      : 1;
    prepKicker = totalSessions > 1 ? `体验课提醒（共 ${totalSessions} 节）` : '体验课实战提醒';
    prepTitle = sess.name || '体验课场次 1';
    prepMeta = `${sess.trialVersion===27 ? "下一项" : "旧版待核"} · ${next27(sess.stages)}`;
    prepBadge = prog.done === prog.total && prog.total > 0 ? '全部就绪' : `待完成 ${prog.total - prog.done} 项`;
    prepCta = '继续打勾准备';
  }

  // 2. 最紧迫 To Do 焦点卡
  let todoTitle = '暂无待办事项，当前节奏很稳';
  let todoMeta = '点击进入 To Do 日程添加 DDL、优先级与备注';
  let todoBadge = '全部清空';
  let todoCta = '添加待办';
  let todoToneClass = 'tone-todo';

  if (typeof todoState !== 'undefined' && Array.isArray(todoState.items)) {
    const activeItems = todoState.items.filter(i => !i.done);
    if (activeItems.length > 0) {
      const pWeight = { high: 0, medium: 1, low: 2 };
      const pLabel = { high: '高优先', medium: '中优先', low: '低优先' };
      const sorted = [...activeItems].sort((a, b) => {
        const da = a.ddl || '9999-12-31';
        const db = b.ddl || '9999-12-31';
        if (da !== db) return da.localeCompare(db);
        return (pWeight[a.priority] ?? 1) - (pWeight[b.priority] ?? 1);
      });
      const top = sorted[0];
      todoTitle = top.title || '待办任务';
      const restText = activeItems.length > 1 ? `（共 ${activeItems.length} 项未完成）` : '';
      todoMeta = `${pLabel[top.priority] || '待办'}${top.ddl ? ` · DDL ${top.ddl}` : ''}${top.note ? ` · ${top.note.slice(0, 32)}` : ''} ${restText}`.trim();
      todoCta = '立即去处理';

      if (top.ddl && typeof getDayDiffFromToday === 'function') {
        const diff = getDayDiffFromToday(top.ddl);
        if (diff < 0) {
          todoBadge = `已逾期 ${Math.abs(diff)} 天`;
          todoToneClass = 'tone-todo is-urgent';
        } else if (diff === 0) {
          todoBadge = '今天截止';
          todoToneClass = 'tone-todo is-urgent';
        } else if (diff === 1) {
          todoBadge = '明天截止';
          todoToneClass = 'tone-todo is-soon';
        } else {
          todoBadge = `剩 ${diff} 天`;
        }
      } else {
        todoBadge = top.priority === 'high' ? '高优先级' : `待办 ${activeItems.length} 项`;
        if (top.priority === 'high') todoToneClass = 'tone-todo is-soon';
      }
    }
  }

  row.innerHTML = `
    <div class="home-focus-card ${prepToneClass}" onclick="${prepAction}">
      <div class="home-focus-top">
        <span class="home-focus-kicker">
          <span class="home-focus-icon"><i class="fa-solid fa-chalkboard-user"></i></span>
          ${escapeHtml(prepKicker)}
        </span>
        <span class="home-focus-badge">${escapeHtml(prepBadge)}</span>
      </div>
      <div class="home-focus-title">${escapeHtml(prepTitle)}</div>
      <div class="home-focus-bottom">
        <div class="home-focus-meta">${escapeHtml(prepMeta)}</div>
        <span class="home-focus-cta">${escapeHtml(prepCta)} <i class="fa-solid fa-arrow-right"></i></span>
      </div>
    </div>
    <div class="home-focus-card ${todoToneClass} ${todoBadge==="全部清空"?"empty-todo":""}" onclick="openTodoView()">
      <div class="home-focus-top">
        <span class="home-focus-kicker">
          <span class="home-focus-icon"><i class="fa-solid fa-bell"></i></span>
          接下来最先做（To Do）
        </span>
        <span class="home-focus-badge">${escapeHtml(todoBadge)}</span>
      </div>
      <div class="home-focus-title">${escapeHtml(todoTitle)}</div>
      <div class="home-focus-bottom">
        <div class="home-focus-meta">${escapeHtml(todoMeta)}</div>
        <span class="home-focus-cta">${escapeHtml(todoCta)} <i class="fa-solid fa-arrow-right"></i></span>
      </div>
    </div>
  `;
}

// 四大核心栏目大卡片（与左侧 4 个主导航一一对应）
function renderHomeModulesGrid() {
  const grid = document.getElementById('homeModulesGrid');
  if (!grid) return;

  const notesCount = Array.isArray(state.notes) ? state.notes.length : 0;
  const catCount = Array.isArray(state.categories) ? state.categories.length : 0;
  const galleryCount = (typeof galleryState !== 'undefined' && Array.isArray(galleryState.items))
    ? galleryState.items.length
    : 6;

  let trialSummary = '季度课表 · 体验课 SOP · 第一节课 SOP';
  if (typeof trialLessonState !== 'undefined' && Array.isArray(trialLessonState.sessions)) {
    const sess = getActiveTrialSession();
    const prog = getStagesProgress(sess.stages);
    trialSummary = `体验课「${sess.name}」${prog.done}/${prog.total} · 含第一节课 SOP`;
  }

  let todoSummary = 'DDL 月历标记 · 优先级提醒与备注';
  if (typeof todoState !== 'undefined' && Array.isArray(todoState.items)) {
    const activeCnt = todoState.items.filter(i => !i.done).length;
    todoSummary = activeCnt > 0 ? `当前有 ${activeCnt} 项待完成日程，点击查看 DDL 月历` : '当前待办已全部清零，随时记录新安排';
  }

  grid.innerHTML = `
    <div class="home-module-card" style="--mod-accent:#6366F1;" onclick="selectCategory('all')">
      <div class="home-module-icon"><i class="fa-solid fa-layer-group"></i></div>
      <div class="home-module-body">
        <div class="home-module-head">
          <h4>全部知识笔记</h4>
          <span class="home-module-pill">${notesCount} 篇</span>
        </div>
        <p>内置 ${catCount} 个专业成长维度分类、标签检索与家长沟通话术库</p>
      </div>
      <i class="fa-solid fa-chevron-right home-module-arrow"></i>
    </div>

    <div class="home-module-card home-private-block" style="--mod-accent:#10B981;" onclick="openPrepView()">
      <div class="home-module-icon"><i class="fa-solid fa-chalkboard"></i></div>
      <div class="home-module-body">
        <div class="home-module-head">
          <h4>授课准备</h4>
          <span class="home-module-pill">3 合 1</span>
        </div>
        <p>${escapeHtml(trialSummary)}</p>
      </div>
      <i class="fa-solid fa-chevron-right home-module-arrow"></i>
    </div>

    <div class="home-module-card" style="--mod-accent:#F59E0B;" onclick="openTextbookGalleryModal()">
      <div class="home-module-icon"><i class="fa-solid fa-book-open-reader"></i></div>
      <div class="home-module-body">
        <div class="home-module-head">
          <h4>课本图文全景画册</h4>
          <span class="home-module-pill">${galleryCount} 图</span>
        </div>
        <p>Bridge UP 课本配套高清图文拆解，支持全屏灯箱与家长演示</p>
      </div>
      <i class="fa-solid fa-chevron-right home-module-arrow"></i>
    </div>

    <div class="home-module-card home-private-block" style="--mod-accent:#F43F5E;" onclick="openTodoView()">
      <div class="home-module-icon"><i class="fa-solid fa-calendar-check"></i></div>
      <div class="home-module-body">
        <div class="home-module-head">
          <h4>To Do 日程备忘录</h4>
          <span class="home-module-pill">月历 DDL</span>
        </div>
        <p>${escapeHtml(todoSummary)}</p>
      </div>
      <i class="fa-solid fa-chevron-right home-module-arrow"></i>
    </div>
  `;
}

// 置顶常用
function getPinnedNotes() {
  return state.notes
    .filter(n => n.pinned && n.id!=='note-trial-lesson-sop')
    .sort((a, b) => String(a.pinnedAt || '').localeCompare(String(b.pinnedAt || '')));
}

function renderPinnedList() {
  const list = document.getElementById('pinnedList');
  const hint = document.getElementById('pinnedCountHint');
  if (!list) return;

  const pinned = getPinnedNotes();
  if (hint) hint.innerText = `${pinned.length} / ${MAX_PINNED}`;

  if (pinned.length === 0) {
    list.innerHTML = `
      <div class="pinned-empty">
        <i class="fa-solid fa-thumbtack"></i>
        <span>在「全部知识笔记」中点击图钉，把常翻的话术、考级路径固定在这里</span>
      </div>`;
    return;
  }

  list.innerHTML = pinned.map(note => {
    const cat = state.categories.find(c => c.id === note.categoryId) || { name: '通用' };
    return `
      <div class="pinned-card" style="--card-accent:${getNoteAccent(note)};" onclick="openDetailModal('${note.id}')" title="${escapeHtml(note.title)}">
        <div class="pinned-card-top">
          <span class="pinned-cat">${escapeHtml(cat.name)}</span>
          <button class="pinned-unpin" title="取消置顶" onclick="togglePinNote(event, '${note.id}')">
            <i class="fa-solid fa-thumbtack"></i>
          </button>
        </div>
        <div class="pinned-title">${escapeHtml(note.title)}</div>
      </div>`;
  }).join('');
}

// 今日温故：同一天固定一篇，点击「换一篇」才更换
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function getTodayReviewNote() {
  const pool27=state.notes.filter(n=>n.id!=='note-trial-lesson-sop');
  if(!pool27.length)return null;
  const today = getLocalDateStr();
  const saved = safeParseStorage('edugrow_review', null);
  if (saved && saved.date === today) {
    const found = pool27.find(n => n.id === saved.id);
    if (found) return found;
  }
  const sorted = pool27.sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const pick = sorted[hashString(today) % sorted.length];
  localStorage.setItem('edugrow_review', JSON.stringify({ date: today, id: pick.id }));
  return pick;
}

function shuffleReview(event) {
  if (event) event.stopPropagation();
  if (state.notes.length === 0) return;
  const current = getTodayReviewNote();
  if(!current)return;
  const pool = state.notes.filter(n => n.id!=='note-trial-lesson-sop' && n.id !== current.id);
  const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : current;
  localStorage.setItem('edugrow_review', JSON.stringify({ date: getLocalDateStr(), id: pick.id }));
  renderReviewCard();
}

function renderReviewCard() {
  const card = document.getElementById('reviewCard');
  if (!card) return;
  const note = getTodayReviewNote();

  const head = `
    <div class="section-head">
      <h3>
        <svg class="ui-line-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
        </svg>
        今日温故
      </h3>
      ${note ? `<button class="btn-review-shuffle" onclick="shuffleReview(event)"><i class="fa-solid fa-rotate"></i> 换一篇</button>` : ''}
    </div>`;

  if (!note) {
    card.innerHTML = head + `<div class="review-empty">还没有笔记，先记下第一条教学灵感吧</div>`;
    return;
  }

  const cat = state.categories.find(c => c.id === note.categoryId) || { name: '通用' };
  card.innerHTML = head + `
    <div class="review-body" style="--card-accent:${getNoteAccent(note)};" onclick="openDetailModal('${note.id}')">
      <span class="review-cat">${escapeHtml(cat.name)}</span>
      <div class="review-title">${escapeHtml(note.title)}</div>
      <div class="review-snippet">${escapeHtml(toPlainText(note.content, 80))}</div>
    </div>`;
}
