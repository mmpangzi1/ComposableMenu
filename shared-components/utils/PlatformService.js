import { Platform } from 'react-native';

/**
 * 平台兼容服务类
 * 用于统一处理不同平台和环境下的模块导入和使用
 */
class PlatformService {
  constructor() {
    this.services = new Map();
    this.initialize();
  }

  /**
   * 初始化服务
   */
  async initialize() {
    // 先设置兜底服务，确保getService()始终返回有效服务
    console.log("Platform.OS:" + Platform.OS)
    // 根据平台和环境导入不同的服务实现
    if (Platform.OS === 'web') {
      // Web平台导入
      await this.importWebServices();
    } else {
      // React Native平台导入
      await this.importRNWebServices();
    }
  }
  
  /**
   * 设置React Native平台服务
   */
async  importRNWebServices() {
    try {
      // React Native平台导入src中的NativeService
      console.log('importRNWebServices called, Platform.OS:', Platform.OS);
      // 只有在非web环境下才尝试导入
      if (Platform.OS !== 'web') {
        console.log("aaaaa");
        try {
          // 从rn-app/src导入NativeService
          const { UserService, AlertService, Router }= await require('../../../src/native/NativeService')
          this.services.set('UserService', UserService);
          this.services.set('AlertService', AlertService);
          this.services.set('Router', Router);
        } catch (error) {
          console.error('Failed to import NativeService from rn-app, using fallback services:', error);
          this.initializeFallbackServices();
        }
      }

    } catch (error) {
      console.error('Failed to import RN services:', error);
    }
  }

  /**
   * 导入Web平台服务
   */
 async importWebServices() {
    try {
      // Web平台导入web-editor中的NativeService
      console.log("importWebServices")
      const { UserService, AlertService, Router }= await import('../../web-editor/frontend/src/native/NativeService')
        this.services.set('UserService', UserService);
        this.services.set('AlertService', AlertService);
        this.services.set('Router', Router);
  
    } catch (error) {
      console.error('Failed to import web services:', error);
      this.initializeFallbackServices();
    }
  }

  /**
   * 初始化兜底服务
   * 当无法导入真实服务时使用
   */
  initializeFallbackServices() {
    console.log('Using fallback services...');
    
    // 兜底UserService
    const fallbackUserService = {
      getCurrentUser: async () => {
        return {
          success: true,
          userInfo: {
            userId: 'fallback123',
            userName: '兜底用户',
            email: 'fallback@example.com',
            avatar: 'https://example.com/fallback-avatar.png',
            phone: '13800138000'
          }
        };
      },
      updateUserInfo: async (userInfo) => {
        return {
          success: true,
          updatedUserInfo: {
            userId: 'fallback123',
            userName: userInfo.userName || '兜底用户',
            email: userInfo.email || 'fallback@example.com',
            avatar: userInfo.avatar || 'https://example.com/fallback-avatar.png',
            phone: userInfo.phone || '13800138000'
          }
        };
      },
      logout: async () => {
        return { success: true };
      }
    };
    
    // 兜底AlertService
    const fallbackAlertService = {
      showAlert: async (options) => {
        console.log(`Fallback Alert: ${options.title} - ${options.message}`);
        // 使用浏览器的alert作为兜底
        if (typeof alert === 'function') {
          alert(`${options.title || '提示'}\n${options.message || ''}`);
        }
        return { success: true };
      },
      open: async (title, message) => {
        return this.showAlert({ title, message });
      }
    };
    
    // 兜底Router
    const fallbackRouter = {
      navigate: async (routeUrl, params = {}) => {
        console.log(`Fallback Router: Navigating to ${routeUrl} with params:`, params);
        // 使用浏览器的hash路由作为兜底
        if (typeof window !== 'undefined') {
          window.location.hash = `#${routeUrl}`;
        }
        return { success: true, message: 'Navigation started successfully' };
      },
      goBack: async () => {
        console.log('Fallback Router: Going back');
        if (typeof window !== 'undefined') {
          window.history.back();
        }
        return { success: true, message: 'Go back started successfully' };
      },
      goBackTo: async (routeUrl) => {
        console.log(`Fallback Router: Going back to ${routeUrl}`);
        if (typeof window !== 'undefined') {
          window.location.hash = `#${routeUrl}`;
        }
        return { success: true, message: 'Go back to started successfully' };
      },
      getCurrentPage: async () => {
        return {
          success: true,
          pageInfo: {
            pageId: 'fallbackPage',
            pageUrl: typeof window !== 'undefined' ? window.location.hash.substring(1) || 'home' : 'home',
            pageTitle: typeof document !== 'undefined' ? document.title : 'Fallback Page'
          }
        };
      },
      closePage: async (routeUrl) => {
        console.log(`Fallback Router: Closing page ${routeUrl}`);
        return { success: true, message: 'Close page started successfully' };
      },
      nativePush: async (routeUrl) => {
        return this.navigate(routeUrl);
      }
    };
    
    // 设置兜底服务
    this.services.set('UserService', fallbackUserService);
    this.services.set('AlertService', fallbackAlertService);
    this.services.set('Router', fallbackRouter);
  }

  /**
   * 获取指定服务
   * @param {string} serviceName 服务名称
   * @returns {Object} 服务实例
   */
  getService(serviceName) {
    return this.services.get(serviceName) || null;
  }

  /**
   * 获取UserService
   * @returns {Object} UserService实例
   */
  getUserService() {
    return this.getService('UserService');
  }

  /**
   * 获取AlertService
   * @returns {Object} AlertService实例
   */
  getAlertService() {
    return this.getService('AlertService');
  }

  /**
   * 获取Router
   * @returns {Object} Router实例
   */
  getRouter() {
    return this.getService('Router');
  }
}

// 创建单例实例
const platformService = new PlatformService();

export default platformService;