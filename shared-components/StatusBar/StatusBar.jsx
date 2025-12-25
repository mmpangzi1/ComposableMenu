import React from 'react';
import { View, StyleSheet, Platform, StatusBar as NativeStatusBar } from 'react-native';

class StatusBar extends React.Component {
  // 使用React Native内置方法获取状态栏高度
  getStatusBarHeight() {
    if (Platform.OS === 'ios') {
      return 20; // iOS设备的状态栏高度通常是20
    } else if (Platform.OS === 'android') {
      // Android设备使用NativeStatusBar API获取高度
      return NativeStatusBar.currentHeight || 24; // 默认值24
    } else {
      // Web平台返回0或固定值
      return 0;
    }
  }

  render() {
    const statusBarHeight = this.getStatusBarHeight();

    // 合并样式，确保状态栏高度在Web和RN上都能正确显示
    return <View style={[styles.container, { paddingTop: statusBarHeight }]}>
    </View>;
  }
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 44,
    backgroundColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20
  },
});

export default StatusBar;