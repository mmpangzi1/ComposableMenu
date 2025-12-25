import { View, StyleSheet, Platform } from 'react-native';

// 跨平台Container组件，支持多种容器类型和z-index层级管理
const Container = ({
  children,
  style,
  position = 'relative',
  top,
  bottom,
  left,
  right,
  zIndex,
  flex,
  flexDirection,
  justifyContent,
  alignItems,
  flexWrap,
  width,
  height,
  margin,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  padding,
  paddingTop,
  paddingBottom,
  paddingLeft,
  paddingRight,
  backgroundColor,
  borderRadius,
  borderWidth,
  borderColor,
  ...otherProps
}) => {
  // 构建布局样式
  const layoutStyle = {
    // 定位相关
    position,
    top,
    bottom,
    left,
    right,
    zIndex,
    // 尺寸相关
    width,
    height,
    // 边距相关
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    // 内边距相关
    padding,
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    // 背景相关
    backgroundColor,
    borderRadius,
    borderWidth,
    borderColor,
    // Flex布局相关
    flex,
    flexDirection,
    justifyContent,
    alignItems,
    flexWrap,
  };

  // 处理平台特定样式
  const platformStyle = Platform.select({
    web: {
      // Web平台特定样式处理
      // 确保z-index在Web上正确工作
      zIndex: zIndex !== undefined ? zIndex : 'auto',
      // 确保position属性在Web上正确解析
      position: position === 'sticky' && Platform.OS === 'web' ? 'sticky' : position,
    },
    default: {
      // React Native平台默认样式
      // RN的z-index需要是数字
      zIndex: zIndex !== undefined ? zIndex : undefined,
    }
  });

 


  // 合并所有样式，用于调试
  const finalStyle = [layoutStyle, platformStyle, styles.container, style];
 
  
  return (
    <View
      style={finalStyle}
      {...otherProps}
    >
      {children}
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    // 基础容器样式
    // 确保默认宽度和高度在所有平台上都能正确应用
    width: '100%',
    ...Platform.select({
      web: {
        // Web平台基础样式
        boxSizing: 'border-box',
        display: 'flex',
      },
      default: {
        // React Native平台基础样式
        flexDirection: 'column',
        // RN平台需要明确设置flex属性，确保容器能正确展开
        flex: 1,
      }
    })
  },
});

export default Container;