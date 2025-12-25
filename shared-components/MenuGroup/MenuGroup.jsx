import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import MenuItem from '../MenuItem/MenuItem';
import platformService from '../utils/PlatformService';

/**
 * 菜单组组件
 * 用于显示一组相关的菜单项
 */
class MenuGroup extends React.Component {
  // 处理菜单项点击
  async handleItemPress(item) {
    
    let userInfo = null;
    try {
      const userService = platformService.getUserService();
      if (userService) {
        const result = await userService.getCurrentUser();
        if (result && result.success && result.userInfo) {
          userInfo = result.userInfo;
          console.log('userInfo222:', userInfo);
        }
      }
    } catch (error) {
      console.error('Failed to get user info:', error);
    }
    
    // 检查是否需要登录
    if (item.need_login === '1') {
      if (!userInfo) {
        const router = platformService.getRouter();
        if (router) {
          // 未登录，跳转到登录页面
          router.navigate('login-page');
          return;
        }
      }
    }


    // 执行导航或其他操作
    if (item.route_url) {
      const router = platformService.getRouter();
      if (router) {
        router.navigate(item.route_url);
      }
    } 
  }

  render() {
    const { title, items = [], children = [] } = this.props;
    
    // 确保items是数组
    const validItems = Array.isArray(items) ? items : [];
    
    // 处理子组件，提取MenuItem组件的属性
    const childItems = React.Children.map(children, child => {
      if (React.isValidElement(child)) {
        // 如果是MenuItem组件，返回其props
        return child.props;
      }
      return null;
    }).filter(Boolean);
    
    // 合并通过items属性传递的菜单项和通过子组件传递的菜单项
    const allItems = [...validItems, ...childItems];

    return (
      <View style={styles.menuGroupBase}>
        <Text style={styles.menuGroupTitle}>{title || '菜单组'}</Text>
        <View style={styles.divide} />
        <View style={styles.menuItemsGrid}>
          {allItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => this.handleItemPress(item)}
              activeOpacity={0.7}
              disabled={item.is_enable !== '1'}
              style={styles.menuItemTouchable}
            >
              <MenuItem
                {...item} // 将item对象的所有属性展开传递给MenuItem组件
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  menuGroupBase: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 10,
    marginLeft: 16,
    marginRight: 16,
    marginTop: 12,
    marginBottom: 12,
    minHeight: 100,
    alignSelf: 'stretch',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2
      },
      web: {
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
      }
    })
  },
  menuGroupTitle: {
    fontSize: 14,
    marginLeft: 16,
    marginTop: 12,
    fontWeight: '600',
    color: '#333333',
  },
  divide: {
    height: 0.5,
    backgroundColor: '#EAEBED',
    marginTop: 12,
    marginBottom: 16
  },
  // 网格布局容器
  menuItemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start', // 靠左对齐，3个时不平分
  },
  // 菜单项触摸容器
  menuItemTouchable: {
    width: '24%', // 每行4个，考虑间距
    marginBottom: 16,
  },
});

export default MenuGroup; 