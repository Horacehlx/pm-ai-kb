---
date: 2026-05-24
topic: PM AI 工具知识库
---

## What We're Building

面向产品经理的 AI 工具实战知识库网站：按工作场景组织内容，每个场景下推荐工具 + 教程，内容通过后台管理，资源可下载。所有人可公开访问。

## Why This Approach

Next.js + Supabase 全栈方案：前后端一体部署到 Vercel（免费），MDX 写教程灵活支撑图文混合内容，Supabase 免费层提供数据库 + 文件存储，shadcn/ui 快速搭建管理后台 UI。

## Key Decisions

- **内容形式**：场景为主线（写 PRD、竞品分析、数据分析等），每个场景含 MDX 教程 + 关联工具推荐 + 可下载资源
- **后台管理**：Supabase Auth 单人登录 + 轻量场景编辑器 + 文件管理 + 工具库管理
- **下载走直链**：Supabase Storage 生成的公开 URL，不经服务器中转
- **MDX 编辑器**：@mdxeditor/editor，实时预览
- **部署**：GitHub + Vercel 自动部署 + Vercel 默认域名

## Architecture

```
用户端：公开访问
├── 首页 — 场景分类卡片 + 搜索
├── 场景列表 — 按分类浏览
├── 场景详情 — MDX 渲染 + 工具推荐 + 资源下载

管理端：需登录（/admin）
├── 内容管理 — 场景 CRUD（MDX 编辑器 + 实时预览）
├── 文件管理 — Supabase Storage 上传/关联
└── 工具管理 — 工具库 CRUD
```

## Tech Stack

- **框架**：Next.js 14 App Router + TypeScript
- **样式**：Tailwind CSS + shadcn/ui
- **后端**：Supabase（Auth / DB / Storage）
- **内容**：MDX（@mdxeditor/editor + next-mdx-remote）
- **部署**：Vercel

## Data Model

- `categories` — 场景分类
- `scenarios` — 场景（标题、简介、MDX 内容、分类、关联工具、关联文件、发布状态）
- `tools` — AI 工具（名称、链接、描述、标签）
- `files` — 可下载资源（名称、Storage URL、关联场景）

## Non-Goals

- 不搞多用户权限体系（单人管理）
- 不做评论/互动功能
- 不做全文搜索（先用分类浏览 + 标题搜索）
- 不做自定义域名（先用 Vercel 默认域名）

## Next Steps

1. 初始化 Next.js 项目 + Tailwind + shadcn/ui
2. 搭建 Supabase 项目 + 建表
3. 实现公开页面（首页、场景列表、场景详情）
4. 实现管理后台（场景编辑、文件上传、工具管理）
5. 部署到 Vercel
