# web-editor

Web 编辑器应用，包含前端和后端服务。

## 概述

该项目是一个基于 Web 技术开发的编辑器应用，采用前后端分离架构，支持内容编辑、管理和发布功能。

## 技术栈

### 后端
- Node.js
- Koa.js
- SQLite

### 前端
- React
- Vite
- JavaScript (ES6+)

## 目录结构

```
web-editor/
├── backend/          # 后端服务
│   ├── app/          # 应用代码
│   ├── db.sqlite     # SQLite 数据库
│   └── package.json  # 后端依赖配置
├── frontend/         # 前端应用
│   ├── src/          # 源代码
│   ├── dist/         # 构建产物
│   └── package.json  # 前端依赖配置
└── README.md         # 项目说明文档
```

## 安装与运行

### 后端服务

#### 安装依赖

```bash
cd backend
npm install
```

#### 启动开发服务器

```bash
npm run dev
```

#### 构建生产版本

```bash
npm run build
```

### 前端应用

#### 安装依赖

```bash
cd frontend
npm install
```

#### 启动开发服务器

```bash
npm run dev
```

#### 构建生产版本

```bash
npm run build
```

## 功能特性

### 后端 API

- 内容管理 API
- 用户认证 API
- 文件上传 API
- 数据统计 API

### 前端功能

- 富文本编辑器
- 内容预览
- 模板管理
- 用户管理
- 数据统计展示

## 开发指南

### 代码规范

- 使用 ESLint 进行代码检查
- 遵循 JavaScript 标准风格
- 采用模块化设计

### 数据库设计

项目使用 SQLite 数据库，主要包含以下表：

- `users`：用户信息表
- `content`：内容表
- `templates`：模板表
- `logs`：操作日志表

### API 文档

API 文档采用 Swagger 生成，访问地址：

```
http://localhost:3000/api/docs
```

## 部署说明

### 开发环境部署

1. 启动后端服务
2. 启动前端服务
3. 访问 http://localhost:5173

### 生产环境部署

1. 构建前端应用
2. 构建后端应用
3. 配置环境变量
4. 启动生产服务器

## 版本更新日志

### v0.0.1
- 初始版本
- 前后端基础框架搭建
- 核心 API 实现
- 基本编辑功能

## 许可证

MIT License
