/**
 * 网格布局
 * 支持多列网格展示
 */
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, View, Dimensions } from 'react-native';
import BaseLayout from './BaseLayout';

class GridLayout extends BaseLayout {
  constructor(props) {
    super(props);
    this.flatListRef = React.createRef();
  }

  /**
   * 获取布局样式
   */
  getLayoutStyle() {
    const baseStyle = super.getLayoutStyle();
    return {
      ...baseStyle,
      flexDirection: 'row',
      flexWrap: 'wrap',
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
   * 获取子项样式
   */
  getItemStyle(item, index) {
    const baseStyle = super.getItemStyle(item, index);
    const { layoutProps } = this.props;
    const columns = layoutProps.columns || 2;
    const gap = layoutProps.gap || 0;
    
    // 计算每个项目的宽度
    const itemWidth = this.calculateItemWidth(columns, gap);
    
    // 计算边距
    const marginRight = (index + 1) % columns === 0 ? 0 : gap;
    const marginBottom = gap;
    
    return {
      ...baseStyle,
      width: itemWidth,
      marginRight,
      marginBottom,
    };
  }

  /**
   * 渲染网格项
   */
  renderItem = ({ item, index }) => {
    const style = this.getItemStyle(item, index);
    const { renderItem } = this.props;
    
    if (!renderItem) {
      return null;
    }

    return (
      <View style={[styles.itemContainer, style]}>
        {renderItem({ item, index, style })}
      </View>
    );
  };

  /**
   * 获取KeyExtractor
   */
  keyExtractor = (item, index) => {
    return item.id || `item_${index}`;
  };

  /**
   * 滚动到指定位置
   * @param {number} index - 索引
   * @param {Object} options - 滚动选项
   */
  scrollToIndex = (index, options = {}) => {
    if (this.flatListRef.current) {
      this.flatListRef.current.scrollToIndex({
        index,
        animated: options.animated !== false,
      });
    }
  };

  /**
   * 滚动到指定偏移量
   * @param {Object} offsets - 偏移量对象
   */
  scrollToOffset = (offsets) => {
    if (this.flatListRef.current) {
      this.flatListRef.current.scrollToOffset({
        ...offsets,
        animated: offsets.animated !== false,
      });
    }
  };

  /**
   * 滚动到末尾
   * @param {boolean} animated - 是否动画
   */
  scrollToEnd = (animated = true) => {
    if (this.flatListRef.current) {
      this.flatListRef.current.scrollToEnd({ animated });
    }
  };

  /**
   * 计算内容容器样式
   */
  getContentContainerStyle() {
    const { layoutProps } = this.props;
    const paddingHorizontal = layoutProps.paddingHorizontal || 0;
    const paddingVertical = layoutProps.paddingVertical || layoutProps.gap || 0;
    
    return {
      paddingHorizontal,
      paddingVertical,
    };
  }

  /**
   * 获取FlatList属性
   */
  getFlatListProps() {
    const { layoutProps } = this.props;
    
    return {
      ref: this.flatListRef,
      data: this.props.items,
      renderItem: this.renderItem,
      keyExtractor: this.keyExtractor,
      numColumns: layoutProps.columns || 2,
      scrollEnabled: layoutProps.scrollable !== false,
      showsVerticalScrollIndicator: false,
      contentContainerStyle: this.getContentContainerStyle(),
      columnWrapperStyle: layoutProps.gap > 0 ? { justifyContent: 'space-between' } : null,
      // 自定义属性
      ...(layoutProps.ListHeaderComponent ? { ListHeaderComponent: layoutProps.ListHeaderComponent } : {}),
      ...(layoutProps.ListFooterComponent ? { ListFooterComponent: layoutProps.ListFooterComponent } : {}),
      ...(layoutProps.onScroll ? { onScroll: layoutProps.onScroll } : {}),
    };
  }

  /**
   * 渲染内容
   */
  renderContent() {
    // 如果不需要滚动，直接渲染所有项
    if (this.props.layoutProps.scrollable === false) {
      return (
        <View style={[this.getLayoutStyle(), this.getContentContainerStyle()]}>
          {this.props.items.map((item, index) => (
            <React.Fragment key={this.keyExtractor(item, index)}>
              {this.renderItem({ item, index })}
            </React.Fragment>
          ))}
        </View>
      );
    }
    
    // 使用FlatList渲染可滚动网格
    return <FlatList {...this.getFlatListProps()} />;
  }

  /**
   * 计算子项尺寸
   */
  calculateItemSize(item) {
    const baseSize = super.calculateItemSize(item);
    const { layoutProps } = this.props;
    const columns = layoutProps.columns || 2;
    const gap = layoutProps.gap || 0;
    
    // 计算固定宽度
    baseSize.width = this.calculateItemWidth(columns, gap);
    
    return baseSize;
  }

  /**
   * 处理数据变化
   */
  handleDataChange(newItems, oldItems) {
    // 可以在这里添加数据变化的自定义逻辑
    super.handleDataChange(newItems, oldItems);
  }

  /**
   * 容器尺寸变化时重新计算布局
   */
  onContainerSizeChange = (size) => {
    // 容器尺寸变化时可以添加自定义逻辑
    // 例如：重新计算布局、重新渲染等
    if (this.props.onLayoutChange) {
      this.props.onLayoutChange(size);
    }
  };
}

const styles = StyleSheet.create({
  itemContainer: {
    flex: 1,
    minWidth: 0, // 解决文本截断问题
  },
});

export default GridLayout;