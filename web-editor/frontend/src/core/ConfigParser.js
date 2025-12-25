// 配置解析器，用于解析组件配置
// 导入metadataManager
import metadataManager from '@shared-components/MetadataManager';

class ConfigParser {
  // 解析单个组件配置
  static parseComponentConfig(config, context = {}) {
    if (!config) {
      throw new Error('Component config is required');
    }

    // 解析基础配置
    const parsedConfig = {
      id: config.id || `${config.type}_${Date.now()}`,
      type: config.type,
      props: { ...(config.props || {}) },
      style: { ...(config.style || {}) },
      children: config.children || [],
      ...config
    };

    // 合并组件默认值
    parsedConfig.props = this._mergeDefaultProps(parsedConfig.type, parsedConfig.props);
    parsedConfig.style = this._mergeDefaultStyles(parsedConfig.type, parsedConfig.style);

    // 处理表达式和动态值
    parsedConfig.props = this._parseExpressions(parsedConfig.props, context);
    parsedConfig.style = this._parseExpressions(parsedConfig.style, context);

    // 处理子组件
    if (parsedConfig.children && Array.isArray(parsedConfig.children)) {
      parsedConfig.children = parsedConfig.children.map(child =>
        this.parseComponentConfig(child, context)
      );
    }
    console.log('parsedConfig', parsedConfig);
    return parsedConfig;
  }

  // 合并组件默认属性
  static _mergeDefaultProps(componentType, props) {
    // 获取组件属性定义
    const propertyDefinitions = metadataManager.getComponentProperties(componentType);
    console.log('propertyDefinitions', propertyDefinitions);
    // 构建默认属性
    const defaultProps = {};
    propertyDefinitions.forEach(propDef => {
      // 只设置未定义的属性
      if (props[propDef.name] === undefined) {
        defaultProps[propDef.name] = propDef.defaultValue;
      }
    });


    return { ...props, ...defaultProps };
  }

  // 合并组件默认样式
  static _mergeDefaultStyles(componentType, style) {
    // 获取组件默认样式
    const defaultStyles = metadataManager.getComponentDefaultStyles(componentType);
    return { ...defaultStyles, ...style };
  }

  // 解析表达式
  static _parseExpressions(obj, context) {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    const result = { ...obj };

    Object.keys(result).forEach(key => {
      const value = result[key];
      if (typeof value === 'string' && value.startsWith('{{') && value.endsWith('}}')) {
        // 简单的表达式解析，从上下文中获取值
        const expression = value.slice(2, -2).trim();
        result[key] = this._evaluateExpression(expression, context);
      } else if (typeof value === 'object') {
        result[key] = this._parseExpressions(value, context);
      }
    });

    return result;
  }

  // 评估表达式
  static _evaluateExpression(expression, context) {
    try {
      // 简单的上下文变量替换
      const variables = Object.keys(context);
      if (variables.includes(expression)) {
        return context[expression];
      }

      // 支持简单的属性访问，如 user.name
      const parts = expression.split('.');
      let value = context;
      for (const part of parts) {
        if (value && typeof value === 'object' && part in value) {
          value = value[part];
        } else {
          return expression; // 返回原始表达式如果无法解析
        }
      }
      return value;
    } catch (error) {
      console.error(`Failed to evaluate expression: ${expression}`, error);
      return expression;
    }
  }

  // 解析页面配置
  static parsePageConfig(pageConfig, context = {}) {
    if (!pageConfig) {
      return {
        components: [],
        layout: {
          type: 'list',
          props: { padding: 16 }
        }
      };
    }

    return {
      ...pageConfig,
      components: (pageConfig.components || []).map(component =>
        this.parseComponentConfig(component, context)
      )
    };
  }
}

export default ConfigParser;
