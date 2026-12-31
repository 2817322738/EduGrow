const startGroups=[
  ['常用','fa-compass','zone warning migrant level demo ketgrade m2 m4'],
  ['入学政策','fa-file-lines','入学与校情'],
  ['天河校情','fa-school',''],
  ['家长咨询','fa-comments','首次咨询 班层选择 拼读与阅读 上课与课后 调课与退转'],
  ['体验与诊断','fa-clipboard-check','体验与诊断'],
  ['课程与考试','fa-book-open','教材与规划 KET~评分 课程介绍'],
  ['赋能课','fa-headphones','赋能课笔记'],
  ['项目实务','fa-clipboard-list','workshop']
];
const primaryActions=[
 ['existing','已有家校笔记','fa-book','家长咨询'],
 ['teacherNotes','已有赋能笔记','fa-book','赋能课'],
 ['zone','中怡咨询','fa-location-dot','入学政策'],
 ['schools','小学与初中对口','fa-school','天河校情 入学政策'],
 ['trial','体验课 SOP','fa-list-check','体验与诊断'],
 ['diagnose','诊断卷号','fa-magnifying-glass','体验与诊断'],
 ['first','第一节课','fa-circle-play','体验与诊断 家长咨询'],
 ['feed','学情反馈','fa-wand-magic-sparkles','家长咨询 体验与诊断'],
 ['parents','咨询知识库','fa-comments','家长咨询'],
 ['ket','KET 评分','fa-table','课程与考试'],
 ['product','课程介绍 ↗','fa-arrow-up-right-from-square','课程与考试'],
 ['books','教材画册','fa-images','课程与考试'],
 ['training','按期查回放 ↗','fa-headphones','赋能课'],
 ['policy','招生原文 ↗','fa-file-lines','入学政策 天河校情'],
 ['notice','预警原文 ↗','fa-triangle-exclamation','天河校情']
];


const projectKit=teacherShelf.data?.kit || [
  [
    "中怡面谈 · 先问三句",
    "孩子哪年入学？孩子户籍是天河、广州其他区还是非穗籍？实际住址与房产或租赁情况怎样？",
    "涉及具体地址、证件和孩子个人信息，请转为私下咨询。归档只留核验进度。",
    "zone"
  ],
  [
    "校情讲座 · 华阳案例",
    "开场可以问“查到了华阳小学，能确定在哪个校区上课吗？”然后对照第 36 页，讲清校区容量。再到第 43 页，区分今天的小学地段和毕业那年的初中安排。",
    "家长追问学位是否足够时，回到 2027 预警适用对象、登记时间和超额安排。",
    "warning"
  ],
  [
    "选校比较 · 两所小学都对口广州中学",
    "先确认两所学校是否具备申请条件。以华阳和龙口西为例，2026 年对口初中相同，下一步更值得核对实际校区、早晚通勤、课后接送和学位风险。",
    "现场让家长各说一个不能妥协的条件，先删掉不可行的选择。",
    "middle"
  ]
];
