/**
 * @format
 */
import React from 'react';
import { AppRegistry } from 'react-native';
import { name as appName } from './app.json';
import MyPage from './src/pages/MyPage';

// 注册主应用组件
AppRegistry.registerComponent(appName, () => MyPage);
