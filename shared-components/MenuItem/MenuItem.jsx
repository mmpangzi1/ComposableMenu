import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

/**
 * 菜单项组件
 * 用于显示单个菜单选项
 */
class MenuItem extends React.Component {
  render() {
    // 使用解构赋值获取各个独立属性
    const {
      item_name = '未命名',
      item_icon = '',
      is_enable = '1',
    } = this.props;
    
    const isDisabled = is_enable !== '1';
    const title = item_name;

    return (
      <View style={[styles.menuItem, isDisabled && styles.menuItemDisabled]}>
        {/* 图标 */}
        <View style={styles.menuItemIconContainer}>
          {item_icon ? (
            <Image
              source={{ uri: item_icon.trim().replace(/[`']/g, '') }}
              style={styles.menuItemIcon}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.menuItemIcon, styles.menuItemIconPlaceholder]} />
          )}
        </View>

        {/* 标题 */}
        <Text style={[styles.menuItemTitle, isDisabled && styles.menuItemTitleDisabled]} numberOfLines={2}>
          {title}
        </Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  // 菜单项容器
  menuItem: {
    alignItems: 'center',
  },
  menuItemDisabled: {
    opacity: 0.6
  },
  menuItemIconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuItemIcon: {
    width: 40,
    height: 40,
  },
  // 图标占位符样式
  menuItemIconPlaceholder: {
    backgroundColor: '#D7D7D7',
    width: 40,
    height: 40,
    borderRadius: 4,
  },
  menuItemTitle: {
    fontSize: 12,
    color: '#333333',
    textAlign: 'center',
  },
  menuItemTitleDisabled: {
    color: '#999999'
  },
});

export default MenuItem;