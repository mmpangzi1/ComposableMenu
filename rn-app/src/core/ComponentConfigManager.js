/**
 * 组件配置管理器
 * 管理组件配置与组件类的关联
 */

import ComponentRegistry from './ComponentRegistry';
import ComponentConfigLoader from './ComponentConfigLoader';

class ComponentConfigManager {
  constructor() {
    this.componentMap = new Map();
    this.configMap = new Map();
  }

  /**
   * 注册组件类与配置的关联
   * @param {string} type - 组件类型标识
   * @param {React.Component} component - React组件类
   * @param {Object} config - 组件配置对象
   */
  registerComponentConfig(type, component, config) {
    if (!type || !component) {
      throw new Error('组件类型和组件类必须提供');
    }

    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();

    // 加载和验证配置
    const validatedConfig = ComponentConfigLoader.loadFromObject(config);

    // 保存组件类与配置的关联
    this.componentMap.set(lowerCaseType, component);
    this.configMap.set(lowerCaseType, validatedConfig);

    console.log(`组件配置 ${lowerCaseType} 已成功注册`);
  }

  /**
   * 批量注册组件类与配置的关联
   * @param {Array} componentsConfig - 组件配置数组，每项包含type、component和config
   */
  registerMultipleComponentConfigs(componentsConfig) {
    if (!Array.isArray(componentsConfig)) {
      throw new Error('componentsConfig必须是数组');
    }

    componentsConfig.forEach(({ type, component, config }) => {
      this.registerComponentConfig(type, component, config);
    });
  }

  /**
   * 注册所有配置好的组件到组件注册中心
   */
  registerAllComponents() {
    const componentsToRegister = [];

    this.componentMap.forEach((component, type) => {
      const config = this.configMap.get(type);
      if (config) {
        componentsToRegister.push({ type, component, config });
      }
    });

    return ComponentRegistry.registerMultipleFromConfig(componentsToRegister);
  }

  /**
   * 获取组件配置
   * @param {string} type - 组件类型标识
   * @returns {Object|null} 组件配置对象
   */
  getComponentConfig(type) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    return this.configMap.get(lowerCaseType) || null;
  }

  /**
   * 获取组件类
   * @param {string} type - 组件类型标识
   * @returns {React.Component|null} React组件类
   */
  getComponentClass(type) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    return this.componentMap.get(lowerCaseType) || null;
  }

  /**
   * 获取所有已注册的组件类型
   * @returns {Array} 组件类型数组
   */
  getAllRegisteredTypes() {
    return Array.from(this.componentMap.keys());
  }

  /**
   * 清除所有已注册的组件配置
   */
  clearAll() {
    this.componentMap.clear();
    this.configMap.clear();
    console.log('所有组件配置已清除');
  }
}

// 导出单例实例
const componentConfigManager = new ComponentConfigManager();
export default componentConfigManager;
export { ComponentConfigManager };