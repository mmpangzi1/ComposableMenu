/**
 * 组件配置生成器
 * 基于组件元数据生成组件的默认配置和可视化配置信息
 */
import ComponentRegistry from './ComponentRegistry';
import componentMetadata from './ComponentMetadata';

class ComponentConfigGenerator {
  constructor() {
    this.configTemplates = new Map();
  }

  /**
   * 生成组件的默认配置
   * @param {string} type - 组件类型标识
   * @param {string} version - 版本号 (可选)
   * @returns {Object} 组件的默认配置
   */
  generateDefaultConfig(type, version = null) {
    // 先从元数据获取默认配置
    const metadataDefaultConfig = componentMetadata.generateDefaultConfig(type, version);
    if (Object.keys(metadataDefaultConfig.props).length > 0 || Object.keys(metadataDefaultConfig.style).length > 0) {
      return {
        id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type,
        version: componentMetadata.getMetadata(type, version)?.version || '1.0.0',
        props: metadataDefaultConfig.props,
        style: metadataDefaultConfig.style,
        children: []
      };
    }

    // 如果没有元数据，生成基本配置
    return {
      id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      version: '1.0.0',
      props: {},
      style: {},
      children: []
    };
  }

  /**
   * 生成组件的配置模板（用于可视化配置）
   * @param {string} type - 组件类型标识
   * @param {string} version - 版本号 (可选)
   * @returns {Object|null} 组件配置模板
   */
  generateConfigTemplate(type, version = null) {
    const metadata = componentMetadata.getMetadata(type, version);
    if (!metadata) {
      console.warn(`未找到组件 ${type} 的元数据`);
      return null;
    }

    const template = {
      type,
      version: metadata.version,
      displayName: metadata.displayName || type,
      description: metadata.description || '',
      properties: [],
      styles: []
    };

    // 处理可配置属性
    if (metadata.properties) {
      template.properties = Object.entries(metadata.properties).map(([name, config]) => ({
        name,
        type: config.type,
        label: config.label || name,
        description: config.description || '',
        default: config.default,
        required: config.required || false,
        deprecated: config.deprecated || false,
        deprecatedMessage: typeof config.deprecated === 'string' ? config.deprecated : '',
        options: config.options || [], // 用于下拉选择等
        validation: config.validation || null,
        group: config.group || '基本属性'
      })).filter(prop => !prop.deprecated);
    }

    // 处理可配置样式
    if (metadata.styles) {
      template.styles = Object.entries(metadata.styles).map(([name, config]) => ({
        name,
        type: config.type,
        label: config.label || name,
        description: config.description || '',
        default: config.default,
        deprecated: config.deprecated || false,
        deprecatedMessage: typeof config.deprecated === 'string' ? config.deprecated : '',
        options: config.options || [],
        validation: config.validation || null,
        group: config.group || '基本样式'
      })).filter(style => !style.deprecated);
    }

    // 处理子组件配置
    if (metadata.children) {
      template.children = {
        allowedTypes: metadata.children.allowedTypes || [],
        maxCount: metadata.children.maxCount || null,
        minCount: metadata.children.minCount || 0,
        description: metadata.children.description || ''
      };
    }

    return template;
  }

  /**
   * 生成所有组件的配置模板
   * @returns {Object} 所有组件的配置模板映射
   */
  generateAllConfigTemplates() {
    const templates = {};
    const componentTypes = ComponentRegistry.getAllTypes();

    componentTypes.forEach(type => {
      const template = this.generateConfigTemplate(type);
      if (template) {
        templates[type] = template;
      }
    });

    return templates;
  }

  /**
   * 验证组件配置是否符合元数据规范
   * @param {Object} config - 组件配置
   * @returns {Object} 验证结果 { valid: boolean, errors: Array, warnings: Array }
   */
  validateConfig(config) {
    const result = {
      valid: true,
      errors: [],
      warnings: []
    };

    if (!config || !config.type) {
      result.valid = false;
      result.errors.push('配置必须包含组件类型(type)');
      return result;
    }

    const metadata = componentMetadata.getMetadata(config.type, config.version);
    if (!metadata) {
      result.warnings.push(`未找到组件 ${config.type} 的元数据，无法验证配置`);
      return result;
    }

    // 验证属性
    if (metadata.properties) {
      Object.entries(metadata.properties).forEach(([name, propConfig]) => {
        // 检查必填属性
        if (propConfig.required && (config.props?.[name] === undefined || config.props[name] === null)) {
          result.valid = false;
          result.errors.push(`组件 ${config.type} 的属性 ${name} 是必填项`);
        }

        // 检查属性类型
        if (config.props?.[name] !== undefined && config.props[name] !== null) {
          const expectedType = propConfig.type;
          const actualType = Array.isArray(config.props[name]) ? 'array' : typeof config.props[name];
          if (expectedType !== actualType) {
            result.warnings.push(`组件 ${config.type} 的属性 ${name} 类型应为 ${expectedType}，实际为 ${actualType}`);
          }
        }
      });
    }

    // 检查废弃属性
    if (config.props) {
      Object.keys(config.props).forEach(name => {
        if (metadata.properties?.[name]?.deprecated) {
          result.warnings.push(`组件 ${config.type} 的属性 ${name} 已废弃: ${metadata.properties[name].deprecated}`);
        }
      });
    }

    // 验证样式
    if (metadata.styles) {
      Object.entries(metadata.styles).forEach(([name, styleConfig]) => {
        // 检查样式类型
        if (config.style?.[name] !== undefined && config.style[name] !== null) {
          const expectedType = styleConfig.type;
          const actualType = typeof config.style[name];
          if (expectedType !== actualType) {
            result.warnings.push(`组件 ${config.type} 的样式 ${name} 类型应为 ${expectedType}，实际为 ${actualType}`);
          }
        }
      });
    }

    // 检查废弃样式
    if (config.style) {
      Object.keys(config.style).forEach(name => {
        if (metadata.styles?.[name]?.deprecated) {
          result.warnings.push(`组件 ${config.type} 的样式 ${name} 已废弃: ${metadata.styles[name].deprecated}`);
        }
      });
    }

    // 验证子组件
    if (metadata.children && config.children) {
      const { allowedTypes, maxCount, minCount } = metadata.children;

      // 检查子组件数量
      if (minCount !== undefined && config.children.length < minCount) {
        result.valid = false;
        result.errors.push(`组件 ${config.type} 至少需要 ${minCount} 个子组件`);
      }

      if (maxCount !== undefined && config.children.length > maxCount) {
        result.valid = false;
        result.errors.push(`组件 ${config.type} 最多只能有 ${maxCount} 个子组件`);
      }

      // 检查子组件类型
      if (allowedTypes && allowedTypes.length > 0) {
        config.children.forEach((child, index) => {
          if (!allowedTypes.includes(child.type)) {
            result.errors.push(`组件 ${config.type} 的第 ${index + 1} 个子组件类型 ${child.type} 不被允许，只允许 ${allowedTypes.join(', ')}`);
            result.valid = false;
          }
        });
      }
    }

    return result;
  }

  /**
   * 升级组件配置到指定版本
   * @param {Object} config - 组件配置
   * @param {string} targetVersion - 目标版本号
   * @returns {Object} 升级后的配置
   */
  upgradeConfig(config, targetVersion) {
    const currentVersion = config.version || '1.0.0';
    if (currentVersion === targetVersion) {
      return config;
    }

    const metadata = componentMetadata.getMetadata(config.type, targetVersion);
    if (!metadata) {
      console.warn(`未找到组件 ${config.type} 版本 ${targetVersion} 的元数据，无法升级配置`);
      return config;
    }

    const upgradedConfig = { ...config, version: targetVersion };

    // 处理属性升级
    if (metadata.properties) {
      // 添加新版本的新属性
      Object.entries(metadata.properties).forEach(([name, propConfig]) => {
        if (!propConfig.deprecated && upgradedConfig.props?.[name] === undefined) {
          upgradedConfig.props[name] = propConfig.default;
        }
      });

      // 移除新版本中不存在的属性
      if (upgradedConfig.props) {
        Object.keys(upgradedConfig.props).forEach(name => {
          if (!metadata.properties[name]) {
            delete upgradedConfig.props[name];
          }
        });
      }
    }

    // 处理样式升级
    if (metadata.styles) {
      // 添加新版本的新样式
      Object.entries(metadata.styles).forEach(([name, styleConfig]) => {
        if (!styleConfig.deprecated && upgradedConfig.style?.[name] === undefined) {
          upgradedConfig.style[name] = styleConfig.default;
        }
      });

      // 移除新版本中不存在的样式
      if (upgradedConfig.style) {
        Object.keys(upgradedConfig.style).forEach(name => {
          if (!metadata.styles[name]) {
            delete upgradedConfig.style[name];
          }
        });
      }
    }

    return upgradedConfig;
  }

  /**
   * 生成组件配置的可视化描述
   * @param {Object} config - 组件配置
   * @returns {Object} 可视化描述信息
   */
  generateVisualDescription(config) {
    const metadata = componentMetadata.getMetadata(config.type, config.version);
    const component = ComponentRegistry.get(config.type, config.version);

    return {
      type: config.type,
      version: config.version || '1.0.0',
      displayName: metadata?.displayName || config.type,
      description: metadata?.description || '',
      registered: !!component,
      configurableProperties: metadata?.properties ? Object.keys(metadata.properties).filter(name => !metadata.properties[name].deprecated).length : 0,
      configurableStyles: metadata?.styles ? Object.keys(metadata.styles).filter(name => !metadata.styles[name].deprecated).length : 0,
      deprecatedProperties: metadata?.properties ? Object.keys(metadata.properties).filter(name => !!metadata.properties[name].deprecated).length : 0,
      deprecatedStyles: metadata?.styles ? Object.keys(metadata.styles).filter(name => !!metadata.styles[name].deprecated).length : 0,
      childrenCount: config.children?.length || 0
    };
  }

  /**
   * 获取组件的属性变更历史
   * @param {string} type - 组件类型标识
   * @returns {Object} 属性变更历史
   */
  getPropertyHistory(type) {
    return componentMetadata.getPropertyHistory(type);
  }
}

// 导出单例实例
const componentConfigGenerator = new ComponentConfigGenerator();
export default componentConfigGenerator;
export { ComponentConfigGenerator };