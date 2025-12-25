/**
 * 布局管理器
 * 统一管理和分发不同类型的布局
 */
import ListLayout from './ListLayout';
import GridLayout from './GridLayout';
import WaterfallLayout from './WaterfallLayout';
import AbsoluteLayout from './AbsoluteLayout';

class LayoutManager {
  constructor() {
    // 布局类型映射
    this.layoutTypes = {
      list: ListLayout,
      grid: GridLayout,
      waterfall: WaterfallLayout,
      absolute: AbsoluteLayout,
    };
  }

  /**
   * 注册新的布局类型
   * @param {string} type - 布局类型标识
   * @param {React.Component} layoutComponent - 布局组件类
   */
  registerLayout(type, layoutComponent) {
    if (!type || typeof type !== 'string') {
      throw new Error('布局类型必须是有效的字符串');
    }
    
    if (!layoutComponent || typeof layoutComponent !== 'function') {
      throw new Error('布局组件必须是有效的React组件');
    }
    
    this.layoutTypes[type] = layoutComponent;
    console.log(`布局类型 ${type} 已成功注册`);
  }

  /**
   * 获取布局组件
   * @param {string} type - 布局类型标识
   * @returns {React.Component|null} 布局组件类或null
   */
  getLayoutComponent(type) {
    const LayoutComponent = this.layoutTypes[type];
    
    if (!LayoutComponent) {
      console.warn(`未找到布局类型 ${type}，支持的布局类型: ${Object.keys(this.layoutTypes).join(', ')}`);
      return null;
    }
    
    return LayoutComponent;
  }

  /**
   * 检查布局类型是否支持
   * @param {string} type - 布局类型标识
   * @returns {boolean} 是否支持
   */
  supportsLayout(type) {
    return !!this.layoutTypes[type];
  }

  /**
   * 获取所有支持的布局类型
   * @returns {Array} 布局类型数组
   */
  getSupportedLayouts() {
    return Object.keys(this.layoutTypes);
  }

  /**
   * 创建布局实例
   * @param {string} type - 布局类型
   * @param {Object} props - 布局属性
   * @param {Object} context - 上下文信息
   * @returns {React.ReactElement|null} 布局组件实例或null
   */
  createLayout(type, props, context = {}) {
    const LayoutComponent = this.getLayoutComponent(type);
    
    if (!LayoutComponent) {
      return null;
    }
    
    // 生成唯一key
    const layoutKey = `layout_${type}_${Date.now()}`;
    
    return <LayoutComponent key={layoutKey} {...props} context={context} />;
  }

  /**
   * 获取布局默认配置
   * @param {string} type - 布局类型
   * @returns {Object} 默认配置
   */
  getLayoutDefaultProps(type) {
    const defaultPropsMap = {
      list: {
        direction: 'column',
        gap: 0,
        scrollable: true,
      },
      grid: {
        columns: 2,
        gap: 0,
        scrollable: true,
      },
      waterfall: {
        columns: 2,
        gap: 0,
        estimatedHeight: 200,
        scrollable: true,
      },
      absolute: {
        scrollable: false,
        showScrollIndicator: false,
      },
    };
    
    return defaultPropsMap[type] || {};
  }

  /**
   * 验证布局配置
   * @param {string} type - 布局类型
   * @param {Object} layoutProps - 布局属性
   * @returns {Object} 验证后的配置
   */
  validateLayoutProps(type, layoutProps) {
    const defaultProps = this.getLayoutDefaultProps(type);
    const validatedProps = { ...defaultProps, ...layoutProps };
    
    // 通用验证
    if (validatedProps.gap !== undefined) {
      validatedProps.gap = Math.max(0, Number(validatedProps.gap) || 0);
    }
    
    // 特定布局验证
    switch (type) {
      case 'grid':
      case 'waterfall':
        validatedProps.columns = Math.max(1, Math.min(6, Number(validatedProps.columns) || 2));
        break;
      
      case 'list':
        const validDirections = ['column', 'horizontal'];
        if (!validDirections.includes(validatedProps.direction)) {
          validatedProps.direction = 'column';
        }
        break;
      
      case 'waterfall':
        validatedProps.estimatedHeight = Math.max(100, Number(validatedProps.estimatedHeight) || 200);
        break;
    }
    
    return validatedProps;
  }

  /**
   * 注销布局类型
   * @param {string} type - 布局类型标识
   * @returns {boolean} 是否成功注销
   */
  unregisterLayout(type) {
    // 保留基础布局类型
    const baseLayouts = ['list', 'grid', 'waterfall', 'absolute'];
    if (baseLayouts.includes(type)) {
      console.warn(`不能注销基础布局类型: ${type}`);
      return false;
    }
    
    const result = delete this.layoutTypes[type];
    if (result) {
      console.log(`布局类型 ${type} 已成功注销`);
    }
    return result;
  }
}

// 导出单例实例
const layoutManager = new LayoutManager();
export default layoutManager;
export { LayoutManager };