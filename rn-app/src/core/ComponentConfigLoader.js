/**
 * 组件配置加载器
 * 从JSON配置文件加载组件配置信息
 */

class ComponentConfigLoader {
  /**
   * 从JSON字符串加载组件配置
   * @param {string} jsonString - JSON格式的组件配置字符串
   * @returns {Object} 解析后的组件配置对象
   */
  static loadFromJsonString(jsonString) {
    try {
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('解析组件配置JSON失败:', error);
      throw new Error(`解析组件配置JSON失败: ${error.message}`);
    }
  }

  /**
   * 从配置对象加载组件配置
   * @param {Object} configObject - 组件配置对象
   * @returns {Object} 验证后的组件配置对象
   */
  static loadFromObject(configObject) {
    if (!this.validateConfig(configObject)) {
      throw new Error('组件配置对象验证失败');
    }
    return configObject;
  }

  /**
   * 验证组件配置对象的结构
   * @param {Object} config - 组件配置对象
   * @returns {boolean} 配置是否有效
   */
  static validateConfig(config) {
    // 验证必要字段
    if (!config || typeof config !== 'object') {
      console.error('组件配置必须是对象');
      return false;
    }

    if (!config.type || typeof config.type !== 'string') {
      console.error('组件配置缺少必要的type字段');
      return false;
    }

    if (!config.version || typeof config.version !== 'string') {
      console.error('组件配置缺少必要的version字段');
      return false;
    }

    // 验证options字段
    if (config.options && typeof config.options !== 'object') {
      console.error('组件配置的options字段必须是对象');
      return false;
    }

    // 验证metadata字段
    if (config.metadata) {
      if (typeof config.metadata !== 'object') {
        console.error('组件配置的metadata字段必须是对象');
        return false;
      }

      if (config.metadata.properties && !Array.isArray(config.metadata.properties)) {
        console.error('组件配置的metadata.properties字段必须是数组');
        return false;
      }
    }

    return true;
  }

  /**
   * 批量加载组件配置
   * @param {Array} configs - 组件配置数组
   * @returns {Array} 加载并验证后的组件配置数组
   */
  static loadMultiple(configs) {
    if (!Array.isArray(configs)) {
      throw new Error('组件配置列表必须是数组');
    }

    return configs.map(config => {
      if (typeof config === 'string') {
        return this.loadFromJsonString(config);
      } else if (typeof config === 'object') {
        return this.loadFromObject(config);
      } else {
        throw new Error('组件配置必须是JSON字符串或对象');
      }
    });
  }
}

export default ComponentConfigLoader;