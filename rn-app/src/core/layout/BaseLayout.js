/**
 * 基础布局类
 * 所有具体布局类型的父类
 */
import React, { PureComponent } from 'react';
import { View, StyleSheet } from 'react-native';

class BaseLayout extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      layoutReady: false,
      containerSize: { width: 0, height: 0 },
    };
    this.context = {}; // 存储上下文信息
  }

  /**
   * 处理容器布局变化
   * @param {Object} event - 布局事件
   */
  handleContainerLayout = (event) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== this.state.containerSize.width || height !== this.state.containerSize.height) {
      this.setState({
        containerSize: { width, height },
        layoutReady: true,
      });
      this.onContainerSizeChange && this.onContainerSizeChange({ width, height });
    }
  };

  /**
   * 获取布局样式
   * @returns {Object} 布局样式对象
   */
  getLayoutStyle() {
    const { layoutProps } = this.props;
    const baseStyle = {
      width: '100%',
    };

    // 处理间距
    if (layoutProps.gap) {
      baseStyle.gap = layoutProps.gap;
    }

    // 处理是否可滚动
    if (layoutProps.scrollable !== false) {
      baseStyle.flex = 1;
    }

    return baseStyle;
  }

  /**
   * 获取子项样式
   * @param {Object} item - 子项配置
   * @param {number} index - 子项索引
   * @returns {Object} 子项样式对象
   */
  getItemStyle(item, index) {
    return {
      ...item.style,
    };
  }

  /**
   * 渲染子项
   * @param {Object} item - 子项配置
   * @param {number} index - 子项索引
   * @returns {React.ReactElement} 渲染后的子项
   */
  renderItem(item, index) {
    const { renderItem } = this.props;
    if (!renderItem) {
      console.warn('BaseLayout: renderItem 方法未提供');
      return null;
    }

    const style = this.getItemStyle(item, index);
    // 传递上下文信息
    return renderItem({ item, index, style, context: this.context });
  }

  /**
   * 渲染子项列表
   * @returns {Array} 渲染后的子项数组
   */
  renderItems() {
    const { items } = this.props;
    if (!Array.isArray(items)) {
      return null;
    }

    return items.map((item, index) => (
      <View key={item.id || `item_${index}`}>
        {this.renderItem(item, index)}
      </View>
    ));
  }

  /**
   * 渲染布局内容
   * 由子类实现具体布局逻辑
   */
  renderContent() {
    return this.renderItems();
  }

  /**
   * 计算子项尺寸
   * 由子类实现
   * @param {Object} item - 子项配置
   * @returns {Object} 计算后的尺寸
   */
  calculateItemSize(item) {
    return {
      width: item.style?.width || 'auto',
      height: item.style?.height || 'auto',
    };
  }

  /**
   * 处理数据变化
   * 由子类实现
   * @param {Array} newItems - 新数据
   * @param {Array} oldItems - 旧数据
   */
  handleDataChange(newItems, oldItems) {
    // 默认实现，可以被子类覆盖
  }

  /**
   * 组件更新时处理数据变化
   */
  componentDidUpdate(prevProps) {
    if (prevProps.items !== this.props.items) {
      this.handleDataChange(this.props.items, prevProps.items);
    }
  }

  /**
   * 渲染布局容器
   */
  render() {
    const layoutStyle = this.getLayoutStyle();
    
    return (
      <View
        style={[styles.container, layoutStyle]}
        onLayout={this.handleContainerLayout}
      >
        {this.state.layoutReady ? this.renderContent() : null}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
  },
});

export default BaseLayout;