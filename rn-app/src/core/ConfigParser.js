/**
 * 配置解析器
 * 解析JSON配置文件，验证配置合法性，转换为组件实例
 */
import ComponentRegistry from './ComponentRegistry';
import expressionEngine from './ExpressionEngine';

class ConfigParser {
  /**
   * 验证单个组件配置
   * @param {Object} config - 组件配置对象
   * @param {Object} context - 可选的上下文对象
   * @returns {boolean} 配置是否合法
   */
  validateComponentConfig(config, context = {}) {
    if (!config || typeof config !== 'object') {
      console.error('组件配置必须是非空对象');
      return false;
    }

    if (!config.type || typeof config.type !== 'string') {
      console.error('组件配置必须包含type字段且为字符串');
      return false;
    }

    if (!ComponentRegistry.has(config.type)) {
      console.error(`组件类型 ${config.type} 未注册`);
      return false;
    }

    // 验证style字段（如果存在）
    if (config.style && typeof config.style !== 'object') {
      console.error('组件style必须是对象');
      return false;
    }

    // 验证props字段（如果存在）
    if (config.props && typeof config.props !== 'object') {
      console.error('组件props必须是对象');
      return false;
    }

    // 验证children字段（如果存在）
    if (config.children) {
      if (!Array.isArray(config.children)) {
        console.error('组件children必须是数组');
        return false;
      }
      // 递归验证子组件
      for (let i = 0; i < config.children.length; i++) {
        if (!this.validateComponentConfig(config.children[i], context)) {
          console.error(`子组件[${i}]配置不合法`);
          return false;
        }
      }
    }

    return true;
  }

  /**
   * 验证布局配置
   * @param {Object} layoutConfig - 布局配置对象
   * @param {Object} context - 可选的上下文对象
   * @returns {boolean} 配置是否合法
   */
  validateLayoutConfig(layoutConfig, context = {}) {
    if (!layoutConfig || typeof layoutConfig !== 'object') {
      console.error('布局配置必须是非空对象');
      return false;
    }

    if (!layoutConfig.layout || typeof layoutConfig.layout !== 'object') {
      console.error('布局配置必须包含layout字段');
      return false;
    }

    const { layout } = layoutConfig;
    if (!layout.type || typeof layout.type !== 'string') {
      console.error('布局配置必须包含type字段');
      return false;
    }

    // 支持的布局类型
    const supportedLayoutTypes = ['list', 'grid', 'waterfall', 'absolute'];
    if (!supportedLayoutTypes.includes(layout.type)) {
      console.error(`不支持的布局类型: ${layout.type}，支持的类型: ${supportedLayoutTypes.join(', ')}`);
      return false;
    }

    // 验证items字段
    if (!Array.isArray(layoutConfig.items)) {
      console.error('布局配置必须包含items字段且为数组');
      return false;
    }

    // 验证每个item
    for (let i = 0; i < layoutConfig.items.length; i++) {
      if (!this.validateComponentConfig(layoutConfig.items[i], context)) {
        console.error(`布局项[${i}]配置不合法`);
        return false;
      }
    }

    return true;
  }

  /**
   * 解析组件配置
   * @param {Object} config - 组件配置
   * @param {Object} context - 可选的上下文对象
   * @returns {Object} 处理后的配置对象
   */
  parseComponentConfig(config, context = {}) {
    if (!this.validateComponentConfig(config, context)) {
      throw new Error('组件配置验证失败');
    }

    // 解析配置
    const parsedConfig = {
      id: config.id || `component_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: config.type,
      style: expressionEngine.evaluateObject(config.style || {}, context),
      props: expressionEngine.evaluateObject(config.props || {}, context),
      children: config.children ? config.children.map(child => 
        this.parseComponentConfig(child, context)
      ) : [],
    };

    return parsedConfig;
  }

  /**
   * 解析布局配置
   * @param {Object} layoutConfig - 布局配置
   * @param {Object} context - 可选的上下文对象
   * @returns {Object} 处理后的布局配置
   */
  parseLayoutConfig(layoutConfig, context = {}) {
    if (!this.validateLayoutConfig(layoutConfig, context)) {
      throw new Error('布局配置验证失败');
    }

    // 使用表达式引擎解析布局配置
    const parsedConfig = expressionEngine.evaluateObject(layoutConfig, context);
    const { layout } = parsedConfig;

    // 处理布局默认值
    layout.props = layout.props || {};

    // 根据布局类型设置默认参数
    switch (layout.type) {
      case 'grid':
        layout.props.columns = layout.props.columns || 2;
        break;
      case 'list':
        layout.props.direction = layout.props.direction || 'column';
        break;
      case 'waterfall':
        layout.props.columns = layout.props.columns || 2;
        layout.props.estimatedHeight = layout.props.estimatedHeight || 200;
        break;
    }

    // 通用默认值
    layout.props.gap = layout.props.gap || 0;
    layout.props.scrollable = layout.props.scrollable !== false; // 默认可滚动

    // 解析每个组件配置
    parsedConfig.items = parsedConfig.items.map(item => this.parseComponentConfig(item, context));

    return parsedConfig;
  }

  /**
   * 深拷贝对象
   * @param {Object} obj - 要拷贝的对象
   * @returns {Object} 拷贝后的对象
   */
  deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }

    if (obj instanceof Array) {
      return obj.map(item => this.deepClone(item));
    }

    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = this.deepClone(obj[key]);
      }
    }
    return clonedObj;
  }

  /**
   * 从JSON字符串解析配置
   * @param {string} jsonString - JSON字符串
   * @param {boolean} isLayout - 是否为布局配置
   * @returns {Object} 解析后的配置对象
   */
  parseFromJSON(jsonString, isLayout = false) {
    try {
      const config = JSON.parse(jsonString);
      return isLayout ? this.parseLayoutConfig(config) : this.parseComponentConfig(config);
    } catch (error) {
      console.error('JSON解析失败:', error);
      throw new Error('配置解析失败: 无效的JSON格式');
    }
  }
}

// 导出单例实例
const configParser = new ConfigParser();
export default configParser;
export { ConfigParser };