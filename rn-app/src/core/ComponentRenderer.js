/**
 * 组件渲染器
 * 负责组件的实际渲染，处理组件生命周期
 */
import React from 'react';
import { View, Text } from 'react-native';
import ComponentRegistry from './ComponentRegistry';
import ConfigParser from './ConfigParser';
import CacheManager from './CacheManager';
import layoutManager from './layout/LayoutManager';
import expressionEngine from './ExpressionEngine';

class ComponentRenderer {
  /**
   * 渲染单个组件
   * @param {Object} config - 组件配置
   * @param {Object} context - 上下文对象
   * @returns {React.ReactElement|null} 渲染后的组件
   */
  renderComponent(config, context = {}) {
    try {
      // 解析配置，传递上下文
      const parsedConfig = ConfigParser.parseComponentConfig(config, context);
      
      // 检查缓存
      const cachedComponent = CacheManager.getComponent(
        parsedConfig.type,
        { ...parsedConfig.props, ...parsedConfig.style }
      );
      
      if (cachedComponent) {
        return cachedComponent;
      }
      
      // 获取组件配置
      const componentConfig = ComponentRegistry.get(parsedConfig.type);
      if (!componentConfig) {
        console.error(`无法找到组件: ${parsedConfig.type}`);
        return this.renderFallbackComponent(parsedConfig);
      }
      
      const { component: Component } = componentConfig;
      
      // 准备组件属性
      let componentProps = {
        ...parsedConfig.props,
        style: parsedConfig.style,
        context,
        // 添加ID和类型信息
        __componentId: parsedConfig.id,
        __componentType: parsedConfig.type,
      };
      
      // 使用表达式引擎解析组件属性
      const evaluatedProps = {};
      for (const [key, value] of Object.entries(componentProps)) {
        if (typeof value === 'string' && value.startsWith('{{') && value.endsWith('}}')) {
          evaluatedProps[key] = expressionEngine.evaluate(value, context);
        } else {
          evaluatedProps[key] = value;
        }
      }
      
      // 为表单组件添加特定的事件处理
      if (parsedConfig.type === 'input' && context.formContext) {
        const { onInputChange } = context.formContext;
        if (onInputChange) {
          evaluatedProps.onChangeText = (value) => {
            // 调用原始的onChangeText
            if (parsedConfig.props && parsedConfig.props.onChangeText) {
              parsedConfig.props.onChangeText(value);
            }
            // 调用上下文的onInputChange，传入组件ID作为字段名
            onInputChange(parsedConfig.id || `input_${Date.now()}`, value);
          };
        }
      }

      if (parsedConfig.type === 'switch' && context.formContext) {
        const { onSwitchChange } = context.formContext;
        if (onSwitchChange) {
          evaluatedProps.onValueChange = (value) => {
            // 调用原始的onValueChange
            if (parsedConfig.props && parsedConfig.props.onValueChange) {
              parsedConfig.props.onValueChange(value);
            }
            // 调用上下文的onSwitchChange，传入组件ID作为字段名
            onSwitchChange(parsedConfig.id || `switch_${Date.now()}`, value);
          };
        }
      }

      if (parsedConfig.type === 'button' && context.formContext) {
        const { onSubmit, onCancel } = context.formContext;
        // 检查按钮文本，决定是提交还是取消
        if (parsedConfig.props && parsedConfig.props.text === '提交' && onSubmit) {
          evaluatedProps.onPress = () => {
            // 调用原始的onPress
            if (parsedConfig.props.onPress) {
              parsedConfig.props.onPress();
            }
            // 调用提交函数
            onSubmit();
          };
        } else if (parsedConfig.props && parsedConfig.props.text === '取消' && onCancel) {
          evaluatedProps.onPress = () => {
            // 调用原始的onPress
            if (parsedConfig.props.onPress) {
              parsedConfig.props.onPress();
            }
            // 调用取消函数
            onCancel();
          };
        }
      }
      
      // 渲染子组件
      if (parsedConfig.children && parsedConfig.children.length > 0) {
        evaluatedProps.children = this.renderComponents(parsedConfig.children, context);
      }
      
      // 创建组件实例
      const componentInstance = <Component key={parsedConfig.id} {...evaluatedProps} />;
      
      // 缓存组件实例
      CacheManager.cacheComponent(
        parsedConfig.type,
        { ...evaluatedProps, ...parsedConfig.style },
        componentInstance
      );
      
      return componentInstance;
    } catch (error) {
      console.error(`渲染组件失败: ${error.message}`, error);
      return this.renderErrorComponent(config, error);
    }
  }

  /**
   * 批量渲染组件
   * @param {Array} componentsConfig - 组件配置数组
   * @param {Object} context - 上下文对象
   * @returns {Array} 渲染后的组件数组
   */
  renderComponents(componentsConfig, context = {}) {
    if (!Array.isArray(componentsConfig)) {
      return [];
    }
    
    return componentsConfig.map((config, index) => {
      // 如果是字符串，包装成text组件
      if (typeof config === 'string') {
        return this.renderComponent({
          id: `text_component_${index}`,
          type: 'text',
          props: { text: config }
        }, context);
      }
      
      // 确保配置有ID
      const configWithId = config.id ? config : { ...config, id: `component_${index}` };
      return this.renderComponent(configWithId, context);
    });
  }

  /**
   * 渲染布局
   * @param {Object} layoutConfig - 布局配置
   * @param {Object} context - 上下文对象
   * @returns {React.ReactElement|null} 渲染后的布局
   */
  renderLayout(layoutConfig, context = {}) {
    try {
      // 添加详细的日志输出以调试布局配置
      console.log('开始渲染布局，layoutConfig类型:', typeof layoutConfig, 'layoutConfig.keys:', Object.keys(layoutConfig || {}));
      
      // 检查布局配置是否存在
      if (!layoutConfig || typeof layoutConfig !== 'object') {
        console.error('布局配置无效:', layoutConfig);
        return this.renderErrorLayout(layoutConfig, new Error('布局配置无效'));
      }
      
      // 检查layout对象
      console.log('布局配置中的layout对象类型:', typeof layoutConfig.layout, 'layout.keys:', Object.keys(layoutConfig.layout || {}));
      
      // 检查items数组
      console.log('布局配置中的items数组长度:', Array.isArray(layoutConfig.items) ? layoutConfig.items.length : '非数组');
      
      // 解析布局配置
      const parsedConfig = ConfigParser.parseLayoutConfig(layoutConfig);
      console.log('解析后的布局配置类型:', typeof parsedConfig, 'parsedConfig.keys:', Object.keys(parsedConfig || {}));
      
      const { layout, items } = parsedConfig;
      
      // 检查缓存
      const layoutId = layout.id || `layout_${layout.type}_${Date.now()}`;
      const cachedLayout = CacheManager.getLayout(layoutId, parsedConfig);
      
      if (cachedLayout) {
        return cachedLayout;
      }
      
      // 验证布局类型
      console.log('布局类型:', layout.type);
      if (!layoutManager.supportsLayout(layout.type)) {
        console.error(`不支持的布局类型: ${layout.type}`);
        return this.renderFallbackLayout(layoutConfig);
      }
      
      // 准备布局属性
      const layoutProps = {
        layoutProps: layout.props,
        items,
        context,
        // 自定义渲染项函数
        renderItem: ({ item, index, style }) => {
          return this.renderComponent(
            { ...item, style: { ...item.style, ...style } },
            context
          );
        },
      };
      
      // 创建布局实例
      const layoutInstance = layoutManager.createLayout(layout.type, layoutProps);
      
      if (!layoutInstance) {
        return this.renderFallbackLayout(layoutConfig);
      }
      
      // 缓存布局实例
      CacheManager.cacheLayout(layoutId, parsedConfig, layoutInstance);
      
      return layoutInstance;
    } catch (error) {
      console.error(`渲染布局失败: ${error.message}`, error);
      return this.renderErrorLayout(layoutConfig, error);
    }
  }

  /**
   * 渲染回退组件（当组件未找到或渲染失败时）
   * @param {Object} config - 原始组件配置
   * @returns {React.ReactElement} 回退组件
   */
  renderFallbackComponent(config) {
    return (
      <View style={{ 
        padding: 10, 
        backgroundColor: '#f0f0f0',
        borderWidth: 1,
        borderColor: '#ccc',
        borderStyle: 'dashed'
      }}>
        <Text style={{ color: '#999', fontSize: 12 }}>
          组件 {config.type || 'unknown'} 未找到
        </Text>
      </View>
    );
  }

  /**
   * 渲染错误组件
   * @param {Object} config - 原始组件配置
   * @param {Error} error - 错误对象
   * @returns {React.ReactElement} 错误组件
   */
  renderErrorComponent(config, error) {
    return (
      <View style={{ 
        padding: 10, 
        backgroundColor: '#ffebee',
        borderWidth: 1,
        borderColor: '#f44336'
      }}>
        <Text style={{ color: '#d32f2f', fontSize: 12 }}>
          组件渲染错误: {error.message}
        </Text>
      </View>
    );
  }

  /**
   * 渲染回退布局
   * @param {Object} layoutConfig - 原始布局配置
   * @returns {React.ReactElement} 回退布局
   */
  renderFallbackLayout(layoutConfig) {
    const { items = [] } = layoutConfig;
    
    return (
      <View style={{ padding: 10, backgroundColor: '#f5f5f5' }}>
        <Text style={{ color: '#999', fontSize: 14, marginBottom: 10 }}>
          布局渲染失败，使用默认布局
        </Text>
        <View>
          {this.renderComponents(items)}
        </View>
      </View>
    );
  }

  /**
   * 渲染错误布局
   * @param {Object} layoutConfig - 原始布局配置
   * @param {Error} error - 错误对象
   * @returns {React.ReactElement} 错误布局
   */
  renderErrorLayout(layoutConfig, error) {
    return (
      <View style={{ 
        padding: 15, 
        backgroundColor: '#ffebee',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Text style={{ color: '#d32f2f', fontSize: 14, textAlign: 'center' }}>
          布局渲染错误
        </Text>
        <Text style={{ color: '#666', fontSize: 12, marginTop: 5, textAlign: 'center' }}>
          {error.message}
        </Text>
      </View>
    );
  }

  /**
   * 通用渲染方法
   * @param {Object} config - 组件或布局配置
   * @param {Object} context - 上下文对象
   * @returns {React.ReactElement|null} 渲染后的组件或布局
   */
  render(config, context = {}) {
    if (config && config.layout && config.items) {
      return this.renderLayout(config, context);
    } else {
      return this.renderComponent(config, context);
    }
  }
  
  /**
   * 从JSON配置字符串渲染
   * @param {string} jsonString - JSON配置字符串
   * @param {boolean} isLayout - 是否为布局配置
   * @param {Object} context - 上下文对象
   * @returns {React.ReactElement|null} 渲染后的组件或布局
   */
  renderFromJSON(jsonString, isLayout = false, context = {}) {
    try {
      const config = JSON.parse(jsonString);
      return isLayout 
        ? this.renderLayout(config, context)
        : this.renderComponent(config, context);
    } catch (error) {
      console.error('JSON解析失败:', error);
      return this.renderErrorComponent({ type: 'json' }, error);
    }
  }

  /**
   * 清除渲染缓存
   * @param {string|null} componentType - 可选的组件类型，为null时清除所有缓存
   */
  clearCache(componentType = null) {
    if (componentType) {
      CacheManager.clearComponentCache(componentType);
    } else {
      CacheManager.clearAllCache();
    }
  }

  /**
   * 获取渲染统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    return CacheManager.getStats();
  }
}

// 导出单例实例
const componentRenderer = new ComponentRenderer();
export default componentRenderer;
export { ComponentRenderer };