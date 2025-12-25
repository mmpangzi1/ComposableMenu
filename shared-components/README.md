# shared-components

共享组件库，用于跨平台（React Native 和 Web）应用开发。

## 概述

该组件库包含了在 React Native 和 Web 平台之间共享的通用组件，实现了一套代码多端运行的架构设计。

## 技术栈

- React
- React Native
- React Native Web
- JavaScript (ES6+)



### 工具类

- **PlatformService**：平台兼容服务
  - 统一处理不同平台的服务导入
  - 提供兜底服务实现
  - 支持动态加载平台特定服务

## 目录结构

```
shared-components/
├── assets/           # 静态资源
├── UserInfoSection/  # 用户信息组件
│   └── UserInfoSection.jsx
├── MenuGroup/        # 菜单组组件
│   └── MenuGroup.jsx
├── utils/            # 工具函数和服务
│   └── PlatformService.js
├── index.js          # 组件库入口
└── package.json      # 包配置
```

## 安装

### 本地开发安装

```bash
# 在主项目中通过相对路径安装
npm install file:../shared-components
```

### 作为依赖使用

```bash
# 从 npm 安装（未来版本）
npm install shared-components
```

## 使用方式

### 导入组件

```javascript
// 导入单个组件
import UserInfoSection from 'shared-components/UserInfoSection/UserInfoSection';
import MenuGroup from 'shared-components/MenuGroup/MenuGroup';

// 或从入口文件导入
import { UserInfoSection, MenuGroup } from 'shared-components';
```




#### PlatformService 工具

```javascript
import platformService from 'shared-components/utils/PlatformService';

// 获取用户服务
const userService = platformService.getUserService();

// 使用用户服务
const currentUser = await userService.getCurrentUser();

// 获取路由服务
const router = platformService.getRouter();

// 使用路由服务
await router.navigate('/home', { param: 'value' });
```

## 平台兼容机制

该组件库通过以下机制实现跨平台兼容：

1. **条件导入**：根据 `Platform.OS` 动态导入不同平台的实现
2. **统一接口**：所有组件和服务提供统一的接口，屏蔽平台差异
3. **兜底实现**：当平台特定实现不可用时，提供兜底服务
4. **样式适配**：使用 React Native 样式系统，自动适配不同平台

## 开发指南

### 本地开发流程

1. 在 `shared-components` 目录下修改组件代码
2. 在主项目中重新安装依赖或使用 `npm link`
3. 运行主项目查看效果

### 添加新组件

1. 在 `shared-components` 目录下创建新组件文件夹
2. 编写组件代码，确保跨平台兼容性
3. 在 `index.js` 中导出新组件
4. 更新 README.md 文档

## 发布流程

1. 更新 `package.json` 中的版本号
2. 运行 `npm publish`（未来版本）

## 版本更新日志

### v0.0.1
- 初始版本
- 包含 UserInfoSection 组件
- 包含 MenuGroup 组件
- 实现 PlatformService 工具类

## 许可证

MIT License
