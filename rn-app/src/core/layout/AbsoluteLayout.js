/**
 * 绝对定位布局
 * 支持子元素的绝对定位和zIndex控制
 */
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import BaseLayout from './BaseLayout';

class AbsoluteLayout extends BaseLayout {
  constructor(props) {
    super(props);
    this.scrollViewRef = React.createRef();
  }

  /**
   * 获取布局样式
   */
  getLayoutStyle() {
    const baseStyle = super.getLayoutStyle();
    const { layoutProps } = this.props;
    
    return {
      ...baseStyle,
      position: 'relative',
      minHeight: layoutProps.minHeight || 'auto',
      minWidth: layoutProps.minWidth || 'auto',
    };
  }

  /**
   * 获取子项样式
   */
  getItemStyle(item, index) {
    const baseStyle = super.getItemStyle(item, index);
    
    // 确保position为absolute
    return {
      ...baseStyle,
      position: 'absolute',
    };
  }

  /**
   * 验证绝对定位样式
   * @param {Object} style - 样式对象
   * @returns {Object} 验证后的样式
   */
  validatePositionStyle(style) {
    const validatedStyle = { ...style };
    
    // 确保位置属性有效
    ['top', 'right', 'bottom', 'left'].forEach(position => {
      if (validatedStyle[position] !== undefined && typeof validatedStyle[position] !== 'number' && typeof validatedStyle[position] !== 'string') {
        console.warn(`位置属性 ${position} 必须是数字或字符串`);
        delete validatedStyle[position];
      }
    });
    
    // 确保zIndex有效
    if (validatedStyle.zIndex !== undefined && typeof validatedStyle.zIndex !== 'number') {
      console.warn('zIndex必须是数字');
      delete validatedStyle.zIndex;
    }
    
    return validatedStyle;
  }

  /**
   * 渲染单个项目
   */
  renderItem(item, index) {
    const itemStyle = this.getItemStyle(item, index);
    const validatedStyle = this.validatePositionStyle(itemStyle);
    const { renderItem } = this.props;
    
    if (!renderItem) {
      return null;
    }

    return (
      <View
        key={item.id || `item_${index}`}
        style={[styles.itemContainer, validatedStyle]}
      >
        {renderItem({ item, index, style: validatedStyle })}
      </View>
    );
  }

  /**
   * 计算内容尺寸
   */
  calculateContentSize() {
    const { items, layoutProps } = this.props;
    let maxWidth = 0;
    let maxHeight = 0;
    
    // 如果指定了固定尺寸，直接使用
    if (layoutProps.width && layoutProps.height) {
      return { width: layoutProps.width, height: layoutProps.height };
    }
    
    // 根据子元素计算内容尺寸
    items.forEach(item => {
      const { style } = item;
      if (style) {
        // 计算右下角坐标
        const right = (style.right !== undefined) ? style.right : 
                     (style.left !== undefined && style.width !== undefined) ? style.left + style.width : 0;
        const bottom = (style.bottom !== undefined) ? style.bottom : 
                      (style.top !== undefined && style.height !== undefined) ? style.top + style.height : 0;
        
        maxWidth = Math.max(maxWidth, right);
        maxHeight = Math.max(maxHeight, bottom);
      }
    });
    
    // 使用计算的最大值或容器尺寸
    const containerWidth = this.state.containerSize.width || 0;
    const containerHeight = this.state.containerSize.height || 0;
    
    return {
      width: Math.max(maxWidth, layoutProps.minWidth || 0, containerWidth),
      height: Math.max(maxHeight, layoutProps.minHeight || 0, containerHeight),
    };
  }

  /**
   * 渲染绝对定位内容
   */
  renderAbsoluteContent() {
    const { items } = this.props;
    const contentSize = this.calculateContentSize();
    
    return (
      <View style={[styles.contentContainer, contentSize]}>
        {items.map((item, index) => this.renderItem(item, index))}
      </View>
    );
  }

  /**
   * 渲染内容
   */
  renderContent() {
    const { layoutProps } = this.props;
    
    if (layoutProps.scrollable !== false) {
      // 可滚动的绝对布局
      return (
        <ScrollView
          ref={this.scrollViewRef}
          style={styles.scrollView}
          showsVerticalScrollIndicator={layoutProps.showScrollIndicator !== false}
          showsHorizontalScrollIndicator={layoutProps.showScrollIndicator !== false}
          contentContainerStyle={layoutProps.contentContainerStyle}
        >
          {this.renderAbsoluteContent()}
        </ScrollView>
      );
    }
    
    // 不可滚动的绝对布局
    return this.renderAbsoluteContent();
  }

  /**
   * 滚动到指定位置
   * @param {Object} offset - 偏移量
   * @param {boolean} animated - 是否动画
   */
  scrollTo = (offset = { x: 0, y: 0 }, animated = true) => {
    if (this.scrollViewRef.current) {
      this.scrollViewRef.current.scrollTo({ ...offset, animated });
    }
  };

  /**
   * 滚动到顶部
   * @param {boolean} animated - 是否动画
   */
  scrollToTop = (animated = true) => {
    this.scrollTo({ y: 0 }, animated);
  };

  /**
   * 滚动到底部
   * @param {boolean} animated - 是否动画
   */
  scrollToBottom = (animated = true) => {
    if (this.scrollViewRef.current) {
      const contentSize = this.calculateContentSize();
      this.scrollViewRef.current.scrollTo({ y: contentSize.height }, animated);
    }
  };

  /**
   * 获取元素在布局中的位置信息
   * @param {string} itemId - 元素ID
   * @returns {Object|null} 位置信息
   */
  getItemPosition(itemId) {
    const { items } = this.props;
    const item = items.find(i => i.id === itemId);
    
    if (!item || !item.style) {
      return null;
    }
    
    const { style } = item;
    return {
      top: style.top,
      right: style.right,
      bottom: style.bottom,
      left: style.left,
      width: style.width,
      height: style.height,
      zIndex: style.zIndex,
    };
  }

  /**
   * 更新元素位置
   * 注意：此方法需要外部状态管理来实际更新UI
   * @param {string} itemId - 元素ID
   * @param {Object} newPosition - 新的位置信息
   */
  updateItemPosition(itemId, newPosition) {
    // 此方法提供接口，实际更新需要通过props传入新的items数组
    console.log(`更新元素 ${itemId} 位置:`, newPosition);
    
    if (this.props.onItemPositionUpdate) {
      this.props.onItemPositionUpdate(itemId, newPosition);
    }
  }

  /**
   * 容器尺寸变化时的处理
   */
  onContainerSizeChange = (size) => {
    super.onContainerSizeChange && super.onContainerSizeChange(size);
    
    if (this.props.onLayoutChange) {
      this.props.onLayoutChange(size);
    }
  };
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    position: 'relative',
  },
  itemContainer: {
    // 基础样式，会被getItemStyle覆盖
  },
});

export default AbsoluteLayout;