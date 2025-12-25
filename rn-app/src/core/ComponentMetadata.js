/**
 * 组件元数据管理
 * 管理组件的可配置属性、默认值、类型、版本等信息
 */
class ComponentMetadata {
  constructor() {
    this.metadata = new Map();
  }

  /**
   * 注册组件元数据
   * @param {string} type - 组件类型标识
   * @param {Object} metadata - 组件元数据配置
   * @param {string} version - 版本号 (默认: "1.0.0")
   */
  registerMetadata(type, metadataConfig, version = "1.0.0") {
    if (!type || !metadataConfig) {
      throw new Error('组件类型和元数据配置必须提供');
    }

    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();

    // 验证元数据结构
    this.validateMetadata(metadataConfig);

    // 获取已存在的元数据版本记录
    const existingMetadata = this.metadata.get(lowerCaseType) || [];

    // 添加新版本元数据
    existingMetadata.push({
      version,
      ...metadataConfig,
      createdAt: Date.now(),
      properties: metadataConfig.properties || {},
      styles: metadataConfig.styles || {},
      deprecated: metadataConfig.deprecated || [],
      removed: metadataConfig.removed || []
    });

    // 按版本号降序排序
    existingMetadata.sort((a, b) => {
      // 简单的版本号比较（x.y.z格式）
      const parseVersion = v => v.split('.').map(Number);
      const v1 = parseVersion(a.version);
      const v2 = parseVersion(b.version);
      
      for (let i = 0; i < 3; i++) {
        if (v1[i] !== v2[i]) {
          return v2[i] - v1[i];
        }
      }
      return 0;
    });

    this.metadata.set(lowerCaseType, existingMetadata);
    console.log(`组件 ${lowerCaseType} 的元数据版本 ${version} 已成功注册`);
  }

  /**
   * 验证元数据结构
   * @param {Object} metadataConfig - 元数据配置
   */
  validateMetadata(metadataConfig) {
    if (metadataConfig.properties && typeof metadataConfig.properties !== 'object') {
      throw new Error('properties 必须是对象');
    }

    if (metadataConfig.styles && typeof metadataConfig.styles !== 'object') {
      throw new Error('styles 必须是对象');
    }

    if (metadataConfig.deprecated && !Array.isArray(metadataConfig.deprecated)) {
      throw new Error('deprecated 必须是数组');
    }

    if (metadataConfig.removed && !Array.isArray(metadataConfig.removed)) {
      throw new Error('removed 必须是数组');
    }
  }

  /**
   * 获取组件元数据
   * @param {string} type - 组件类型标识
   * @param {string} version - 版本号 (可选，默认获取最新版本)
   * @returns {Object|null} 组件元数据
   */
  getMetadata(type, version = null) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    const metadataVersions = this.metadata.get(lowerCaseType);
    if (!metadataVersions || metadataVersions.length === 0) {
      return null;
    }

    if (version) {
      // 查找指定版本
      return metadataVersions.find(m => m.version === version) || null;
    }

    // 返回最新版本
    return metadataVersions[0];
  }

  /**
   * 获取组件所有版本的元数据
   * @param {string} type - 组件类型标识
   * @returns {Array|null} 所有版本的元数据
   */
  getAllMetadataVersions(type) {
    // 将类型转换为小写，实现忽略大小写
    const lowerCaseType = type.toLowerCase();
    return this.metadata.get(lowerCaseType) || null;
  }

  /**
   * 获取所有组件的元数据（最新版本）
   * @returns {Object} 所有组件的最新版本元数据
   */
  getAllMetadata() {
    const result = {};
    this.metadata.forEach((versions, type) => {
      if (versions.length > 0) {
        result[type] = versions[0];
      }
    });
    return result;
  }

  /**
   * 生成组件属性的默认配置
   * @param {string} type - 组件类型标识
   * @param {string} version - 版本号 (可选)
   * @returns {Object} 默认属性配置
   */
  generateDefaultConfig(type, version = null) {
    const metadata = this.getMetadata(type, version);
    if (!metadata) {
      return {};
    }

    const defaultConfig = {
      props: {},
      style: {}
    };

    // 生成默认属性
    if (metadata.properties) {
      Object.entries(metadata.properties).forEach(([name, propConfig]) => {
        if (!propConfig.deprecated) {
          defaultConfig.props[name] = propConfig.default;
        }
      });
    }

    // 生成默认样式
    if (metadata.styles) {
      Object.entries(metadata.styles).forEach(([name, styleConfig]) => {
        if (!styleConfig.deprecated) {
          defaultConfig.style[name] = styleConfig.default;
        }
      });
    }

    return defaultConfig;
  }

  /**
   * 检查属性是否为可配置属性
   * @param {string} type - 组件类型标识
   * @param {string} propName - 属性名称
   * @param {string} version - 版本号 (可选)
   * @returns {boolean} 属性是否可配置
   */
  isPropertyConfigurable(type, propName, version = null) {
    const metadata = this.getMetadata(type, version);
    if (!metadata || !metadata.properties) {
      return false;
    }

    return !!metadata.properties[propName] && !metadata.properties[propName].deprecated;
  }

  /**
   * 检查样式是否为可配置样式
   * @param {string} type - 组件类型标识
   * @param {string} styleName - 样式名称
   * @param {string} version - 版本号 (可选)
   * @returns {boolean} 样式是否可配置
   */
  isStyleConfigurable(type, styleName, version = null) {
    const metadata = this.getMetadata(type, version);
    if (!metadata || !metadata.styles) {
      return false;
    }

    return !!metadata.styles[styleName] && !metadata.styles[styleName].deprecated;
  }

  /**
   * 获取属性变更历史
   * @param {string} type - 组件类型标识
   * @returns {Object} 属性变更历史
   */
  getPropertyHistory(type) {
    const versions = this.metadata.get(type);
    if (!versions || versions.length <= 1) {
      return { added: [], removed: [], deprecated: [] };
    }

    // 按版本升序排序
    const sortedVersions = [...versions].sort((a, b) => {
      const parseVersion = v => v.split('.').map(Number);
      const v1 = parseVersion(a.version);
      const v2 = parseVersion(b.version);
      
      for (let i = 0; i < 3; i++) {
        if (v1[i] !== v2[i]) {
          return v1[i] - v2[i];
        }
      }
      return 0;
    });

    const history = {
      added: [],
      removed: [],
      deprecated: []
    };

    // 比较版本间的差异
    for (let i = 1; i < sortedVersions.length; i++) {
      const prevVersion = sortedVersions[i - 1];
      const currVersion = sortedVersions[i];

      // 检查新增属性
      if (currVersion.properties) {
        Object.entries(currVersion.properties).forEach(([propName, propConfig]) => {
          if (!prevVersion.properties?.[propName]) {
            history.added.push({
              property: propName,
              version: currVersion.version,
              type: 'property',
              description: propConfig.description || ''
            });
          }
        });
      }

      // 检查新增样式
      if (currVersion.styles) {
        Object.entries(currVersion.styles).forEach(([styleName, styleConfig]) => {
          if (!prevVersion.styles?.[styleName]) {
            history.added.push({
              property: styleName,
              version: currVersion.version,
              type: 'style',
              description: styleConfig.description || ''
            });
          }
        });
      }

      // 检查移除的属性
      if (prevVersion.properties) {
        Object.keys(prevVersion.properties).forEach(propName => {
          if (!currVersion.properties?.[propName]) {
            history.removed.push({
              property: propName,
              version: currVersion.version,
              type: 'property'
            });
          }
        });
      }

      // 检查移除的样式
      if (prevVersion.styles) {
        Object.keys(prevVersion.styles).forEach(styleName => {
          if (!currVersion.styles?.[styleName]) {
            history.removed.push({
              property: styleName,
              version: currVersion.version,
              type: 'style'
            });
          }
        });
      }

      // 检查废弃的属性
      if (currVersion.properties) {
        Object.entries(currVersion.properties).forEach(([propName, propConfig]) => {
          if (propConfig.deprecated && !prevVersion.properties?.[propName]?.deprecated) {
            history.deprecated.push({
              property: propName,
              version: currVersion.version,
              type: 'property',
              message: propConfig.deprecated
            });
          }
        });
      }

      // 检查废弃的样式
      if (currVersion.styles) {
        Object.entries(currVersion.styles).forEach(([styleName, styleConfig]) => {
          if (styleConfig.deprecated && !prevVersion.styles?.[styleName]?.deprecated) {
            history.deprecated.push({
              property: styleName,
              version: currVersion.version,
              type: 'style',
              message: styleConfig.deprecated
            });
          }
        });
      }
    }

    return history;
  }

  /**
   * 验证元数据
   * @param {Object} metadataConfig - 元数据配置
   * @returns {boolean} 是否有效
   */
  validateMetadata(metadataConfig) {
    // 基本结构验证
    if (!metadataConfig || typeof metadataConfig !== 'object') {
      throw new Error('元数据配置必须是对象');
    }

    // 验证属性配置
    if (metadataConfig.properties) {
      if (typeof metadataConfig.properties !== 'object') {
        throw new Error('properties 必须是对象');
      }

      Object.entries(metadataConfig.properties).forEach(([name, propConfig]) => {
        console.log("检查属性", name, propConfig);
        if (!propConfig.type) {
          throw new Error(`属性 ${name} 必须指定 type`);
        }

        // 验证属性类型
        const validTypes = ['string', 'number', 'boolean', 'object', 'array', 'function'];
        
        // 支持组合类型，如 "string|object"
        const propTypes = Array.isArray(propConfig.type) 
          ? propConfig.type 
          : propConfig.type.split('|').map(type => type.trim());
        
        for (const type of propTypes) {
          if (!validTypes.includes(type)) {
            throw new Error(`属性 ${name} 的 type 必须是 ${validTypes.join(', ')} 之一，或这些类型的组合（使用 | 分隔）`);
          }
        }
      });
    }

    // 验证样式配置
    if (metadataConfig.styles) {
      if (typeof metadataConfig.styles !== 'object') {
        throw new Error('styles 必须是对象');
      }

      Object.entries(metadataConfig.styles).forEach(([name, styleConfig]) => {
        if (!styleConfig.type) {
          throw new Error(`样式 ${name} 必须指定 type`);
        }
      });
    }

    return true;
  }
}

// 导出单例实例
const componentMetadata = new ComponentMetadata();
export default componentMetadata;
export { ComponentMetadata };