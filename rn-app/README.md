# ComposableMenu - React Native 应用

一个基于 React Native 开发的移动端应用，用于展示和管理菜单功能。

## 功能特性

- 跨平台支持（iOS/Android）
- 模块化架构设计
- 集成原生服务调用
- 支持与 Web 端数据同步
- 响应式设计

## 技术栈

- React Native 0.68.1
- React 17.0.2
- Redux 4.0.5
- React Redux 8.0.3
- Redux Thunk 2.3.0

## 目录结构

```
r-app/
├── src/
│   ├── components/      # 通用组件
│   ├── core/            # 核心功能模块
│   ├── native/          # 原生服务集成
│   ├── pages/           # 页面组件
│   └── utils/           # 工具函数
├── android/             # Android 平台代码
├── ios/                 # iOS 平台代码
└── node_modules/        # 依赖包
```

## 开发环境设置

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

### 运行应用

#### Android

```bash
npm run android
```

#### iOS

```bash
npm run ios
```

## 测试

运行单元测试：

```bash
npm test
```

## 代码规范

使用 ESLint 进行代码检查：

```bash
npm run lint
```

## 依赖说明

- `shared-components`：项目共享组件库

## 原生服务集成

应用通过 `NativeService` 模块与原生平台进行交互，主要包含：

- UserService：用户信息管理
- AlertService：弹窗提示服务
- Router：页面路由管理

## 版本更新日志

### v0.0.1
- 初始版本
- 基础框架搭建
- 原生服务集成
- 共享组件接入

## 许可证

MIT License
