// Web端的Router mock实现
import { message } from 'antd';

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

      // Web端模拟导航，只弹框提醒，不实际跳转
      const messageText = `Web mock Router: 导航到 ${routeUrl}，参数: ${JSON.stringify(params)}`;
      console.log(messageText);
      message.info(messageText);
      
      return {
        success: true,
        message: 'Navigation started successfully'
      };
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

      // Web端模拟返回，只弹框提醒，不实际跳转
      const messageText = 'Web mock Router: 返回上一页';
      console.log(messageText);
      message.info(messageText);
      
      return {
        success: true,
        message: 'Go back started successfully'
      };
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

      // Web端模拟返回到指定页面，只弹框提醒，不实际跳转
      const messageText = `Web mock Router: 返回到 ${routeUrl}`;
      console.log(messageText);
      message.info(messageText);
      
      return {
        success: true,
        message: 'Go back to started successfully'
      };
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

      // Web端返回当前页面信息
      console.log('Web mock Router: Getting current page');
      return {
        success: true,
        pageInfo: {
          pageId: 'webCurrentPage',
          pageUrl: window.location.hash.substring(1) || 'home',
          pageTitle: document.title
        }
      };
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

      // Web端模拟关闭页面，只弹框提醒，不实际跳转
      const messageText = `Web mock Router: 关闭页面 ${routeUrl}`;
      console.log(messageText);
      message.info(messageText);
      
      return {
        success: true,
        message: 'Close page started successfully'
      };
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