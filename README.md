# EduGrow · 教师专业能力成长笔记

一个纯前端单页应用，用于记录、分类与检索教师专业成长笔记。支持 Markdown 渲染、深浅主题切换、浏览器本地存储，以及基于 Supabase 的多端实时同步。

## 在线访问

https://2817322738.github.io/EduGrow/

由 GitHub Pages 托管：Source = Deploy from a branch，Branch = `main` / `(root)`。

## 本地运行

直接用浏览器打开 `index.html` 即可，无需构建步骤。

## 云端同步（可选）

1. 在 Supabase 项目的 SQL Editor 中运行本仓库的 `supabase_setup.sql`，创建 `edugrow_sync` 表并放通 anon 读写权限与 Realtime 广播。
2. 在网页的「手机与电脑多端实时同步」弹窗中填入 Project URL、Publishable / Anon Key 和个人专属同步口令。
3. 不同设备填写相同的三项即可实时同步。

> 同步凭据只保存在浏览器 localStorage，不会随代码上传到仓库。

## 技术栈

原生 HTML / CSS / JavaScript，通过 CDN 引入 marked（Markdown 渲染）、Supabase JS SDK、Font Awesome 与 Google Fonts，无构建依赖。
