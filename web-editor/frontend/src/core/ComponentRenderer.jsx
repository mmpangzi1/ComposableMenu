import React from 'react';
import { Platform } from 'react-native';
import ComponentRegistry from './ComponentRegistry';
import ConfigParser from './ConfigParser';

// 统一渲染引擎，支持Web和RN组件
class ComponentRenderer {
  // 渲染单个组件
  renderComponent(config, context = {}) {
    if (!config) {
      return null;
    }

    // 解析配置，传递上下文
    const parsedConfig = ConfigParser.parseComponentConfig(config, context);
    
    // 转换组件类型为小写，确保一致性
    const componentType = parsedConfig.type.toLowerCase();
    
    // 获取组件
    let Component = null;
    
    // 首先从组件注册表获取
    const componentConfig = ComponentRegistry.get(componentType);
    if (componentConfig) {
      Component = componentConfig.component;
    }
    
    if (!Component) {
      console.warn(`Component ${componentType} not found in registry`);
      return this._renderFallbackComponent({ ...parsedConfig, type: componentType });
    }

    // 准备组件属性
    const componentProps = {
      ...parsedConfig.props,
      style: this._convertRNStyleToWebStyle(parsedConfig.style),
      key: parsedConfig.id
    };

    // 渲染子组件
    if (parsedConfig.children && parsedConfig.children.length > 0) {
      componentProps.children = parsedConfig.children.map(child => 
        this.renderComponent(child, context)
      );
    }

    console.log(`使用统一渲染器渲染组件: ${componentType}`, { Component, componentProps });
    
    // 直接渲染组件
    return React.createElement(Component, componentProps);
  }

  // 渲染回退组件
  _renderFallbackComponent(config) {
    return (
      <div 
        key={config.id} 
        className="component-content fallback-component"
        style={{
          ...config.style,
          padding: 12,
          backgroundColor: '#f5f5f5',
          borderRadius: 8,
          border: '1px dashed #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 50
        }}
      >
        <span style={{ color: '#999', fontSize: 14 }}>
          {config.type} Component (Not Implemented)
        </span>
      </div>
    );
  }

  // 转换RN样式为Web样式
  _convertRNStyleToWebStyle(rnStyle) {
    if (!rnStyle) {
      return {};
    }

    const webStyle = { ...rnStyle };
    
    // 转换RN特定样式属性
    if (webStyle.marginVertical) {
      webStyle.marginTop = webStyle.marginVertical;
      webStyle.marginBottom = webStyle.marginVertical;
      delete webStyle.marginVertical;
    }

    if (webStyle.marginHorizontal) {
      webStyle.marginLeft = webStyle.marginHorizontal;
      webStyle.marginRight = webStyle.marginHorizontal;
      delete webStyle.marginHorizontal;
    }

    if (webStyle.paddingVertical) {
      webStyle.paddingTop = webStyle.paddingVertical;
      webStyle.paddingBottom = webStyle.paddingVertical;
      delete webStyle.paddingVertical;
    }

    if (webStyle.paddingHorizontal) {
      webStyle.paddingLeft = webStyle.paddingHorizontal;
      webStyle.paddingRight = webStyle.paddingHorizontal;
      delete webStyle.paddingHorizontal;
    }

    if (webStyle.shadowColor) {
      webStyle.boxShadow = `${webStyle.shadowOffset?.width || 0}px ${webStyle.shadowOffset?.height || 0}px ${webStyle.shadowRadius || 0}px ${webStyle.shadowColor}`;
    }

    return webStyle;
  }

  // 渲染页面配置
  renderPage(config, context = {}) {
    if (!config) {
      return null;
    }

    // 解析页面配置
    const parsedConfig = ConfigParser.parsePageConfig(config, context);
    
    return (
      <div className="rendered-page" style={this._getPageStyle(parsedConfig)}>
        {parsedConfig.components.map(component => 
          this.renderComponent(component, context)
        )}
      </div>
    );
  }

  // 获取页面样式
  _getPageStyle(config) {
    const layoutConfig = config.layout || { type: 'list', props: { padding: 16 } };
    
    // 基础页面样式，确保定位元素能正确堆叠
    const baseStyle = {
      position: 'relative' // 关键：添加相对定位，使绝对定位的子元素能正确使用z-index
    };
    
    switch (layoutConfig.type) {
      case 'list':
        return {
          ...baseStyle,
          padding: layoutConfig.props.padding || 16,
          display: 'flex',
          flexDirection: 'column',
          gap: layoutConfig.props.gap || 16
        };
      case 'grid':
        return {
          ...baseStyle,
          padding: layoutConfig.props.padding || 16,
          display: 'grid',
          gridTemplateColumns: `repeat(${layoutConfig.props.columns || 2}, 1fr)`,
          gap: layoutConfig.props.gap || 16
        };
      default:
        return {
          ...baseStyle,
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        };
    }
  }
}

// 导出单例实例
export default new ComponentRenderer;
