import { NativeModules } from 'react-native';

// 获取原生Router模块
const RouterModule = NativeModules.RouterModule;

/**
 * 路由服务类
 */
class Router {
  constructor() {
    this.initialized = false;
  }

  /**
   * 初始化路由服务
   */
  async initialize() {
    if (this.initialized) return true;

    try {
      // 路由服务不需要特殊初始化
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize router service:', error);
      return false;
    }
  }

  /**
   * 导航到指定页面
   * @param {string} routeUrl 页面路由地址
   * @param {object} params 导航参数
   */
  async navigate(routeUrl, params = {}) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }
      // 原生端调用原生RouterModule
      const paramsStr = JSON.stringify(params);
      return await RouterModule.navigate(routeUrl, paramsStr);
    } catch (error) {
      console.error(`Failed to navigate to ${routeUrl}:`, error);
      throw error;
    }
  }

  /**
   * 返回到上一页
   */
  async goBack() {
    try {
      if (!this.initialized) {
        await this.initialize();
      }
      // 原生端调用原生RouterModule
      return await RouterModule.goBack();
    } catch (error) {
      console.error('Failed to go back:', error);
      throw error;
    }
  }

  /**
   * 返回到指定页面
   * @param {string} routeUrl 目标页面路由地址
   */
  async goBackTo(routeUrl) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }
      // 原生端调用原生RouterModule
      return await RouterModule.goBackTo(routeUrl);
    } catch (error) {
      console.error(`Failed to go back to ${routeUrl}:`, error);
      throw error;
    }
  }

  /**
   * 获取当前页面信息
   */
  async getCurrentPage() {
    try {
      if (!this.initialized) {
        await this.initialize();
      }
      return await RouterModule.getCurrentPage();
    } catch (error) {
      console.error('Failed to get current page:', error);
      throw error;
    }
  }

  /**
   * 关闭指定页面
   * @param {string} routeUrl 页面路由地址
   */
  async closePage(routeUrl) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      return await RouterModule.closePage(routeUrl);
    } catch (error) {
      console.error(`Failed to close page ${routeUrl}:`, error);
      throw error;
    }
  }

  /**
   * 简化的导航方法，用于向后兼容
   * @param {string} routeUrl 页面路由地址
   */
  async nativePush(routeUrl) {
    return this.navigate(routeUrl);
  }
}

// 创建单例实例
const router = new Router();

export default router;