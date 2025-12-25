/**
 * 列表布局
 * 支持垂直和水平列表
 */
import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import BaseLayout from './BaseLayout';

class ListLayout extends BaseLayout {
  constructor(props) {
    super(props);
    this.flatListRef = React.createRef();
  }

  /**
   * 获取布局样式
   */
  getLayoutStyle() {
    const baseStyle = super.getLayoutStyle();
    const { layoutProps } = this.props;
    
    // 根据方向设置布局样式
    const direction = layoutProps.direction || 'column';
    const isHorizontal = direction === 'horizontal';
    
    return {
      ...baseStyle,
      flexDirection: direction,
      flexGrow: layoutProps.scrollable !== false ? 1 : 0,
    };
  }

  /**
   * 渲染列表项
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
   * 获取FlatList属性
   */
  getFlatListProps() {
    const { layoutProps } = this.props;
    const isHorizontal = (layoutProps.direction || 'column') === 'horizontal';
    
    // 基础属性
    const flatListProps = {
      ref: this.flatListRef,
      data: this.props.items,
      renderItem: this.renderItem,
      keyExtractor: this.keyExtractor,
      horizontal: isHorizontal,
      scrollEnabled: layoutProps.scrollable !== false,
      showsHorizontalScrollIndicator: false,
      showsVerticalScrollIndicator: false,
    };

    // 间距处理
    if (layoutProps.gap) {
      flatListProps.contentContainerStyle = {
        paddingHorizontal: isHorizontal ? layoutProps.gap : 0,
        paddingVertical: !isHorizontal ? layoutProps.gap : 0,
      };
      
      // 使用ItemSeparatorComponent处理间距
      flatListProps.ItemSeparatorComponent = () => {
        if (layoutProps.gap > 0) {
          return (
            <View
              style={{
                width: isHorizontal ? layoutProps.gap : '100%',
                height: !isHorizontal ? layoutProps.gap : '100%',
              }}
            />
          );
        }
        return null;
      };
    }

    // 其他自定义属性
    if (layoutProps.ItemSeparatorComponent) {
      flatListProps.ItemSeparatorComponent = layoutProps.ItemSeparatorComponent;
    }
    
    if (layoutProps.ListHeaderComponent) {
      flatListProps.ListHeaderComponent = layoutProps.ListHeaderComponent;
    }
    
    if (layoutProps.ListFooterComponent) {
      flatListProps.ListFooterComponent = layoutProps.ListFooterComponent;
    }
    
    if (layoutProps.onScroll) {
      flatListProps.onScroll = layoutProps.onScroll;
    }

    return flatListProps;
  }

  /**
   * 渲染内容
   */
  renderContent() {
    // 如果不需要滚动，直接渲染所有项
    if (this.props.layoutProps.scrollable === false) {
      return (
        <View style={this.getLayoutStyle()}>
          {this.props.items.map((item, index) => (
            <React.Fragment key={this.keyExtractor(item, index)}>
              {this.renderItem({ item, index })}
            </React.Fragment>
          ))}
        </View>
      );
    }
    
    // 使用FlatList渲染可滚动列表
    return <FlatList {...this.getFlatListProps()} />;
  }

  /**
   * 计算子项尺寸
   */
  calculateItemSize(item) {
    const baseSize = super.calculateItemSize(item);
    const { layoutProps } = this.props;
    const isHorizontal = (layoutProps.direction || 'column') === 'horizontal';
    
    // 水平列表时，如果没有指定宽度，默认为100%
    if (isHorizontal && baseSize.width === 'auto') {
      baseSize.width = 'auto';
    }
    
    return baseSize;
  }

  /**
   * 处理数据变化
   */
  handleDataChange(newItems, oldItems) {
    // 可以在这里添加数据变化的自定义逻辑
    super.handleDataChange(newItems, oldItems);
  }
}

const styles = StyleSheet.create({
  itemContainer: {
    flex: 1,
  },
});

export default ListLayout;