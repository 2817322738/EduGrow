// 学情反馈生成器：1对1私聊家长（三明治结构）+ 班级群课堂总结与作业通知，支持自定义标签库与同进度复用
const FEEDBACK_STORAGE_KEY = 'edugrow_feedback_state';

let feedbackState = {
  praiseTags: [],
  suggestTags: [],
  homeworkTags: [],
  studentsByCourse: {},
  lastDraft: {
    keyPoints: '',
    homeworkExtra: '',
    reminder: ''
  },
  updatedAt: ''
};

// 当前弹窗会话态（不落盘）
let fbSession = {
  mode: 'private', // private | group
  tone: 'warm',    // warm | pro | brief
  courseId: '',
  selectedPraises: new Set(),
  selectedSuggests: new Set(),
  selectedHomeworks: new Set()
};

function createDefaultFeedbackState() {
  return {
    praiseTags: [
      '主动举手发言',
      '发音清晰自信',
      '词汇拼写扎实',
      '阅读抓重点快',
      '课堂专注度高',
      '小组互动配合棒'
    ],
    suggestTags: [
      '回家多听两遍课文音频',
      '巩固核心句型朗读',
      '注意单词拼写与书写占格',
      '鼓励大胆开口说完整句',
      '按时完成配套练习'
    ],
    homeworkTags: [
      'Workbook 配套练习册',
      'Vocabulary Builder 单词小超市',
      '课文与句型跟读打卡',
      '配套课后绘本阅读',
      '复习本课知识清单'
    ],
    studentsByCourse: {},
    lastDraft: {
      keyPoints: '',
      homeworkExtra: '',
      reminder: ''
    },
    updatedAt: ''
  };
}

function initFeedbackData() {
  const saved = safeParseStorage(FEEDBACK_STORAGE_KEY, null);
  const defaults = createDefaultFeedbackState();
  if (saved && typeof saved === 'object') {
    feedbackState = {
      praiseTags: Array.isArray(saved.praiseTags) && saved.praiseTags.length ? saved.praiseTags : defaults.praiseTags,
      suggestTags: Array.isArray(saved.suggestTags) && saved.suggestTags.length ? saved.suggestTags : defaults.suggestTags,
      homeworkTags: Array.isArray(saved.homeworkTags) && saved.homeworkTags.length ? saved.homeworkTags : defaults.homeworkTags,
      studentsByCourse: (saved.studentsByCourse && typeof saved.studentsByCourse === 'object') ? saved.studentsByCourse : {},
      lastDraft: (saved.lastDraft && typeof saved.lastDraft === 'object') ? { ...defaults.lastDraft, ...saved.lastDraft } : defaults.lastDraft,
      updatedAt: saved.updatedAt || ''
    };
  } else {
    feedbackState = defaults;
  }
}

function saveFeedbackState(skipCloudPush = false) {
  feedbackState.updatedAt = new Date().toISOString();
  localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbackState));
  if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
    pushDataToCloud();
  }
}

// ==========================================
// 🪟 打开 / 关闭学情反馈生成器弹窗
// ==========================================
function openFeedbackModal(courseId = '') {
  const modal = document.getElementById('feedbackModal');
  if (!modal) return;

  fbSession.selectedPraises = new Set();
  fbSession.selectedSuggests = new Set();
  fbSession.selectedHomeworks = new Set(feedbackState.homeworkTags.slice(0, 2));

  // 填充班级下拉框
  const select = document.getElementById('fbCourseSelect');
  if (select) {
    const courses = (typeof prepState !== 'undefined' && Array.isArray(prepState.courses)) ? prepState.courses : [];
    select.innerHTML = `<option value="">— 手动填写班级 —</option>` +
      courses.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}（${escapeHtml(c.term || '')}${c.campus ? ' · ' + escapeHtml(c.campus) : ''}）</option>`).join('');

    if (courseId && courses.some(c => c.id === courseId)) {
      select.value = courseId;
      fbSession.courseId = courseId;
    } else if (!courseId && courses.length > 0) {
      const next = (typeof getUpcomingOccurrences === 'function') ? getUpcomingOccurrences()[0] : null;
      const pickId = next ? next.course.id : courses[0].id;
      select.value = pickId;
      fbSession.courseId = pickId;
    } else {
      select.value = '';
      fbSession.courseId = '';
    }
  }

  applySelectedCourseToFeedback();

  // 恢复上次群总结草稿（方便同进度班 5 秒复用）
  const kpEl = document.getElementById('fbKeyPointsInput');
  const hwExtraEl = document.getElementById('fbHomeworkExtraInput');
  const studentEl = document.getElementById('fbStudentNameInput');
  const detailEl = document.getElementById('fbCustomDetailInput');
  if (kpEl) kpEl.value = feedbackState.lastDraft.keyPoints || '';
  if (hwExtraEl) hwExtraEl.value = feedbackState.lastDraft.homeworkExtra || '';
  if (studentEl) studentEl.value = '';
  if (detailEl) detailEl.value = '';

  switchFeedbackMode(fbSession.mode);
  renderFeedbackChips();
  renderFeedbackStudentChips();
  updateFeedbackPreview();

  modal.classList.add('active');
}

function closeFeedbackModal() {
  const modal = document.getElementById('feedbackModal');
  if (modal) modal.classList.remove('active');
}

function onFeedbackCourseChange() {
  const select = document.getElementById('fbCourseSelect');
  fbSession.courseId = select ? select.value : '';
  applySelectedCourseToFeedback();
  renderFeedbackStudentChips();
  updateFeedbackPreview();
}

function applySelectedCourseToFeedback() {
  const classNameEl = document.getElementById('fbClassNameInput');
  const lessonEl = document.getElementById('fbLessonTitleInput');
  const reminderEl = document.getElementById('fbReminderInput');

  const courses = (typeof prepState !== 'undefined' && Array.isArray(prepState.courses)) ? prepState.courses : [];
  const course = courses.find(c => c.id === fbSession.courseId);

  if (course) {
    if (classNameEl) classNameEl.value = course.name || '';
    if (lessonEl) lessonEl.value = course.lessonTitle || '';
    if (reminderEl) {
      const occ = (typeof computeNextOccurrence === 'function') ? computeNextOccurrence(course) : null;
      if (occ) {
        const dayStr = formatRelativeDayLabel(occ.dateStr);
        reminderEl.value = `下次上课时间：${dayStr} ${course.startTime}–${course.endTime}${course.campus ? '（' + course.campus + (course.room ? ' ' + course.room : '') + '）' : ''}，请提前带好课本和练习册～`;
      } else {
        reminderEl.value = feedbackState.lastDraft.reminder || '请记得带好课本与练习册，按时打卡复习～';
      }
    }
  } else {
    if (classNameEl && !classNameEl.value) classNameEl.value = '';
    if (lessonEl && !lessonEl.value) lessonEl.value = '';
    if (reminderEl && !reminderEl.value) reminderEl.value = feedbackState.lastDraft.reminder || '请记得带好课本与练习册，按时打卡复习～';
  }
}

function switchFeedbackMode(mode) {
  fbSession.mode = mode === 'group' ? 'group' : 'private';
  const btnPriv = document.getElementById('fbTabPrivate');
  const btnGrp = document.getElementById('fbTabGroup');
  const panePriv = document.getElementById('fbPrivateFields');
  const paneGrp = document.getElementById('fbGroupFields');

  if (btnPriv) btnPriv.classList.toggle('active', fbSession.mode === 'private');
  if (btnGrp) btnGrp.classList.toggle('active', fbSession.mode === 'group');
  if (panePriv) panePriv.style.display = fbSession.mode === 'private' ? 'flex' : 'none';
  if (paneGrp) paneGrp.style.display = fbSession.mode === 'group' ? 'flex' : 'none';

  updateFeedbackPreview();
}

function selectFeedbackTone(tone) {
  fbSession.tone = tone;
  document.querySelectorAll('.fb-tone-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tone') === tone);
  });
  updateFeedbackPreview();
}

// ==========================================
// 🏷️ 常用学生名单 & 自定义标签库
// ==========================================
function renderFeedbackStudentChips() {
  const container = document.getElementById('fbStudentChips');
  if (!container) return;
  const key = fbSession.courseId || '_global';
  const students = Array.isArray(feedbackState.studentsByCourse[key]) ? feedbackState.studentsByCourse[key] : [];

  if (students.length === 0) {
    container.innerHTML = `<span class="fb-chip-hint">输入学生姓名后点右侧「存为常用」，下次一键点选</span>`;
    return;
  }

  container.innerHTML = students.map(name => `
    <span class="fb-chip student" onclick="pickFeedbackStudent('${escapeHtml(name)}')">
      <span>${escapeHtml(name)}</span>
      <button type="button" class="fb-chip-del" title="移除" onclick="removeFeedbackStudent(event, '${escapeHtml(name)}')"><i class="fa-solid fa-xmark"></i></button>
    </span>`).join('');
}

function pickFeedbackStudent(name) {
  const input = document.getElementById('fbStudentNameInput');
  if (input) input.value = name;
  updateFeedbackPreview();
}

function saveFeedbackStudent() {
  const input = document.getElementById('fbStudentNameInput');
  const name = input ? input.value.trim() : '';
  if (!name) {
    showToast('请先输入学生姓名');
    return;
  }
  const key = fbSession.courseId || '_global';
  if (!Array.isArray(feedbackState.studentsByCourse[key])) {
    feedbackState.studentsByCourse[key] = [];
  }
  if (!feedbackState.studentsByCourse[key].includes(name)) {
    feedbackState.studentsByCourse[key].push(name);
    saveFeedbackState();
    renderFeedbackStudentChips();
    showToast(`已将「${name}」加入常用名单`);
  }
}

function removeFeedbackStudent(event, name) {
  if (event) event.stopPropagation();
  const key = fbSession.courseId || '_global';
  if (!Array.isArray(feedbackState.studentsByCourse[key])) return;
  feedbackState.studentsByCourse[key] = feedbackState.studentsByCourse[key].filter(n => n !== name);
  saveFeedbackState();
  renderFeedbackStudentChips();
}

function renderFeedbackChips() {
  renderTagGroup('fbPraiseChips', feedbackState.praiseTags, fbSession.selectedPraises, 'praise');
  renderTagGroup('fbSuggestChips', feedbackState.suggestTags, fbSession.selectedSuggests, 'suggest');
  renderTagGroup('fbHomeworkChips', feedbackState.homeworkTags, fbSession.selectedHomeworks, 'homework');
}

function renderTagGroup(containerId, list, selectedSet, kind) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = list.map((tag, idx) => `
    <span class="fb-chip ${kind} ${selectedSet.has(tag) ? 'selected' : ''}" onclick="toggleFeedbackTag('${kind}', ${idx})">
      <span>${escapeHtml(tag)}</span>
      <button type="button" class="fb-chip-del" title="删除标签" onclick="deleteFeedbackTag(event, '${kind}', ${idx})"><i class="fa-solid fa-xmark"></i></button>
    </span>`).join('');
}

function getTagArrayAndSet(kind) {
  if (kind === 'praise') return { arr: feedbackState.praiseTags, set: fbSession.selectedPraises };
  if (kind === 'suggest') return { arr: feedbackState.suggestTags, set: fbSession.selectedSuggests };
  return { arr: feedbackState.homeworkTags, set: fbSession.selectedHomeworks };
}

function toggleFeedbackTag(kind, idx) {
  const { arr, set } = getTagArrayAndSet(kind);
  const tag = arr[idx];
  if (!tag) return;
  if (set.has(tag)) set.delete(tag);
  else set.add(tag);
  renderFeedbackChips();
  updateFeedbackPreview();
}

function addFeedbackCustomTag(kind) {
  const inputId = kind === 'praise' ? 'fbNewPraiseInput' : (kind === 'suggest' ? 'fbNewSuggestInput' : 'fbNewHomeworkInput');
  const input = document.getElementById(inputId);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const { arr, set } = getTagArrayAndSet(kind);
  if (!arr.includes(text)) {
    arr.push(text);
  }
  set.add(text);
  input.value = '';
  saveFeedbackState();
  renderFeedbackChips();
  updateFeedbackPreview();
}

function handleFeedbackTagKey(event, kind) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  addFeedbackCustomTag(kind);
}

function deleteFeedbackTag(event, kind, idx) {
  if (event) event.stopPropagation();
  const { arr, set } = getTagArrayAndSet(kind);
  const tag = arr[idx];
  if (!tag) return;
  arr.splice(idx, 1);
  set.delete(tag);
  saveFeedbackState();
  renderFeedbackChips();
  updateFeedbackPreview();
}

// ==========================================
// ✍️ 实时生成微信纯净文案 & 一键复制
// ==========================================
function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return '上午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

function updateFeedbackPreview() {
  const preview = document.getElementById('feedbackPreviewText');
  if (!preview) return;

  const className = (document.getElementById('fbClassNameInput')?.value || '').trim();
  const lessonTitle = (document.getElementById('fbLessonTitleInput')?.value || '').trim();
  const greet = getTimeGreeting();
  const today = new Date();
  const dateLabel = `${today.getMonth() + 1}月${today.getDate()}日`;

  if (fbSession.mode === 'group') {
    const keyPoints = (document.getElementById('fbKeyPointsInput')?.value || '').trim();
    const hwExtra = (document.getElementById('fbHomeworkExtraInput')?.value || '').trim();
    const reminder = (document.getElementById('fbReminderInput')?.value || '').trim();

    // 静默记忆本次群总结草稿，方便同进度班复用
    feedbackState.lastDraft = { keyPoints, homeworkExtra: hwExtra, reminder };
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbackState));

    const lines = [];
    lines.push(`各位家长${greet}！跟大家同步一下今天（${dateLabel}）${className ? `【${className}】` : ''}的课堂总结与课后安排～`);
    lines.push('');
    if (lessonTitle) lines.push(`📖 今日课头：${lessonTitle}`);
    if (keyPoints) lines.push(`🎯 核心重点：\n${keyPoints}`);

    const hwList = Array.from(fbSession.selectedHomeworks);
    if (hwExtra) hwList.push(hwExtra);
    if (hwList.length > 0) {
      lines.push('');
      lines.push(`📝 课后巩固任务：`);
      hwList.forEach((h, i) => lines.push(`${i + 1}. ${h}`));
    }

    if (reminder) {
      lines.push('');
      lines.push(`⏰ 温馨提醒：${reminder}`);
    }
    lines.push('');
    lines.push('孩子们今天都很棒，辛苦家长们在家督促完成巩固练习，有任何问题随时在群里或私信联系我 🌟');

    preview.value = lines.join('\n');
    return;
  }

  // 模式 1：1对1 私聊家长
  const student = (document.getElementById('fbStudentNameInput')?.value || '').trim() || '宝贝';
  const detail = (document.getElementById('fbCustomDetailInput')?.value || '').trim();
  const praises = Array.from(fbSession.selectedPraises);
  const suggests = Array.from(fbSession.selectedSuggests);

  const lines = [];
  if (fbSession.tone === 'brief') {
    lines.push(`家长${greet}！同步一下${student}今天${className ? `在${className}` : ''}的课堂情况：`);
    if (lessonTitle) lines.push(`📖 今日内容：${lessonTitle}`);
    if (praises.length || detail) {
      const pText = [praises.join('、'), detail].filter(Boolean).join('；');
      lines.push(`✨ 亮点：${pText}`);
    }
    if (suggests.length) {
      lines.push(`💡 小建议：${suggests.join('；')}。`);
    }
    lines.push('继续加油！有问题随时联系我～');
  } else if (fbSession.tone === 'pro') {
    lines.push(`${student}家长${greet}，向您反馈孩子今日（${dateLabel}）${className ? `在${className}` : ''}的学习情况：`);
    lines.push('');
    if (lessonTitle) lines.push(`【今日课题】${lessonTitle}`);
    if (praises.length || detail) {
      const pParts = [];
      if (praises.length) pParts.push(`课堂上${praises.join('，')}`);
      if (detail) pParts.push(detail);
      lines.push(`【课堂表现】${pParts.join('。')}。`);
    }
    if (suggests.length) {
      lines.push(`【课后巩固建议】建议回家重点关注：${suggests.join('；')}，帮助知识进一步内化。`);
    }
    lines.push('');
    lines.push('感谢家长的配合与支持，如有学习规划或考级衔接方面的疑问，随时沟通交流。');
  } else {
    // warm（默认温暖亲切版）
    lines.push(`家长${greet}！跟您同步一下 ${student} 今天${className ? `在 ${className} ` : ''}的课堂表现～`);
    lines.push('');
    if (lessonTitle) lines.push(`📖 今日内容：${lessonTitle}`);
    if (praises.length || detail) {
      const pParts = [];
      if (praises.length) pParts.push(`今天${student}在课堂上表现很棒，${praises.join('，')}`);
      if (detail) pParts.push(detail);
      lines.push(`✨ 课堂亮点：${pParts.join('！')}～`);
    }
    if (suggests.length) {
      lines.push(`💡 课后小建议：回家可以${suggests.join('，')}，巩固一下今天学到的内容。`);
    }
    lines.push('');
    lines.push('孩子今天状态很好，继续保持！有任何问题随时联系我 🌟');
  }

  preview.value = lines.join('\n');
}

async function copyFeedbackText() {
  const preview = document.getElementById('feedbackPreviewText');
  if (!preview || !preview.value.trim()) {
    showToast('当前没有可复制的内容');
    return;
  }
  const text = preview.value;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      preview.select();
      document.execCommand('copy');
    }
    showToast('已复制到剪贴板，直接去微信粘贴发送吧！');
  } catch (e) {
    preview.select();
    document.execCommand('copy');
    showToast('已复制到剪贴板，直接去微信粘贴发送吧！');
  }
}
