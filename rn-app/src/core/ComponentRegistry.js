/**
 * 组件注册中心
 * 统一管理所有可配置组件
 */
import componentMetadata from './ComponentMetadata';
import ComponentConfigLoader from './ComponentConfigLoader';

class ComponentRegistry {
  constructor() {
    if (ComponentRegistry.instance) {
      return ComponentRegistry.instance;
    }
    this.components = new Map();
    ComponentRegistry.instance = this;
  }

  /**
   * 注册单个组件
   * @param {string} type - 组件类型标识
   * @param {React.Component} component - React组件类
   * @param {Object} options - 组件配置选项
   * @param {Object} metadata - 组件元数据配置
   * @param {string} version - 版本号
   */
  register(type, component, options = {}, metadata = null, version = "1.0.0") {
    if (!type || !component) {
      throw new Error('组件类型和组件类必须提供');
    }

    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();

    this.components.set(lowerCaseType, {
      component,
      options,
      registeredAt: Date.now(),
      version
    });

    // 如果提供了元数据，注册元数据
    if (metadata) {
      componentMetadata.registerMetadata(lowerCaseType, metadata, version);
    }

    console.log(`组件 ${lowerCaseType} 已成功注册 (版本: ${version})`);
  }

  /**
   * 批量注册组件
   * @param {Array} componentsConfig - 组件配置数组，每项包含type、component、options和可选的metadata
   */
  registerMultiple(componentsConfig) {
    if (!Array.isArray(componentsConfig)) {
      throw new Error('componentsConfig必须是数组');
    }

    componentsConfig.forEach(({ type, component, options = {}, metadata = null, version = "1.0.0" }) => {
      this.register(type, component, options, metadata, version);
    });
  }

  /**
   * 获取组件
   * @param {string} type - 组件类型标识
   * @param {string} version - 版本号 (可选)
   * @returns {Object|null} 组件配置对象或null
   */
  get(type, version = null) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    const componentConfig = this.components.get(lowerCaseType);
    if (!componentConfig) {
      console.warn(`未找到类型为 ${type} 的组件`);
      return null;
    }

    // 如果指定了版本且不匹配，返回null
    if (version && componentConfig.version !== version) {
      console.warn(`未找到类型为 ${type} 版本为 ${version} 的组件`);
      return null;
    }

    return componentConfig;
  }

  /**
   * 检查组件是否已注册
   * @param {string} type - 组件类型标识
   * @returns {boolean} 是否已注册
   */
  has(type) {
    return this.components.has(type.toLowerCase());
  }

  /**
   * 获取所有注册的组件类型
   * @returns {Array} 组件类型数组
   */
  getAllTypes() {
    return Array.from(this.components.keys());
  }

  /**
   * 从配置文件注册组件
   * @param {string} type - 组件类型标识
   * @param {React.Component} component - React组件类
   * @param {Object} config - 组件配置对象
   */
  registerFromConfig(type, component, config) {
    if (!type || !component || !config) {
      throw new Error('组件类型、组件类和配置必须提供');
    }

    // 验证配置
    ComponentConfigLoader.validateConfig(config);

    // 使用配置注册组件
    return this.register(
      type,
      component,
      config.options || {},
      config.metadata || null,
      config.version || "1.0.0"
    );
  }

  /**
   * 批量从配置文件注册组件
   * @param {Array} componentsConfig - 组件配置数组，每项包含type、component和config
   */
  registerMultipleFromConfig(componentsConfig) {
    if (!Array.isArray(componentsConfig)) {
      throw new Error('componentsConfig必须是数组');
    }

    return componentsConfig.map(({ type, component, config }) => {
      return this.registerFromConfig(type, component, config);
    });
  }

  /**
   * 获取所有注册的组件配置
   * @returns {Object} 组件配置映射
   */
  getAllComponents() {
    const result = {};
    this.components.forEach((config, type) => {
      result[type] = config;
    });
    return result;
  }

  /**
   * 获取组件元数据
   * @param {string} type - 组件类型标识
   * @param {string} version - 版本号 (可选，默认获取最新版本)
   * @returns {Object|null} 组件元数据
   */
  getComponentMetadata(type, version = null) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    return componentMetadata.getMetadata(lowerCaseType, version);
  }

  /**
   * 注册组件元数据
   * @param {string} type - 组件类型标识
   * @param {Object} metadata - 组件元数据配置
   * @param {string} version - 版本号 (默认: "1.0.0")
   */
  registerComponentMetadata(type, metadata, version = "1.0.0") {
    // 检查组件是否已注册
    if (!this.components.has(type)) {
      throw new Error(`组件 ${type} 尚未注册，请先注册组件`);
    }

    componentMetadata.registerMetadata(type, metadata, version);
  }

  /**
   * 注销组件
   * @param {string} type - 组件类型标识
   * @returns {boolean} 是否成功注销
   */
  unregister(type) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    const result = this.components.delete(lowerCaseType);
    if (result) {
      console.log(`组件 ${lowerCaseType} 已成功注销`);
    }
    return result;
  }

  /**
   * 清空所有注册的组件
   */
  clear() {
    this.components.clear();
    console.log('所有组件已清空');
  }
}

// 导出单例实例
const componentRegistry = new ComponentRegistry();
export default componentRegistry;
export { ComponentRegistry };
export { componentMetadata };