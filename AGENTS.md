# AGENTS.md — EduGrow 项目架构与维护规则

本文档为后续 AI 助手维护 EduGrow（教师专业能力成长笔记系统）的速查指南，旨在规范模块边界、降低上下文读取的 Token 消耗，确保后续维护采用**局部精准读取、增量安全修改**的方式进行。

---

## 1. 项目定位与运行约束

- **定位**：纯前端轻量化教师专业成长知识库与图文画册，开箱即用。
- **运行环境**：无需复杂 Node.js 构建工具链，支持双击直接在浏览器打开（`file:///`）或静态托管（GitHub Pages、Vercel 等）。
- **外部依赖（CDN）**：
  - FontAwesome 6.4.0（图标）
  - marked.js（Markdown 解析渲染）
  - @supabase/supabase-js@2（云端多端实时同步与 WebSocket 监听）
  - Google Fonts（Plus Jakarta Sans、Noto Sans SC、JetBrains Mono）

---

## 2. 目录结构与职责分工（目标规划）

```text
网站搭建/
├── index.html              # 纯净应用主骨架（仅保留轻量 HTML 结构与入口挂载）
├── AGENTS.md               # [本文件] AI 维护规则、模块定位与依赖索引
├── README.md               # 用户使用指南
├── supabase_setup.sql      # Supabase 云数据库初始化与 RLS 权限放通脚本
│
├── css/                    # 样式模块（解耦后）
│   ├── theme.css           # 亮暗色变量、CSS Tokens、色系定义
│   ├── layout.css          # 侧边栏、顶栏、主工作区、抽屉与自适应响应式布局
│   └── components.css      # 笔记卡片(含7种温和底色)、弹窗、工具栏、画册排版、灯箱
│
├── js/                     # 业务与逻辑模块（解耦后）
│   ├── app.js              # 应用初始化生命周期与全局事件调度
│   ├── state.js            # 响应式状态管理（state、galleryState、读写持久化）
│   ├── cloud-sync.js       # Supabase 连接、拉取、推送与 Realtime 广播监听
│   ├── notes.js            # 笔记增删改查、标签过滤、搜索、颜色切换与删除黑名单
│   ├── categories.js       # 板块管理、增删改查、排序与关联笔记安全迁移
│   ├── gallery.js          # 课本图文全景画册渲染、一栏一栏管理与全屏灯箱交互
│   └── image-handler.js    # Canvas 前端智能压缩、剪贴板 Ctrl+V 捕获与拖拽上传
│
├── data/                   # 预置业务数据与配置参数（解耦后）
│   ├── default-notes.js    # 预置教学微笔记数据（口播稿、绘本教学等）
│   ├── default-gallery.js  # 课本全景图文画册默认栏目配置
│   └── default-categories.js # 初始板块配置
│
└── 课本介绍/               # 静态资源与图片素材
    ├── optimized/          # 前端高保真轻量 WebP 图片（单图 60~120KB，禁止直接内嵌几十万字符 Base64）
    │   ├── 全套课本预览.webp
    │   ├── 词汇.webp
    │   ├── 句型.webp
    │   ├── 阅读.webp
    │   ├── KP考试原题型改编题.webp
    │   └── 配套课后绘本.webp
    └── *.png / *.docx      # 原始讲义与高分原图备份
```

---

## 3. 核心功能模块位置索引

| 业务功能 | 核心状态 / 函数 | 关键注意点 |
| :--- | :--- | :--- |
| **持久化删除机制** | `edugrow_deleted_notes` (localStorage) | 用户删除的笔记 ID 会写入黑名单，初始化或云端拉取时**严禁复活已删除笔记** |
| **云端实时同步** | `initSupabaseSync()`, `pushDataToCloud()` | 采用增量合并策略；URL 需自动清洗去除 `/rest/v1` 后缀 |
| **卡片深度换色** | `note.colorClass`, `quickSetCardColor()` | 联动卡片温润背景（`--card-bg-*`）、边框与左上角分类徽章 |
| **板块完全解锁** | `deleteCategory()`, `saveCategory()` | 已移除 `defaultCatIds` 限制；删除板块时关联笔记安全迁移至通用分类 |
| **课本图文画册** | `galleryState.items`, `renderGalleryItems()` | 一图对应一文；图片引用优先采用静态相对路径，避免内嵌长 Base64 |
| **图片智能压缩** | `compressGalleryImage()`, `processAndInsertImage()` | Canvas 限制最大宽 1200px / 1280px，质量 0.82，防止撑爆存储与网络 |

---

## 4. 后续 AI 维护行为守则（Token 控制标准）

1. **增量修改**：所有更新必须基于现有代码进行增量修改，不重新生成完整文件，不重构无关代码。
2. **定向检索**：优先使用 `grep` / 定向搜索定位相关文件和函数，严禁无目的扫描整个项目。
3. **按需阅读**：仅阅读完成当前任务所需的文件及依赖，禁止盲读非必要文件与历史日志。
4. **范围克制**：不重构无关代码，排除无关依赖、构建产物及历史备份日志。
5. **保真原则**：严格保留现有功能、界面风格、配色系统及数据结构规范。
6. **组件复用**：优先复用现有组件、DOM 结构和通用函数，不重复造轮子。
7. **数据隔离**：新增或修改教研文章、文案、配置时，只修改 `data/` 下的数据文件，不触碰核心交互逻辑。静态图片统一放在 `课本介绍/optimized/` 中以相对路径引用，严禁向代码中硬编码大体积 Base64。
8. **静默修改**：直接通过工具修改代码，不在用户对话回复中重复输出完整长代码。
9. **闭环测试**：每次修改后完成必要语法与依赖测试，确认无误后停止操作。
10. **精简汇报**：最终回复严格遵循高信噪比原则，仅汇报修改文件、修改内容及测试结果。
