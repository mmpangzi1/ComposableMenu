import { NativeModules } from 'react-native';

// 获取原生服务模块
const NativeServiceModule = NativeModules.NativeServiceModule;

// 直接调用原生服务的UserService实现
const UserService = {
  // 查询当前用户信息
  async getCurrentUser() {
    return await NativeServiceModule.callService('UserService', 'getCurrentUser', {});
  },

  // 更新用户信息
  async updateUserInfo(userInfo) {
    return await NativeServiceModule.callService('UserService', 'updateUserInfo', userInfo);
  },

  // 用户登出
  async logout() {
    return await NativeServiceModule.callService('UserService', 'logout', {});
  }
};

// 直接调用原生服务的AlertService实现
const AlertService = {
  // 显示Alert对话框
  async showAlert(options) {
    return await NativeServiceModule.callService('AlertService', 'showAlert', options);
  },

  // 简化版的alert.open方法
  async open(title, message) {
    return this.showAlert({
      title,
      message
    });
  }
};

// 导入Router
import Router from './Router';

// 导出服务
export { UserService, AlertService, Router };
