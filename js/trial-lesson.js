// 体验课全流程 SOP 交互式可勾选模块
// 支持：1) 教师端多场次独立管理（同时跟进多节不同体验课，进度互不干扰）
//      2) 学科端统筹运营（周四/周五/开课中）
//      3) 整体「编辑清单」模式（常态隐藏删除按钮防误触，编辑态可改文案/增删项/恢复默认）
const TRIAL_LESSON_STORAGE_KEY = 'edugrow_trial_lesson_sop';
const TRIAL_SHIMO_URL = 'https://yach-doc-shimo.zhiyinlou.com/sheets/8Nk6Myy2VYcNMeqL/MODOC';

function createDefaultTrialTeacherStages() {
  return [
    {
      id: 'tl-t1',
      timeLabel: '开课前一天：权限开通与微信 / 电联建联',
      items: [
        { id: 'tl-t-1', text: '申请老师平台云桌面权限：知音楼 → 工作台 → 流程中心 → 培优权限申请流程（集中处理时间：每天 14:00–16:30）', checked: false },
        { id: 'tl-t-2', text: '权限开通后，电脑端进入知音楼 → 工作台 → 老师平台 → 企业微信 → 扫码登录云桌面', checked: false },
        { id: 'tl-t-3', text: '用老师平台云桌面或企微天策添加家长微信（或发短信），确认出勤并尽可能多了解孩子基本情况', checked: false },
        { id: 'tl-t-4', text: '在《【26春】国际体验课跟进》表中初步填写学员情况登记表', checked: false },
        { id: 'tl-t-5', text: '加上微信后按 4 步沟通（名字/英文名 → 性格特点 → 年级与英语基础 → 结尾预告拉群），有解答不了的随时发到微信「新老师助力群」', checked: false },
        { id: 'tl-t-6', text: '若未加上微信，建议中午 11:30–12:30 拨打家长电话确认出勤并顺便了解孩子情况（避免挂线后忘加或不看消息）', checked: false }
      ],
      scripts: [
        {
          label: '加微信 / 发短信申请语',
          text: 'xx家长您好，我是学而思国际素养xx老师，看到您给孩子报了今晚/明晚（具体时间）的体验课，添加您的微信方便沟通~'
        },
        {
          label: '加上微信后 4 步沟通话术',
          text: '1. 询问名字：您好，请问小朋友叫什么名字呀？有没有英文名呢？\n2. 了解性格：好的，那平时xx小朋友的性格特点大概是怎么样的呀？是比较偏活泼开朗，还是比较慢热型的呢？\n3. 了解基础：宝贝现在就读几年级呀？之前有没有学过英语呢？如果有的话学的是什么内容呀？\n4. 结尾必说：好的，以上我都了解啦！现在把您拉进我们体验课的群，关于明晚体验课的安排流程我稍后会在群里跟各位爸爸妈妈同步，期待和小朋友见面哟！'
        },
        {
          label: '加不上微信 · 电联话术（建议 11:30–12:30 拨打）',
          text: '①【确认家长】您好，请问您是xx小朋友的家长吗？（放前面听起来没那么像骚扰电话）\n②【自我介绍+出勤确认】我是学而思国际xx老师，我看到小朋友报名了咱们（具体时间地点，如今晚/明晚晚上几点）的国际素养体验课，您和孩子能确定准时出席吗？\n③【了解情况】好的，那咱们想了解一下小朋友的基本情况……（询问名字、性格特点、年级与英语学习经历）'
        }
      ],
      refLink: {
        label: '《【26春】国际体验课跟进》（石墨文档）',
        url: TRIAL_SHIMO_URL
      }
    },
    {
      id: 'tl-t2',
      timeLabel: '开课前一天：建立学员群与发布群公告',
      items: [
        { id: 'tl-t-7', text: '建立体验课学员群并拉已建联家长进群', checked: false },
        { id: 'tl-t-8', text: '按统一规范修改群名称：老师名字_x月x日_地点_开课时间点_国际体验课（示例：xx老师11.12建滔18:30国际体验课）', checked: false },
        { id: 'tl-t-9', text: '修改并发布群公告（写明上课时间、教室、课后讲座教室、提前 10 分钟到场与携带铅笔/橡皮/水杯）', checked: false }
      ],
      scripts: [
        {
          label: '体验课群公告模板',
          text: '欢迎各位爸爸妈妈，这是明天晚上的体验课群，我是体验课x老师xxx（英文名字）~\n1. 上课时间：xx:xx-xx:xx\n2. 上课地点：xx校区【xx】教室，课后讲座教室：xx校区【xx】教室\n3. 注意事项：小朋友请【提前10分钟】到教室做准备，带好铅笔、橡皮和水杯。\n4. 课程安排：xx分钟体验课 + 30分钟诊断 + 家长会'
        }
      ]
    },
    {
      id: 'tl-t3',
      timeLabel: '开课当天：提前 1 小时到校准备与迎新热场',
      items: [
        { id: 'tl-t-10', text: '提前 1 小时到达校区办公室，领取签到表、姓名牌、诊断试卷、签字笔等物料（跟进老师协助准备）', checked: false },
        { id: 'tl-t-11', text: '到达教室完成课前板书，摆好桌椅与姓名牌（根据电访信息排座，建议内向与外向孩子互相搭配座位）', checked: false },
        { id: 'tl-t-12', text: '提前拉好动画片和课件，检查播放设备（扬声器音量大小、触屏是否灵敏等）', checked: false },
        { id: 'tl-t-13', text: '小朋友陆续到场时签到引导入座，热情打招呼聊天，可让孩子用贴纸装饰名牌提前互动热场', checked: false },
        { id: 'tl-t-14', text: '与家长简短了解孩子基础，灵活调整语速与全英比例（如多数孩子有基础尽量减少中文）', checked: false },
        { id: 'tl-t-15', text: '播放动画片等待开课期间不要站在一边冷场，随机挑选小朋友聊天拉近亲密度', checked: false }
      ],
      scripts: []
    },
    {
      id: 'tl-t4',
      timeLabel: '课中教学与跟进配合（上课老师 + 跟进老师）',
      items: [
        { id: 'tl-t-16', text: '【上课老师】火力全开、多互动、放轻松别紧张，注意一对多与一对一结合', checked: false },
        { id: 'tl-t-17', text: '【上课老师】注意课控并做到「雨露均沾」，全班每位同学都互动到，让家长看到老师关注到自己的孩子', checked: false },
        { id: 'tl-t-18', text: '【跟进老师】在跟进群中汇报实际出勤人数（参考：108 Judy 实际出到8人）', checked: false },
        { id: 'tl-t-19', text: '【跟进老师】记录授课亮点、有爱互动片段及可改进处，抓拍精彩瞬间供课后反馈', checked: false },
        { id: 'tl-t-20', text: '【跟进老师】体验课进行到最后一个操练即将结束时，在群里同步提醒讲座老师做好准备（参考：108 Judy预计还有三分钟结束）', checked: false }
      ],
      scripts: []
    },
    {
      id: 'tl-t5',
      timeLabel: '诊断环节：转场引导与线下评估',
      items: [
        { id: 'tl-t-21', text: '课堂结束时引导家长移步到讲座教室听体系交流会，小朋友留在教室参加闯关诊断', checked: false },
        { id: 'tl-t-22', text: '老师 1 带领小朋友上厕所喝水，做好诊断前热身安抚', checked: false },
        { id: 'tl-t-23', text: '老师 2 隔开座位准备诊断，在教室电脑登录知音楼拉好试卷文件方便讲解题目', checked: false },
        { id: 'tl-t-24', text: '严格按照线下评估流程完成诊断测试，并做好诊断结果记录', checked: false }
      ],
      scripts: [
        {
          label: '下课引导家长移步讲座教室话术',
          text: "That's all for today! 以上就是我们体验课的全部内容啦，接下来是小朋友的闯关环节，请爸爸妈妈们移步到教室xxx听一个体系交流会，小朋友们留在教室进行诊断，讲座结束后请爸爸妈妈回到这里领取诊断结果哦~"
        },
        {
          label: '课间带小朋友上厕所热身话术',
          text: '小朋友们有没有要上厕所的呀？待会我们要有一场打怪之战哦！'
        }
      ]
    },
    {
      id: 'tl-t6',
      timeLabel: '开课后（当天晚上 12 点前）：数据登记与家长反馈',
      items: [
        { id: 'tl-t-25', text: '当天晚上 12 点前在《【26春】国际体验课跟进》表中登记真实出勤信息与具体诊断情况', checked: false },
        { id: 'tl-t-26', text: '在体验课学员群发送结课话术（注意区分「新生报开闸前」与「新生报开闸后」版本）', checked: false },
        { id: 'tl-t-27', text: '逐一发送家长 1 对 1 反馈：a. 课程内容 → b. 上课情况（先扬后抑，口语化体现认真观察）→ c. 诊断情况与报班权限', checked: false },
        { id: 'tl-t-28', text: '对考得不理想或家长不接受诊断结果的情况，做好情绪安抚、基础班推荐或二次重测建议', checked: false }
      ],
      scripts: [
        {
          label: '群结课话术（含开闸前 / 开闸后两版）',
          text: '@所有人 很开心和宝贝们共同度过愉快的这一节课！每位宝贝都热情饱满、超级可爱~~相信大家都感受到了国际课堂的热情！\n\n【新生报开闸前】\n孩子们的【诊断报告】和【课堂反馈】会在两天之内陆续一对一反馈给大家，结果出来以后，会给大家匹配好相应的报班权限~可报的班级时间会在【x月x日】放出，届时会在群内通知大家的，敬请关注~有问题请随时联系我哟！\n\n【新生报开闸后】\n孩子们的【诊断报告】和【课堂反馈】会在今晚陆续一对一反馈给大家，结果出来以后，也会给大家匹配好相应的报班权限~欢迎私聊我哟！'
        },
        {
          label: '1 对 1 反馈：课程内容 + 上课情况（三类学生参考）',
          text: '【a. 课程内容】\nxx妈妈/爸爸，咱们今天体验课结束啦，先跟您说一下咱们体验课的主要内容，体验课学习了……\n\n【b. 上课情况（按孩子实际口语化调整）】\n然后再跟您说一下小朋友今天课堂的情况，小朋友今天上课感觉怎么样呀？咱们可以再交流一下~\n\n① 慢热渐入佳境：\n因为宝贝是第一次上课，可能刚开始还有些不适应课堂，后面就好很多啦，渐渐地愿意开口表达和主动给老师举手了，而且声音越来越大，课堂互动参与也越来越积极，很棒！\n\n② 稳健适应型：\nxx小朋友的学习能力和适应能力都很不错哦，能够比较好地适应新的班级氛围和语言环境。第一次上课，就可以在老师的引导下进行开口表达，慢慢逐渐地活跃起来，后面的课堂中开口和参与互动的次数越来越多，声音越来越大，表达越来越好。\n\n③ 活泼自信型：\nxx是个非常活泼开朗、自信表达的小男生/小女生，有很强的学习能力和适应力，很快就适应了我们的班级课堂和语言环境，第一次上课就能积极主动跟着老师互动、表达，大声开口跟读，非常勇敢，能力也非常强！'
        },
        {
          label: '1 对 1 反馈：诊断情况（考得好 / 建议打基础 / 不接受结果）',
          text: '【i. 考得好的】\n今天咱们的诊断，小朋友做得很不错，听力/词汇/阅读/语法做得很不错，可以去咱们的……班，后台这边已经给您匹配好权限了，您可以直接给孩子报名啦。\n\n【ii. 考得一般的 / 不推荐冲高班】\n从诊断情况来看，小朋友的xx还是很不错的（先夸字母音/认读词汇/口语等），但我们看到宝贝的xx方面会比较薄弱，没有办法（拼读单词/认读句子/理解文章/回答问题等）。我们xx年级xx班层的学习内容是xxx，需要孩子掌握xx能力，不然会跟得比较吃力，挫伤孩子学习兴趣和积极性。所以咱们现在最需要的就是先打好基础、夯实薄弱项，基础学得扎实，孩子后面的学习进步是很快的，所以我建议孩子去xx班学习，后台老师这边已经帮您匹配好权限了，您可以去给孩子选班哟。\n\n【iii. 家长不接受诊断结果】\n今天咱们的诊断，小朋友做得不是特别好，可能是今天状态不好 / 孩子第一次做、不熟悉题型，您可以再给孩子报一次咱们的体验课，让孩子再做一次诊断。'
        },
        {
          label: '文字星级反馈参考模板',
          text: '——【课堂专注度】★★★★★\n上课十分专注，基本没有走神的时候，只有坐姿需要注意，不能随时保持端坐的状态，当然也是很正常的，以后应该可以多适应~\n——【掌握情况】★★★☆☆\n根据上课小朋友的实际情况反馈：掌握得快 / 有点吃力，是否有改进点\n——【课堂积极度】★★★★☆\n一开始找不到教室有点慌，后面一直举手回答问题，非常积极，我觉得孩子特别棒！'
        }
      ],
      refLink: {
        label: '《【26春】国际体验课跟进》（石墨文档）',
        url: TRIAL_SHIMO_URL
      }
    }
  ];
}

function createDefaultTrialSubjectStages() {
  return [
    {
      id: 'tl-s1',
      timeLabel: '每周四中午 12 点：确认下两周体验课排班',
      items: [
        { id: 'tl-s-1', text: '查看《国际春季体验课课前电访信息表》与《体验课排期》，与参与老师确认新一轮两周体验课排布并进行人员调整', checked: false },
        { id: 'tl-s-2', text: '如需新建「新老师 + 全职群」，群内发出排班确认话术并明确当晚 22:00 前反馈冲突', checked: false }
      ],
      scripts: [
        {
          label: '周四排班确认话术',
          text: '各位老师好呀，这是下周的体验课排布，请大家仔细对照空闲时间，确认排班。如有冲突请在今晚10点前跟我说明原因，逾期不候哦~'
        }
      ]
    },
    {
      id: 'tl-s2',
      timeLabel: '每周五：同步最终排班与系统上架体验课',
      items: [
        { id: 'tl-s-3', text: '确认最终版排班表并在群内同步，提醒老师核对时间与校区、提前设好日历/闹钟', checked: false },
        { id: 'tl-s-4', text: '将系统开放至下下周二的体验课班次对应班级 ID 发到「班级组群」，完成体验课上架', checked: false },
        { id: 'tl-s-5', text: '在知音楼拉好所有参与老师本周体验课的日程，格式：【地点+时间+讲座/诊断跟进】', checked: false }
      ],
      scripts: [
        {
          label: '周五最终版排班同步话术',
          text: '各位老师好，本周的体验课安排如下，请大家认真查看排班，留意时间和校区，提前设好日历/闹钟提醒哦！'
        }
      ]
    },
    {
      id: 'tl-s3',
      timeLabel: '每周五：年级渠道群与顾问端宣传',
      items: [
        { id: 'tl-s-6', text: '在年级渠道群发布体验课增开宣传话术 + 学而思报名小程序 / 学而思 App 报名流程指引', checked: false },
        { id: 'tl-s-7', text: '在【国际 i 顾问 bp 群】同步下周体验课开放报名信息与购课单路径', checked: false },
        { id: 'tl-s-8', text: '提前与艳姐顾问端同步确认好顾问朋友圈宣传席位', checked: false }
      ],
      scripts: [
        {
          label: '年级渠道群宣传话术',
          text: '各位家长上午好，\n- x月x日-x月x日xx年级体验课已增开\n- 家长们可以通过小程序进行报名，或者学而思App「国际-活动-xx体验课」进行报名\n操作流程见报名指引~'
        },
        {
          label: '顾问端【国际 i 顾问 bp 群】同步话术',
          text: '各位顾问老师们好！下周国际素养xx体验课已开放报名，如果有学员想要报名体验课，可加入购课单。\n路径：国际——活动类——【国际素养体验课】'
        }
      ]
    },
    {
      id: 'tl-s4',
      timeLabel: '开课中统筹：提前拉好体验课跟进群',
      items: [
        { id: 'tl-s-9', text: '提前拉好「教学点顾问 & 各参与老师」体验课跟进群，确保开课后各节点进展老师均在群内同步', checked: false },
        { id: 'tl-s-10', text: '提醒顾问：如有顾问自己的学生资源，顾问需自己提前联系同步体验课开设校区的顾问', checked: false }
      ],
      scripts: []
    }
  ];
}

function createTrialSession(name, info, stagesOverride) {
  return {
    id: 'tl-sess-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    name: name || '体验课场次 1',
    info: info || '后天体验课 · 可点右侧重命名',
    stages: stagesOverride || createDefaultTrialTeacherStages()
  };
}

function createDefaultTrialLessonState() {
  const firstSession = {
    id: 'tl-sess-default-1',
    name: '体验课场次 1',
    info: '可改名为具体时间/校区，如：周六18:30 建滔108',
    stages: createDefaultTrialTeacherStages()
  };
  return {
    schemaVersion: 2,
    activeRole: 'teacher',
    activeSessionId: firstSession.id,
    sessions: [firstSession],
    subjectStages: createDefaultTrialSubjectStages(),
    updatedAt: ''
  };
}

// 将缺失的默认项无损补回（保留已有勾选与自定义新增项）
function restoreMissingDefaultItems(stages, defaultStages) {
  let restoredCount = 0;
  defaultStages.forEach(defStage => {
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

function normalizeTrialLessonState(raw) {
  const defaults = createDefaultTrialLessonState();
  if (!raw || typeof raw !== 'object') return defaults;

  let sessions = [];
  let subjectStages = createDefaultTrialSubjectStages();

  if (Array.isArray(raw.sessions) && raw.sessions.length > 0) {
    sessions = raw.sessions;
    if (Array.isArray(raw.subjectStages) && raw.subjectStages.length > 0) {
      subjectStages = raw.subjectStages;
    }
  } else if (raw.roles && Array.isArray(raw.roles.teacher)) {
    // 兼容旧版单场次结构，自动平滑升级为多场次
    sessions = [{
      id: 'tl-sess-default-1',
      name: '体验课场次 1',
      info: '可改名为具体时间/校区，如：周六18:30 建滔108',
      stages: raw.roles.teacher.length > 0 ? raw.roles.teacher : createDefaultTrialTeacherStages()
    }];
    if (Array.isArray(raw.roles.subject) && raw.roles.subject.length > 0) {
      subjectStages = raw.roles.subject;
    }
  } else {
    return defaults;
  }

  const activeSessionId = sessions.some(s => s.id === raw.activeSessionId)
    ? raw.activeSessionId
    : sessions[0].id;

  return {
    schemaVersion: 2,
    activeRole: raw.activeRole === 'subject' ? 'subject' : 'teacher',
    activeSessionId,
    sessions,
    subjectStages,
    updatedAt: raw.updatedAt || ''
  };
}

let trialLessonState = createDefaultTrialLessonState();
let trialLessonEditMode = false;
let editingTrialScriptKey = null;

function initTrialLessonData() {
  const saved = safeParseStorage(TRIAL_LESSON_STORAGE_KEY, null);
  trialLessonState = normalizeTrialLessonState(saved);

  // 自动补回此前因误点叉叉或旧缓存手机回写而缺失的默认 SOP 条目，并更新时间戳同步云端
  if (!localStorage.getItem('edugrow_tl_restore_v2')) {
    let restored = 0;
    trialLessonState.sessions.forEach(sess => {
      restored += restoreMissingDefaultItems(sess.stages, createDefaultTrialTeacherStages());
    });
    restored += restoreMissingDefaultItems(trialLessonState.subjectStages, createDefaultTrialSubjectStages());
    localStorage.setItem('edugrow_tl_restore_v2', '1');
    if (restored > 0 || (saved && saved.roles)) {
      trialLessonState.updatedAt = new Date().toISOString();
      localStorage.setItem(TRIAL_LESSON_STORAGE_KEY, JSON.stringify(trialLessonState));
    }
  }
}

function getActiveTrialSession() {
  if (!Array.isArray(trialLessonState.sessions) || trialLessonState.sessions.length === 0) {
    trialLessonState.sessions = createDefaultTrialLessonState().sessions;
  }
  return trialLessonState.sessions.find(s => s.id === trialLessonState.activeSessionId)
    || trialLessonState.sessions[0];
}

function saveTrialLessonState(skipCloudPush = false) {
  trialLessonState.updatedAt = new Date().toISOString();
  localStorage.setItem(TRIAL_LESSON_STORAGE_KEY, JSON.stringify(trialLessonState));
  updateTrialLessonBadge();
  if (isTrialLessonTabActive()) {
    renderTrialLessonSOP();
  }
  if (state.cloud.enabled && supabaseClient && !skipCloudPush) {
    pushDataToCloud();
  }
}

function getStagesProgress(stages) {
  let total = 0;
  let done = 0;
  (stages || []).forEach(s => {
    (s.items || []).forEach(it => {
      total++;
      if (it.checked) done++;
    });
  });
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

function updateTrialLessonBadge() {
  const el = document.getElementById('prepSubTabTrialCount');
  if (!el) return;
  const activeSess = getActiveTrialSession();
  const { done, total } = getStagesProgress(activeSess.stages);
  const sessCount = trialLessonState.sessions.length;
  el.innerText = sessCount > 1 ? `${sessCount}班 · ${done}/${total}` : `${done}/${total}`;
}

function isTrialLessonTabActive() {
  const pane = document.getElementById('prepTrialLessonPane');
  return !!(pane && pane.style.display !== 'none');
}

function switchTrialLessonRole(role) {
  trialLessonState.activeRole = role === 'subject' ? 'subject' : 'teacher';
  trialLessonEditMode = false;
  localStorage.setItem(TRIAL_LESSON_STORAGE_KEY, JSON.stringify(trialLessonState));
  renderTrialLessonSOP();
}

function switchTrialSession(sessionId) {
  if (!trialLessonState.sessions.some(s => s.id === sessionId)) return;
  trialLessonState.activeSessionId = sessionId;
  localStorage.setItem(TRIAL_LESSON_STORAGE_KEY, JSON.stringify(trialLessonState));
  updateTrialLessonBadge();
  renderTrialLessonSOP();
}

function addTrialSession() {
  const nextNum = trialLessonState.sessions.length + 1;
  const defaultName = `体验课场次 ${nextNum}`;
  const inputName = prompt('请输入新体验课班次名称（例如：周六上午 建滔108、周日18:30 星汇203）：', defaultName);
  if (inputName === null) return;
  const name = inputName.trim() || defaultName;
  const inputInfo = prompt('可选：填写备注（时间 / 校区 / 年级 / 教室），留空可稍后修改：', '') || '';
  const newSess = createTrialSession(name, inputInfo.trim() || '独立勾选进度，与其他体验课互不干扰');
  trialLessonState.sessions.push(newSess);
  trialLessonState.activeSessionId = newSess.id;
  saveTrialLessonState();
  showToast(`已新增「${name}」，可独立勾选进度`);
}

function renameTrialSession(sessionId) {
  const sess = trialLessonState.sessions.find(s => s.id === sessionId);
  if (!sess) return;
  const nextName = prompt('修改本场次体验课名称：', sess.name);
  if (nextName === null) return;
  const trimmed = nextName.trim();
  if (!trimmed) return;
  const nextInfo = prompt('修改本场次备注（时间 / 校区 / 教室）：', sess.info || '');
  sess.name = trimmed;
  if (nextInfo !== null) {
    sess.info = nextInfo.trim();
  }
  saveTrialLessonState();
  showToast('已更新体验课场次信息');
}

function deleteTrialSession(sessionId) {
  if (trialLessonState.sessions.length <= 1) {
    showToast('至少保留 1 个体验课场次');
    return;
  }
  const sess = trialLessonState.sessions.find(s => s.id === sessionId);
  if (!sess) return;
  if (!confirm(`确定删除体验课场次「${sess.name}」吗？该场次的勾选记录将被移除。`)) return;
  trialLessonState.sessions = trialLessonState.sessions.filter(s => s.id !== sessionId);
  if (trialLessonState.activeSessionId === sessionId) {
    trialLessonState.activeSessionId = trialLessonState.sessions[0].id;
  }
  saveTrialLessonState();
  showToast(`已删除「${sess.name}」`);
}

function toggleTrialEditMode() {
  trialLessonEditMode = !trialLessonEditMode;
  renderTrialLessonSOP();
  if (trialLessonEditMode) {
    showToast('已进入清单编辑模式：可修改文案、增删条目或恢复默认');
  }
}

function restoreTrialDefaultItems() {
  const isTeacher = trialLessonState.activeRole !== 'subject';
  let restored = 0;
  if (isTeacher) {
    const sess = getActiveTrialSession();
    restored = restoreMissingDefaultItems(sess.stages, createDefaultTrialTeacherStages());
  } else {
    restored = restoreMissingDefaultItems(trialLessonState.subjectStages, createDefaultTrialSubjectStages());
  }
  if (restored > 0) {
    saveTrialLessonState();
    showToast(`已补回 ${restored} 条缺失的标准 SOP 事项`);
  } else {
    showToast('当前清单已包含全部标准 SOP 事项，无需补回');
  }
}

function renderTrialLessonSOP() {
  const container = document.getElementById('prepTrialLessonPane');
  if (!container) return;

  const role = trialLessonState.activeRole === 'subject' ? 'subject' : 'teacher';
  const isTeacher = role === 'teacher';
  const activeSess = getActiveTrialSession();
  const stages = isTeacher ? activeSess.stages : trialLessonState.subjectStages;

  const teacherProg = getStagesProgress(activeSess.stages);
  const subjectProg = getStagesProgress(trialLessonState.subjectStages);
  const curProg = isTeacher ? teacherProg : subjectProg;

  // 多场次体验课切换栏（仅教师端展示）
  const sessionsBarHtml = isTeacher ? `
    <div class="tl-sessions-card">
      <div class="tl-sessions-head">
        <div class="tl-sessions-title">
          <i class="fa-solid fa-layer-group"></i>
          <span>我的体验课场次（共 ${trialLessonState.sessions.length} 节 · 进度完全独立）</span>
        </div>
        <div class="tl-sessions-actions">
          <button type="button" class="btn-outline btn-xs" onclick="renameTrialSession('${activeSess.id}')">
            <i class="fa-regular fa-pen-to-square"></i> 修改当前班名
          </button>
          ${trialLessonState.sessions.length > 1 ? `
            <button type="button" class="btn-outline btn-xs btn-danger-ghost" onclick="deleteTrialSession('${activeSess.id}')">
              <i class="fa-regular fa-trash-can"></i> 删除当前班
            </button>` : ''}
          <button type="button" class="btn-primary btn-xs" onclick="addTrialSession()">
            <i class="fa-solid fa-plus"></i> 新增体验课班次
          </button>
        </div>
      </div>
      <div class="tl-sessions-pills">
        ${trialLessonState.sessions.map(sess => {
          const p = getStagesProgress(sess.stages);
          const isActive = sess.id === activeSess.id;
          const isDone = p.total > 0 && p.done === p.total;
          return `
            <button type="button" class="tl-session-pill ${isActive ? 'active' : ''} ${isDone ? 'is-done' : ''}" onclick="switchTrialSession('${sess.id}')">
              <span class="tl-session-pill-name">${escapeHtml(sess.name)}</span>
              <span class="tl-session-pill-prog">${isDone ? '已完成' : `${p.done}/${p.total}`}</span>
            </button>`;
        }).join('')}
      </div>
      ${activeSess.info ? `<div class="tl-session-info"><i class="fa-regular fa-clock"></i> ${escapeHtml(activeSess.info)}</div>` : ''}
    </div>` : '';

  const stagesHtml = stages.map((stage, sIdx) => {
    const stageTotal = stage.items.length;
    const stageDone = stage.items.filter(i => i.checked).length;
    const allDone = stageTotal > 0 && stageDone === stageTotal;

    const itemsHtml = stage.items.map(item => {
      if (trialLessonEditMode) {
        return `
          <div class="fl-check-row is-editing">
            <input type="text" class="fl-edit-item-input" value="${escapeHtml(item.text)}" onchange="updateTrialLessonItemText('${role}', '${stage.id}', '${item.id}', this.value)" aria-label="编辑事项">
            <button type="button" class="btn-icon-subtle btn-icon-danger" title="删除此项" onclick="deleteTrialLessonItem('${role}', '${stage.id}', '${item.id}')">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>`;
      }
      return `
        <div class="prep-check-item ${item.checked ? 'checked' : ''}">
          <label class="prep-check-label">
            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleTrialLessonItem('${role}', '${stage.id}', '${item.id}')">
            <span>${escapeHtml(item.text)}</span>
          </label>
        </div>`;
    }).join('');

    const scriptsHtml = (stage.scripts && stage.scripts.length > 0)
      ? `<div class="fl-scripts-box">
          ${stage.scripts.map((sc, idx) => {
            const scriptKey = `${role}::${stage.id}::${idx}`;
            const isEditingScript = editingTrialScriptKey === scriptKey;
            const rows = Math.min(14, Math.max(3, String(sc.text || '').split('\n').length + 1));
            return `
            <div class="fl-script-card ${isEditingScript ? 'is-script-editing' : ''}">
              <div class="fl-script-head">
                <span class="fl-script-label"><i class="fa-regular fa-comment-dots"></i> ${escapeHtml(sc.label)}</span>
                <div class="fl-script-actions">
                  ${isEditingScript ? `
                    <button type="button" class="fl-script-btn" onclick="restoreDefaultTrialScript('${role}', '${stage.id}', ${idx})" title="恢复为默认话术模板">
                      <i class="fa-solid fa-rotate-left"></i> 恢复默认
                    </button>
                    <button type="button" class="fl-script-btn" onclick="cancelEditTrialScript()">
                      取消
                    </button>
                    <button type="button" class="fl-script-btn is-primary" onclick="saveTrialScriptEdit('${role}', '${stage.id}', ${idx})">
                      <i class="fa-solid fa-check"></i> 保存
                    </button>
                  ` : `
                    <button type="button" class="fl-script-btn" onclick="startEditTrialScript('${role}', '${stage.id}', ${idx})" title="编辑此条模板话术">
                      <i class="fa-regular fa-pen-to-square"></i> 编辑
                    </button>
                    <button type="button" class="fl-script-btn is-copy" onclick="copyTrialLessonScript('${role}', '${stage.id}', ${idx})">
                      <i class="fa-regular fa-copy"></i> 复制话术
                    </button>
                  `}
                </div>
              </div>
              ${isEditingScript
                ? `<textarea class="fl-script-textarea" id="tlScriptEditor_${role}_${stage.id}_${idx}" rows="${rows}" placeholder="输入自定义话术内容…">${escapeHtml(sc.text)}</textarea>`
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

    const addBarHtml = trialLessonEditMode
      ? `<div class="prep-inline-add fl-stage-add">
          <input type="text" id="tlAddInput_${role}_${stage.id}" placeholder="补充本阶段自定义事项…" onkeydown="handleTrialLessonAddKey(event, '${role}', '${stage.id}')">
          <button type="button" class="btn-mini-add" onclick="addTrialLessonItem('${role}', '${stage.id}')"><i class="fa-solid fa-plus"></i> 添加</button>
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
        ${addBarHtml}
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="fl-hero-card">
      <div class="fl-hero-top">
        <div>
          <h3>
            <svg class="ui-line-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
            </svg>
            体验课全流程 SOP 清单
          </h3>
          <p>${isTeacher
            ? '【教师端 · 当前新人实战】支持同时建多个体验课班次独立打勾；常态隐藏删除按钮防误触，点「编辑清单」可整体增改'
            : '【学科端 · 后续统筹运营】覆盖周四排班确认、周五上架与日程同步、渠道/顾问宣传及开课中跟进群统筹'
          }</p>
        </div>
        <div class="fl-hero-actions">
          <a class="btn-outline" href="${TRIAL_SHIMO_URL}" target="_blank" rel="noopener noreferrer">
            <i class="fa-solid fa-table"></i> 体验课跟进表
          </a>
          <button type="button" class="${trialLessonEditMode ? 'btn-primary' : 'btn-outline'}" onclick="toggleTrialEditMode()">
            <i class="fa-solid ${trialLessonEditMode ? 'fa-check' : 'fa-pen-to-square'}"></i> ${trialLessonEditMode ? '完成编辑' : '编辑清单'}
          </button>
          ${trialLessonEditMode ? `
            <button type="button" class="btn-outline" onclick="restoreTrialDefaultItems()">
              <i class="fa-solid fa-wand-magic-sparkles"></i> 恢复默认项
            </button>` : `
            <button type="button" class="btn-outline" onclick="resetTrialLessonChecks('${role}')">
              <i class="fa-solid fa-rotate-left"></i> 重置勾选
            </button>`}
        </div>
      </div>

      <div class="tl-role-tabs" role="tablist" aria-label="体验课角色视角">
        <button type="button" class="tl-role-btn ${isTeacher ? 'active' : ''}" onclick="switchTrialLessonRole('teacher')">
          <i class="fa-solid fa-chalkboard-user"></i>
          <span>教师端（新人实战 · 立即执行）</span>
          <span class="tl-role-badge">${teacherProg.done}/${teacherProg.total}</span>
        </button>
        <button type="button" class="tl-role-btn ${!isTeacher ? 'active' : ''}" onclick="switchTrialLessonRole('subject')">
          <i class="fa-solid fa-sitemap"></i>
          <span>学科端（进阶统筹 · 后续承接）</span>
          <span class="tl-role-badge">${subjectProg.done}/${subjectProg.total}</span>
        </button>
      </div>

      ${sessionsBarHtml}

      <div class="fl-progress-row">
        <div class="fl-progress-bar"><div class="fl-progress-fill" style="width:${curProg.pct}%;"></div></div>
        <span class="fl-progress-label">${isTeacher ? `「${escapeHtml(activeSess.name)}」` : '学科端'}已完成 ${curProg.done} / ${curProg.total} 项（${curProg.pct}%）</span>
      </div>
    </div>
    <div class="fl-stages-grid">${stagesHtml}</div>
  `;
}

function getTrialStagesByRole(role) {
  return role === 'subject' ? trialLessonState.subjectStages : getActiveTrialSession().stages;
}

function toggleTrialLessonItem(role, stageId, itemId) {
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
  if (!stage) return;
  const item = stage.items.find(i => i.id === itemId);
  if (!item) return;
  item.checked = !item.checked;
  saveTrialLessonState();
}

function updateTrialLessonItemText(role, stageId, itemId, newValue) {
  const trimmed = (newValue || '').trim();
  if (!trimmed) {
    renderTrialLessonSOP();
    return;
  }
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
  if (!stage) return;
  const item = stage.items.find(i => i.id === itemId);
  if (!item) return;
  item.text = trimmed;
  saveTrialLessonState();
}

function handleTrialLessonAddKey(event, role, stageId) {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  addTrialLessonItem(role, stageId);
}

function addTrialLessonItem(role, stageId) {
  const input = document.getElementById(`tlAddInput_${role}_${stageId}`);
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
  if (!stage) return;
  stage.items.push({ id: `tl-${role}-${Date.now()}`, text, checked: false });
  input.value = '';
  saveTrialLessonState();
  showToast('已添加到本阶段清单');
}

function deleteTrialLessonItem(role, stageId, itemId) {
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
  if (!stage) return;
  const item = stage.items.find(i => i.id === itemId);
  if (!item) return;
  if (!confirm(`确定删除这条 SOP 事项吗？\n\n「${item.text}」`)) return;
  stage.items = stage.items.filter(i => i.id !== itemId);
  saveTrialLessonState();
  showToast('已删除该条事项');
}

function resetTrialLessonChecks(role) {
  const isTeacher = role !== 'subject';
  const label = isTeacher ? `体验课「${getActiveTrialSession().name}」` : '学科端统筹';
  if (!confirm(`确定重置「${label}」的所有勾选状态吗？`)) return;
  getTrialStagesByRole(role).forEach(s => {
    (s.items || []).forEach(i => { i.checked = false; });
  });
  saveTrialLessonState();
  showToast(`已重置${label}勾选`);
}

async function copyTrialLessonScript(role, stageId, scriptIdx) {
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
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

function startEditTrialScript(role, stageId, scriptIdx) {
  editingTrialScriptKey = `${role}::${stageId}::${scriptIdx}`;
  renderTrialLessonSOP();
  const ta = document.getElementById(`tlScriptEditor_${role}_${stageId}_${scriptIdx}`);
  if (ta) {
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }
}

function cancelEditTrialScript() {
  editingTrialScriptKey = null;
  renderTrialLessonSOP();
}

function saveTrialScriptEdit(role, stageId, scriptIdx) {
  const ta = document.getElementById(`tlScriptEditor_${role}_${stageId}_${scriptIdx}`);
  if (!ta) return;
  const newText = ta.value.trim();
  if (!newText) {
    showToast('话术内容不能为空');
    return;
  }
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
  const sc = stage && stage.scripts && stage.scripts[scriptIdx];
  if (!sc) return;
  sc.text = newText;
  editingTrialScriptKey = null;
  saveTrialLessonState();
  showToast(`已保存「${sc.label}」`);
}

function restoreDefaultTrialScript(role, stageId, scriptIdx) {
  const defaultStages = role === 'subject' ? createDefaultTrialSubjectStages() : createDefaultTrialTeacherStages();
  const defStage = defaultStages.find(s => s.id === stageId);
  const defSc = defStage && defStage.scripts && defStage.scripts[scriptIdx];
  if (!defSc) {
    showToast('未找到默认模板');
    return;
  }
  const stage = getTrialStagesByRole(role).find(s => s.id === stageId);
  const sc = stage && stage.scripts && stage.scripts[scriptIdx];
  if (!sc) return;
  sc.text = defSc.text;
  editingTrialScriptKey = null;
  saveTrialLessonState();
  showToast(`已恢复「${sc.label}」默认模板`);
}
