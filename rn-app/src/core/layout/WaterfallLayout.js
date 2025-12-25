/**
 * 瀑布流布局
 * 支持多列不规则高度的布局展示
 */
import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import BaseLayout from './BaseLayout';

class WaterfallLayout extends BaseLayout {
  constructor(props) {
    super(props);
    this.state = {
      ...this.state,
      columnHeights: [], // 记录每列的当前高度
      itemPositions: {}, // 记录每个项目的位置信息
    };
    this.scrollViewRef = React.createRef();
  }

  /**
   * 初始化列高度
   */
  initColumnHeights() {
    const { layoutProps } = this.props;
    const columns = layoutProps.columns || 2;
    const initialHeights = new Array(columns).fill(0);
    this.setState({ columnHeights: initialHeights });
  }

  /**
   * 获取布局样式
   */
  getLayoutStyle() {
    const baseStyle = super.getLayoutStyle();
    return {
      ...baseStyle,
      flexDirection: 'row',
    };
  }

  /**
   * 计算网格项尺寸
   * @param {number} columns - 列数
   * @param {number} gap - 间距
   * @returns {number} 每个网格项的宽度
   */
  calculateItemWidth(columns, gap) {
    const containerWidth = this.state.containerSize.width || Dimensions.get('window').width;
    const availableWidth = containerWidth - (columns - 1) * gap;
    return availableWidth / columns;
  }

  /**
   * 获取最短列的索引
   * @returns {number} 最短列的索引
   */
  getShortestColumnIndex() {
    const { columnHeights } = this.state;
    let minHeight = Infinity;
    let minIndex = 0;
    
    for (let i = 0; i < columnHeights.length; i++) {
      if (columnHeights[i] < minHeight) {
        minHeight = columnHeights[i];
        minIndex = i;
      }
    }
    
    return minIndex;
  }

  /**
   * 处理项目布局完成事件
   * @param {string} itemId - 项目ID
   * @param {number} index - 项目索引
   * @param {Object} layout - 布局信息
   */
  handleItemLayout = (itemId, index, layout) => {
    const { columnHeights, itemPositions } = this.state;
    const { layoutProps } = this.props;
    const gap = layoutProps.gap || 0;
    
    // 如果已经有位置信息，不再更新
    if (itemPositions[itemId]) return;
    
    // 获取最短列的索引，实现真正的瀑布流布局
    const columnIndex = this.getShortestColumnIndex();
    const top = columnHeights[columnIndex];
    
    // 更新该列的高度
    const newColumnHeights = [...columnHeights];
    newColumnHeights[columnIndex] = top + layout.height + gap;
    
    // 记录项目位置
    itemPositions[itemId] = {
      columnIndex,
      top,
      height: layout.height,
    };
    
    this.setState({
      columnHeights: newColumnHeights,
      itemPositions: { ...itemPositions },
    });
  };

  /**
   * 获取子项样式
   */
  getItemStyle(item, index) {
    const baseStyle = super.getItemStyle(item, index);
    const { layoutProps } = this.props;
    const columns = layoutProps.columns || 2;
    const gap = layoutProps.gap || 0;
    const itemId = item.id || `item_${index}`;
    
    // 计算每个项目的宽度
    const itemWidth = this.calculateItemWidth(columns, gap);
    
    // 获取项目位置信息
    const positionInfo = this.state.itemPositions[itemId];
    
    // 如果有位置信息，使用实际计算的列索引；否则使用0作为临时默认值
    // handleItemLayout会在布局完成后更新实际位置
    const columnIndex = positionInfo?.columnIndex ?? 0;
    const left = columnIndex * (itemWidth + gap);
    const top = positionInfo?.top ?? 0;
    
    return {
      ...baseStyle,
      position: 'absolute',
      width: itemWidth,
      left,
      top,
    };
  }

  /**
   * 渲染单个项目
   */
  renderItem(item, index) {
    const itemId = item.id || `item_${index}`;
    const style = this.getItemStyle(item, index);
    const { renderItem } = this.props;
    
    if (!renderItem) {
      return null;
    }

    return (
      <View
        key={itemId}
        style={[styles.itemContainer, style]}
        onLayout={(event) => this.handleItemLayout(itemId, index, event.nativeEvent.layout)}
      >
        {renderItem({ item, index, style })}
      </View>
    );
  }

  /**
   * 计算内容容器高度
   */
  getContentHeight() {
    const { columnHeights } = this.state;
    const { layoutProps } = this.props;
    const gap = layoutProps.gap || 0;
    
    if (columnHeights.length === 0) {
      // 使用估算高度
      return layoutProps.estimatedHeight || 200;
    }
    
    // 取最高列的高度作为内容高度
    const maxHeight = Math.max(...columnHeights);
    return maxHeight - gap; // 减去最后一个元素的底部间距
  }

  /**
   * 渲染瀑布流内容
   */
  renderWaterfallContent() {
    const { items } = this.props;
    const contentHeight = this.getContentHeight();
    
    return (
      <View style={[styles.waterfallContainer, { height: contentHeight }]}>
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
      // 可滚动的瀑布流
      return (
        <ScrollView
          ref={this.scrollViewRef}
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {this.renderWaterfallContent()}
        </ScrollView>
      );
    }
    
    // 不可滚动的瀑布流
    return this.renderWaterfallContent();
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
      const contentHeight = this.getContentHeight();
      this.scrollViewRef.current.scrollTo({ y: contentHeight }, animated);
    }
  };

  /**
   * 组件挂载时初始化
   */
  componentDidMount() {
    // 安全地调用父类的componentDidMount方法（如果存在）
    if (super.componentDidMount) {
      super.componentDidMount();
    }
    this.initColumnHeights();
  }

  /**
   * 组件更新时处理数据变化
   */
  componentDidUpdate(prevProps) {
    // 安全地调用父类的componentDidUpdate方法
    super.componentDidUpdate(prevProps);
    
    // 当列数变化时，重新初始化
    if (prevProps.layoutProps?.columns !== this.props.layoutProps?.columns) {
      this.initColumnHeights();
      this.setState({ itemPositions: {} });
    }
    
    // 当数据变化时，重置位置信息
    if (prevProps.items !== this.props.items) {
      this.setState({ itemPositions: {} });
      this.initColumnHeights();
    }
  }

  /**
   * 容器尺寸变化时重新计算布局
   */
  onContainerSizeChange = (size) => {
    // 安全地调用父类的onContainerSizeChange方法（如果存在）
    if (super.onContainerSizeChange) {
      super.onContainerSizeChange(size);
    }
    
    // 容器尺寸变化时重置位置信息
    this.setState({ 
      itemPositions: {},
    });
    this.initColumnHeights();
    
    if (this.props.onLayoutChange) {
      this.props.onLayoutChange(size);
    }
  };
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  waterfallContainer: {
    position: 'relative',
    width: '100%',
  },
  itemContainer: {
    flex: 1,
    minWidth: 0, // 解决文本截断问题
  },
});

export default WaterfallLayout;