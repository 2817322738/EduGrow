// 第一节课全流程 SOP 交互式可勾选模块（按 8 个时间阶段分组，支持打勾、增删步骤、一键复制话术与重置开新班）
const FIRST_LESSON_STORAGE_KEY = 'edugrow_first_lesson_sop';

function createDefaultFirstLessonState() {
  return {
    stages: [
      {
        id: 'fl-s1',
        timeLabel: '收到报名 / 缴费提醒',
        items: [
          { id: 'fl-1', text: '用天策加家长微信（企微工作台 → 天策 → 选班 → 选学生 → 发送好友验证）', checked: false },
          { id: 'fl-2', text: '加上家长后发送自我介绍与进群预告私聊话术', checked: false }
        ],
        scripts: [
          {
            label: '加上好友后私聊话术',
            text: 'xxx家长您好！我是国际素养秋季课程（自然拼读短期班）的任课老师xxx，秋季（短期班）的课程是由我来跟小朋友一起学习噢。开课前我会拉您进班级群，方便发布通知和沟通交流~'
          }
        ]
      },
      {
        id: 'fl-s2',
        timeLabel: '建好群之后',
        items: [
          { id: 'fl-3', text: '规范修改群名（参考：【学而思国际】老师名+期次+校区+上课时间）', checked: false },
          { id: 'fl-4', text: '完成群管理设置：关闭成员修改群名、禁止相互加联系人、开启群聊确认', checked: false },
          { id: 'fl-5', text: '在班级群发送建群通知与上课时间提醒（可附课程大纲）', checked: false },
          { id: 'fl-6', text: '后续新加的家长拉群后单独私聊确认是否能看到群聊', checked: false }
        ],
        scripts: [
          {
            label: '建群后群内通知',
            text: '家长们好，这是咱们寒假周末班的班群~后续的通知和任务都会在群里发布，再次提醒咱们寒假上课的时间是：.......，如果有其他安排可以提前联系我，期待寒假和小朋友见面哟。'
          },
          {
            label: '后加家长拉群私聊',
            text: '家长您好，我是国际素养寒假班的任课老师xxx，已经拉您进班级群啦，后续的作业和通知都会在群中发布，您看看能不能看到群聊？'
          },
          {
            label: '群内发课程大纲（可选）',
            text: '家长们好，这是咱们寒假课程的大纲，有任何问题都可以在群上提出或私聊我噢~'
          }
        ]
      },
      {
        id: 'fl-s3',
        timeLabel: '提前两到三天',
        items: [
          { id: 'fl-7', text: '核对确认全班家长都已经加上微信并入群', checked: false },
          { id: 'fl-8', text: '在班级群内发布第一讲预习任务并引导回复确认', checked: false }
        ],
        scripts: [
          {
            label: '第一讲预习任务话术',
            text: '@所有人 登登！第一讲预习挑战来啦！\n请小朋友们跟着Alphabet字母歌一起唱~先熟悉二十六个字母朋友更有助于咱们开始学习噢！\n有任何问题欢迎和我沟通交流~\n（此条消息收到请回复：1）'
          }
        ]
      },
      {
        id: 'fl-s4',
        timeLabel: '提前一天',
        items: [
          { id: 'fl-9', text: '用姓名牌提前给班上的每一位小朋友写好名牌', checked: false },
          { id: 'fl-10', text: '班级群再次提醒上课时间、教室地点及需要携带的文具（铅笔/橡皮/彩笔）', checked: false }
        ],
        scripts: [
          {
            label: '开课前一天群提醒',
            text: '亲爱的大朋友小朋友们，咱们明天就开始秋季的第一讲内容啦，再次提醒大家一下上课时间地点：\n上课时间：每周二 18:30-20:30，建议提前10分钟到达教室，帮助孩子提前适应课堂环境噢\n上课地点：星汇云锦校区103教室\n温馨提示：请帮小朋友们准备好铅笔和橡皮，方便咱们课上做练习噢！'
          }
        ]
      },
      {
        id: 'fl-s5',
        timeLabel: '上课当天（到校与教室准备）',
        items: [
          { id: 'fl-11', text: '提前至少 1 小时到达校区（首次到校更早，先录指纹）', checked: false },
          { id: 'fl-12', text: '去讲义室按指纹打卡签到（务必在课前 90 分钟至前 20 分钟内打卡）', checked: false },
          { id: 'fl-13', text: '找讲义室老师领教室签到表和新课本（第 2 节起在教室对应格子拿签到表和课前测）', checked: false },
          { id: 'fl-14', text: '领白板笔（至少一袋）、2–3 个磁铁、若干铅笔橡皮与备用姓名牌', checked: false },
          { id: 'fl-15', text: '物资运到教室后，先解决个人问题：装水 & 上厕所', checked: false },
          { id: 'fl-16', text: '知音楼扫码登录教室电脑：云课堂（授课/考勤/开课件）+ 未来黑板（如需）', checked: false },
          { id: 'fl-17', text: '课前 20–30 分钟完成写板书 + 每张桌子摆放一套新教材', checked: false },
          { id: 'fl-18', text: '学生进教室：确认身份 → 发名牌 → 教先到孩子小思签到与课本用法', checked: false },
          { id: 'fl-19', text: '课前 5 分钟提醒小朋友上厕所喝水、提醒家长坐到教室后排，准时开课', checked: false }
        ],
        scripts: []
      },
      {
        id: 'fl-s6',
        timeLabel: '引入小思环节（开课 / 讲 Rules 时）',
        items: [
          { id: 'fl-20', text: '课前让先到孩子先拿平板学会签到，后续让第一个学会的孩子带教新来的同学', checked: false },
          { id: 'fl-21', text: '开课引出中文名「小思」和英文名「pad」（板书拼读，F 级直接说）', checked: false },
          { id: 'fl-22', text: '操练 "hello pad" / "bye-bye pad" 指令（不用时放袋子或抽屉）并给组加分', checked: false },
          { id: 'fl-23', text: '统一演示小思流程：先交作业 → 拿电量 50% 以上小屏 → 大屏签到 → 锁屏', checked: false },
          { id: 'fl-24', text: '立规矩：说明首次试用，上课玩平板提醒超过 3 次收平板且下节课不发', checked: false }
        ],
        scripts: []
      },
      {
        id: 'fl-s7',
        timeLabel: '第一节课下课前（5–8 分钟）',
        items: [
          { id: 'fl-25', text: '向全班小朋友讲解教材用途 + 作业用法', checked: false },
          { id: 'fl-26', text: '用具体问题 Check（作业做哪本？回家第一件事？下节课带什么？）', checked: false }
        ],
        scripts: []
      },
      {
        id: 'fl-s8',
        timeLabel: '第一节课后话术与收尾',
        items: [
          { id: 'fl-27', text: '发送好口碑课堂总结与作业通知（可点上方「学情反馈生成」快捷生成）', checked: false },
          { id: 'fl-28', text: '在群里提醒家长清点今日发放的教材并让孩子写好名字', checked: false }
        ],
        scripts: [
          {
            label: '教材清点与写名字提醒',
            text: '家长们好，咱们今天发的教材有这些，请大家清点好，并让小朋友们写好名字哦~'
          }
        ],
        refLink: {
          label: '春季课物料包参考（石墨文档）',
          url: 'https://yach-doc-shimo.zhiyinlou.com/sheets/Q0CTajXw4Q0ZKvbY/9p3NZ'
        }
      }
    ],
    updatedAt: ''
  };
}

let firstLessonState = createDefaultFirstLessonState();
let firstLessonEditMode = false;
let editingFirstScriptKey = null;

function restoreMissingFirstLessonDefaults(stages) {
  const defaults = createDefaultFirstLessonState().stages;
  let restoredCount = 0;
  defaults.forEach(defStage => {
    const targetStage = stages.find(s => s.id === defStage.id);
    if (!targetStage) {
      stages.push(JSON.parse(JSON.stringify(defStage)));
      restoredCount += defStage.items.length;
      return;
    }
    if (!Array.isArray(targetStage.items)) targetStage.items = [];
    defStage.items.forEach((defItem, idx) => {
      if (!targetStage.items.some(it => it.id === defItem.id)) {
        const insertPos = Math.min(idx, targetStage.items.length);
        targetStage.items.splice(insertPos, 0, { ...defItem });
        restoredCount++;
      }
    });
  });
  return restoredCount;
}

function initFirstLessonData() {
  const saved = safeParseStorage(FIRST_LESSON_STORAGE_KEY, null);
  if (saved && Array.isArray(saved.stages) && saved.stages.length > 0) {
    firstLessonState = saved;
  } else {
    firstLessonState = createDefaultFirstLessonState();
  }
  if (!localStorage.getItem('edugrow_fl_restore_v2')) {
    const restored = restoreMissingFirstLessonDefaults(firstLessonState.stages);
    localStorage.setItem('edugrow_fl_restore_v2', '1');
    if (restored > 0) {
      firstLessonState.updatedAt = new Date().toISOString();
      localStorage.setItem(FIRST_LESSON_STORAGE_KEY, JSON.stringify(firstLessonState));
    }
  }
}

function toggleFirstLessonEditMode() {
  firstLessonEditMode = !firstLessonEditMode;
  renderFirstLessonSOP();
  if (firstLessonEditMode) {
    showToast('已进入清单编辑模式：可修改文案、增删条目或恢复默认');
  }
}

function restoreFirstLessonDefaultItems() {
  const restored = restoreMissingFirstLessonDefaults(firstLessonState.stages);
  if (restored > 0) {
    saveFirstLessonState();
    showToast(`已补回 ${restored} 条缺失的标准 SOP 事项`);
  } else {
    showToast('当前清单已包含全部标准 SOP 事项，无需补回');
  }
}

function updateFirstLessonItemText(stageId, itemId, newValue) {
  const trimmed = (newValue || '').trim();
  if (!trimmed) {
    renderFirstLessonSOP();
    return;
  }
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  if (!stage) return;
  const item = stage.items.find(i => i.id === itemId);
  if (!item) return;
  item.text = trimmed;
  saveFirstLessonState();
}

function saveFirstLessonState(skipCloudPush = false) {
  firstLessonState.updatedAt = new Date().toISOString();
  localStorage.setItem(FIRST_LESSON_STORAGE_KEY, JSON.stringify(firstLessonState));
  updateFirstLessonBadge();
  if (isFirstLessonTabActive()) {
    renderFirstLessonSOP();
  }
  if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
    pushDataToCloud();
  }
}

function getFirstLessonProgress() {
  let total = 0;
  let done = 0;
  (firstLessonState.stages || []).forEach(s => {
    (s.items || []).forEach(it => {
      total++;
      if (it.checked) done++;
    });
  });
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

function updateFirstLessonBadge() {
  const el = document.getElementById('prepSubTabSopCount');
  if (!el) return;
  const { done, total } = getFirstLessonProgress();
  el.innerText = `${done}/${total}`;
}

function isFirstLessonTabActive() {
  const pane = document.getElementById('prepFirstLessonPane');
  return !!(pane && pane.style.display !== 'none');
}

function switchPrepSubTab(tab) {
  const mode = (tab === 'first-lesson' || tab === 'trial-lesson') ? tab : 'daily';
  const dailyBtn = document.getElementById('prepSubTabDaily');
  const trialBtn = document.getElementById('prepSubTabTrial');
  const sopBtn = document.getElementById('prepSubTabSop');
  const dailyPane = document.getElementById('prepDailyPane');
  const trialPane = document.getElementById('prepTrialLessonPane');
  const sopPane = document.getElementById('prepFirstLessonPane');

  if (dailyBtn) dailyBtn.classList.toggle('active', mode === 'daily');
  if (trialBtn) trialBtn.classList.toggle('active', mode === 'trial-lesson');
  if (sopBtn) sopBtn.classList.toggle('active', mode === 'first-lesson');

  if (dailyPane) dailyPane.style.display = mode === 'daily' ? 'flex' : 'none';
  if (trialPane) trialPane.style.display = mode === 'trial-lesson' ? 'flex' : 'none';
  if (sopPane) sopPane.style.display = mode === 'first-lesson' ? 'flex' : 'none';

  try {
    localStorage.setItem('edugrow_prep_subtab', mode);
  } catch (e) {}

  if (mode === 'first-lesson') {
    renderFirstLessonSOP();
  } else if (mode === 'trial-lesson' && typeof renderTrialLessonSOP === 'function') {
    renderTrialLessonSOP();
  }
}

function renderFirstLessonSOP() {
  const container = document.getElementById('prepFirstLessonPane');
  if (!container) return;

  const { done, total, pct } = getFirstLessonProgress();
  updateFirstLessonBadge();

  const stagesHtml = (firstLessonState.stages || []).map((stage, sIdx) => {
    const stageDone = stage.items.filter(i => i.checked).length;
    const stageTotal = stage.items.length;
    const allDone = stageTotal > 0 && stageDone === stageTotal;

    const itemsHtml = stage.items.map(item => {
      if (firstLessonEditMode) {
        return `
          <div class="fl-check-row is-editing">
            <input type="text" class="fl-edit-item-input" value="${escapeHtml(item.text)}" onchange="updateFirstLessonItemText('${stage.id}', '${item.id}', this.value)" aria-label="编辑事项">
            <button type="button" class="btn-icon-subtle btn-icon-danger" title="删除此项" onclick="deleteFirstLessonItem('${stage.id}', '${item.id}')">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>`;
      }
      return `
        <div class="prep-check-item ${item.checked ? 'checked' : ''}">
          <label class="prep-check-label">
            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleFirstLessonItem('${stage.id}', '${item.id}')">
            <span>${escapeHtml(item.text)}</span>
          </label>
        </div>`;
    }).join('');

    const scriptsHtml = (stage.scripts && stage.scripts.length > 0)
      ? `<div class="fl-scripts-box">
          ${stage.scripts.map((sc, idx) => {
            const scriptKey = `${stage.id}::${idx}`;
            const isEditingScript = editingFirstScriptKey === scriptKey;
            const rows = Math.min(12, Math.max(3, String(sc.text || '').split('\n').length + 1));
            return `
            <div class="fl-script-card ${isEditingScript ? 'is-script-editing' : ''}">
              <div class="fl-script-head">
                <span class="fl-script-label"><i class="fa-regular fa-comment-dots"></i> ${escapeHtml(sc.label)}</span>
                <div class="fl-script-actions">
                  ${isEditingScript ? `
                    <button type="button" class="fl-script-btn" onclick="restoreDefaultFirstScript('${stage.id}', ${idx})" title="恢复为默认话术模板">
                      <i class="fa-solid fa-rotate-left"></i> 恢复默认
                    </button>
                    <button type="button" class="fl-script-btn" onclick="cancelEditFirstScript()">
                      取消
                    </button>
                    <button type="button" class="fl-script-btn is-primary" onclick="saveFirstScriptEdit('${stage.id}', ${idx})">
                      <i class="fa-solid fa-check"></i> 保存
                    </button>
                  ` : `
                    <button type="button" class="fl-script-btn" onclick="startEditFirstScript('${stage.id}', ${idx})" title="编辑此条模板话术">
                      <i class="fa-regular fa-pen-to-square"></i> 编辑
                    </button>
                    <button type="button" class="fl-script-btn is-copy" onclick="copyFirstLessonScript('${stage.id}', ${idx})">
                      <i class="fa-regular fa-copy"></i> 复制话术
                    </button>
                  `}
                </div>
              </div>
              ${isEditingScript
                ? `<textarea class="fl-script-textarea" id="flScriptEditor_${stage.id}_${idx}" rows="${rows}" placeholder="输入自定义话术内容…">${escapeHtml(sc.text)}</textarea>`
                : `<div class="fl-script-body">${escapeHtml(sc.text).replace(/\n/g, '<br>')}</div>`}
            </div>`;
          }).join('')}
        </div>`
      : '';

    const refLinkHtml = stage.refLink
      ? `<div class="fl-ref-link">
          <a class="btn-outline" href="${escapeHtml(stage.refLink.url)}" target="_blank" rel="noopener noreferrer">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> ${escapeHtml(stage.refLink.label)}
          </a>
        </div>`
      : '';

    return `
      <div class="fl-stage-card ${allDone ? 'is-complete' : ''}">
        <div class="fl-stage-head">
          <div class="fl-stage-title-wrap">
            <span class="fl-stage-num">${String(sIdx + 1).padStart(2, '0')}</span>
            <h4>${escapeHtml(stage.timeLabel)}</h4>
          </div>
          <span class="fl-stage-progress ${allDone ? 'done' : ''}">${stageDone} / ${stageTotal}</span>
        </div>
        <div class="fl-stage-items">${itemsHtml}</div>
        ${scriptsHtml}
        ${refLinkHtml}
        ${firstLessonEditMode ? `
        <div class="prep-inline-add fl-stage-add">
          <input type="text" id="flAddInput_${stage.id}" placeholder="补充本阶段自定义事项…" onkeydown="handleFirstLessonAddKey(event, '${stage.id}')">
          <button type="button" class="btn-mini-add" onclick="addFirstLessonItem('${stage.id}')"><i class="fa-solid fa-plus"></i> 添加</button>
        </div>` : ''}
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="fl-hero-card">
      <div class="fl-hero-top">
        <div>
          <h3>
            <svg class="ui-line-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            第一节课全流程 SOP 清单
          </h3>
          <p>覆盖从收到报名、建群、预习、到校准备、引入小思平板到课后收尾的 8 个阶段，逐项打勾防遗漏</p>
        </div>
        <div class="fl-hero-actions">
          <button type="button" class="btn-outline" onclick="openFeedbackModal()"><i class="fa-solid fa-wand-magic-sparkles"></i> 学情反馈</button>
          <button type="button" class="${firstLessonEditMode ? 'btn-primary' : 'btn-outline'}" onclick="toggleFirstLessonEditMode()">
            <i class="fa-solid ${firstLessonEditMode ? 'fa-check' : 'fa-pen-to-square'}"></i> ${firstLessonEditMode ? '完成编辑' : '编辑清单'}
          </button>
          ${firstLessonEditMode ? `
            <button type="button" class="btn-outline" onclick="restoreFirstLessonDefaultItems()"><i class="fa-solid fa-wand-magic-sparkles"></i> 恢复默认项</button>` : `
            <button type="button" class="btn-outline" onclick="resetFirstLessonChecks()"><i class="fa-solid fa-rotate-left"></i> 重置勾选（开新班）</button>`}
        </div>
      </div>
      <div class="fl-progress-row">
        <div class="fl-progress-bar"><div class="fl-progress-fill" style="width:${pct}%;"></div></div>
        <span class="fl-progress-label">已完成 ${done} / ${total} 项（${pct}%）</span>
      </div>
    </div>
    <div class="fl-stages-grid">${stagesHtml}</div>
  `;
  tidySOP(container,firstLessonEditMode);
}

function toggleFirstLessonItem(stageId, itemId) {
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  if (!stage) return;
  const item = stage.items.find(i => i.id === itemId);
  if (!item) return;
  item.checked = !item.checked;
  saveFirstLessonState();
}

function handleFirstLessonAddKey(event, stageId) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  addFirstLessonItem(stageId);
}

function addFirstLessonItem(stageId) {
  const input = document.getElementById('flAddInput_' + stageId);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  if (!stage) return;
  stage.items.push({ id: 'fl-' + Date.now(), text, checked: false });
  input.value = '';
  saveFirstLessonState();
  showToast('已添加到本阶段清单');
}

function deleteFirstLessonItem(stageId, itemId) {
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  if (!stage) return;
  const item = stage.items.find(i => i.id === itemId);
  if (!item) return;
  if (!confirm(`确定删除这条 SOP 事项吗？\n\n「${item.text}」`)) return;
  stage.items = stage.items.filter(i => i.id !== itemId);
  saveFirstLessonState();
  showToast('已删除该条事项');
}

function resetFirstLessonChecks() {
  if (!confirm('确定重置「第一节课全流程」所有勾选状态，准备新班开课吗？')) return;
  (firstLessonState.stages || []).forEach(s => {
    (s.items || []).forEach(i => { i.checked = false; });
  });
  saveFirstLessonState();
  showToast('已重置所有勾选，祝新班开课顺利');
}

async function copyFirstLessonScript(stageId, scriptIdx) {
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  const sc = stage && stage.scripts && stage.scripts[scriptIdx];
  if (!sc) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(sc.text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = sc.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(`已复制「${sc.label}」，可直接去微信粘贴`);
  } catch (e) {
    showToast('复制失败，请手动选中复制');
  }
}

function startEditFirstScript(stageId, scriptIdx) {
  editingFirstScriptKey = `${stageId}::${scriptIdx}`;
  renderFirstLessonSOP();
  const ta = document.getElementById(`flScriptEditor_${stageId}_${scriptIdx}`);
  if (ta) {
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }
}

function cancelEditFirstScript() {
  editingFirstScriptKey = null;
  renderFirstLessonSOP();
}

function saveFirstScriptEdit(stageId, scriptIdx) {
  const ta = document.getElementById(`flScriptEditor_${stageId}_${scriptIdx}`);
  if (!ta) return;
  const newText = ta.value.trim();
  if (!newText) {
    showToast('话术内容不能为空');
    return;
  }
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  const sc = stage && stage.scripts && stage.scripts[scriptIdx];
  if (!sc) return;
  sc.text = newText;
  editingFirstScriptKey = null;
  saveFirstLessonState();
  showToast(`已保存「${sc.label}」`);
}

function restoreDefaultFirstScript(stageId, scriptIdx) {
  const defStage = createDefaultFirstLessonState().stages.find(s => s.id === stageId);
  const defSc = defStage && defStage.scripts && defStage.scripts[scriptIdx];
  if (!defSc) {
    showToast('未找到默认模板');
    return;
  }
  const stage = (firstLessonState.stages || []).find(s => s.id === stageId);
  const sc = stage && stage.scripts && stage.scripts[scriptIdx];
  if (!sc) return;
  sc.text = defSc.text;
  editingFirstScriptKey = null;
  saveFirstLessonState();
  showToast(`已恢复「${sc.label}」默认模板`);
}
