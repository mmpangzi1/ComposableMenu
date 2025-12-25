

// Mock User模块实现 - 直接返回mock数据，无需调用nativeService
const mockUserService = {
  // 查询当前用户信息
  async getCurrentUser() {
    console.log('Web UserService: getCurrentUser called, returning mock data');
    return {
      success: true,
      userInfo: {
        userId: 'web123456',
        userName: 'Web测试用户',
        email: 'web@example.com',
        avatar: 'https://s41.ax1x.com/2025/12/23/pZGiMAH.png',
        phone: '13800138000'
      }
    };
  },

  // 更新用户信息
  async updateUserInfo(userInfo) {
    console.log('Web UserService: updateUserInfo called, returning mock data');
    return {
      success: true,
      updatedUserInfo: {
        userId: 'web123456',
        userName: userInfo.userName || 'Web测试用户',
        email: userInfo.email || 'web@example.com',
        avatar: userInfo.avatar || 'https://s41.ax1x.com/2025/12/23/pZGiMAH.png',
        phone: userInfo.phone || '13800138000'
      }
    };
  },

  // 用户登出
  async logout() {
    console.log('Web UserService: logout called, returning mock data');
    return {
      success: true
    };
  }
};

// Mock Alert模块实现 - 直接返回mock数据，无需调用nativeService
const mockAlertService = {
  // 显示Alert对话框
  async showAlert(options) {
    console.log('Web AlertService: showAlert called, using browser alert');
    // 直接使用浏览器的alert
    alert(`${options.title || '提示'}\n${options.message || ''}`);
    return {
      success: true
    };
  },

  // 简化版的alert.open方法
  async open(title, message) {
    console.log('Web AlertService: open called');
    return this.showAlert({
      title,
      message
    });
  }
};

// 导入Router
import Router from './Router';

// 导出原生服务和mock服务
export { mockUserService as UserService, mockAlertService as AlertService, Router };