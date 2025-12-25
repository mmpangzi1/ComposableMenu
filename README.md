# ComposableMenu - 跨平台应用开发项目

一个基于 React 和 React Native 开发的跨平台应用项目，包含移动端应用、Web 编辑器和共享组件库。

## 项目概述

本项目采用模块化架构设计，实现了一套代码多端运行的解决方案。主要包含三个核心模块：

1. **rn-app**：React Native 移动端应用，用于展示和管理菜单功能
2. **shared-components**：跨平台共享组件库，支持 React Native 和 Web 平台
3. **web-editor**：Web 编辑器应用，用于内容管理和编辑

## 技术栈

### 核心技术

- **React** 17.0.2 - 前端框架
- **React Native** 0.68.1 - 移动端开发框架
- **React Native Web** 0.21.2 - Web 平台支持

### 状态管理

- **Redux** 4.0.5 - 状态管理库
- **React Redux** 8.0.3 - React 绑定
- **Redux Thunk** 2.3.0 - 异步中间件

### 构建工具

- **Vite** - 前端构建工具
- **React Native CLI** - 移动端构建工具

### 后端技术

- **Node.js** - 运行环境
- **Koa.js** - Web 框架
- **SQLite** - 数据库

## 目录结构

```
ComposableMenu/
├── rn-app/                 # React Native 移动端应用
│   ├── src/                # 源代码
│   ├── android/            # Android 平台代码
│   ├── ios/                # iOS 平台代码
│   └── package.json        # 依赖配置
├── shared-components/      # 跨平台共享组件库
│   ├── components/         # 通用组件
│   ├── utils/              # 工具函数
│   └── package.json        # 依赖配置
├── web-editor/             # Web 编辑器应用
│   ├── backend/            # 后端服务
│   ├── frontend/           # 前端应用
│   └── package.json        # 依赖配置
└── README.md               # 项目说明文档
```

## 功能特性

### 1. rn-app (移动端应用)

- 组件展示与管理
- 跨平台兼容设计
- 原生服务集成

### 2. shared-components (共享组件库)

- PlatformService：平台兼容服务
- 支持 React Native 和 Web 平台

### 3. web-editor (Web 编辑器)

- 内容管理系统

## 安装与运行

### 前置要求

- Node.js 14.0.0 或更高版本
- npm 6.0.0 或更高版本
- React Native 开发环境（用于运行移动端应用）

### 1. 安装共享组件库

```bash
# 进入 shared-components 目录
cd shared-components
npm install
```

### 2. 安装并运行移动端应用

```bash
# 进入 rn-app 目录
cd rn-app

# 安装依赖
npm install

# 启动开发服务器
npm start

# 运行 Android 应用
npm run android

```

### 3. 安装并运行 Web 编辑器

#### 后端服务

```bash
# 进入 web-editor/backend 目录
cd web-editor/backend

# 安装依赖
npm install

# 启动后端服务
npm run dev
```

#### 前端应用

```bash
# 进入 web-editor/frontend 目录
cd web-editor/frontend

# 安装依赖
npm install

# 启动前端服务
npm run dev
```

## 开发流程

1. **组件开发**：在 shared-components 模块中开发跨平台组件
2. **移动端集成**：在 rn-app 中集成和使用共享组件
3. **Web 应用集成**：在 web-editor 中集成和使用共享组件
4. **测试**：在各平台测试组件功能和兼容性
5. **构建部署**：构建各平台的生产版本

## 平台兼容机制

本项目通过以下机制实现跨平台兼容：

1. **条件导入**：根据 `Platform.OS` 动态导入不同平台的实现
2. **统一接口**：所有组件和服务提供统一的接口
3. **样式适配**：使用 React Native 样式系统自动适配不同平台
4. **兜底服务**：当平台特定实现不可用时，提供兜底服务



## 项目架构图

```
┌─────────────────────────────────────────────────────┐
│                  跨平台应用项目                     │
├─────────────┬───────────────────┬───────────────────┤
│   rn-app    │ shared-components │   web-editor      │
│  (移动端)   │   (共享组件)      │   (Web 编辑器)    │
├─────────────┤                   ├───────────────────┤
│             │                   │   frontend        │
│  React      │   React +         │   (React + Vite)  │
│  Native     │   React Native    ├───────────────────┤
│             │   Web             │                   │
│             │                   │   backend         │
│             │                   │   (Node.js + Koa) │
└─────────────┴───────────────────┴───────────────────┘
```


## 许可证

MIT License



## 更新日志

### v0.0.1 (2025-12-25)
- 初始版本
- 创建项目结构
- 实现核心模块
- 完成跨平台兼容设计

---

**ComposableMenu** - 构建跨平台应用的解决方案
