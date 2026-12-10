// 首页仪表盘：问候语、快速记一笔、置顶常用与今日温故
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

function renderDashboard() {
  const dash = document.getElementById('homeDashboard');
  const banner = document.getElementById('categoryBanner');
  if (!dash) return;

  const isHome = state.currentCategory === 'all' && !state.searchQuery.trim();
  dash.style.display = isHome ? '' : 'none';
  if (banner) banner.style.display = isHome ? 'none' : 'flex';
  if (!isHome) return;

  renderHeroGreeting();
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

// 📌 置顶常用
function getPinnedNotes() {
  return state.notes
    .filter(n => n.pinned)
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
        <span>点击笔记卡片上的图钉，把常翻的话术、考级路径固定在这里</span>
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

// 🎲 今日温故：同一天固定一篇，点击「换一篇」才更换
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function getTodayReviewNote() {
  if (state.notes.length === 0) return null;
  const today = getLocalDateStr();
  const saved = safeParseStorage('edugrow_review', null);
  if (saved && saved.date === today) {
    const found = state.notes.find(n => n.id === saved.id);
    if (found) return found;
  }
  const sorted = [...state.notes].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const pick = sorted[hashString(today) % sorted.length];
  localStorage.setItem('edugrow_review', JSON.stringify({ date: today, id: pick.id }));
  return pick;
}

function shuffleReview(event) {
  if (event) event.stopPropagation();
  if (state.notes.length === 0) return;
  const current = getTodayReviewNote();
  const pool = state.notes.filter(n => !current || n.id !== current.id);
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

// ⚡ 快速记一笔：回车或点击按钮保存为草稿笔记
function submitQuickCapture() {
  const input = document.getElementById('quickCaptureInput');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const categoryId = state.currentCategory !== 'all'
    ? state.currentCategory
    : (state.categories[0]?.id || 'general');
  const title = text.length > 20 ? text.slice(0, 20) + '…' : text;

  state.notes.unshift({
    id: 'note-' + Date.now(),
    categoryId,
    title,
    content: text,
    tags: ['草稿'],
    colorClass: '',
    date: getLocalDateStr(),
    updatedAt: new Date().toISOString()
  });

  input.value = '';
  saveState();
  renderNotes();
  showToast('已存为草稿笔记，稍后可点开补充完善');
}

function handleQuickCaptureKey(event) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  submitQuickCapture();
}
