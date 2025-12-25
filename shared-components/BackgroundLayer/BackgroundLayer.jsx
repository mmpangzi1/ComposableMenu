import React from 'react';
import { View, Image, StyleSheet, Platform } from 'react-native';

const BackgroundLayer = ({ 
  style, 
  imageUrl, 
  position, 
  top, 
  bottom, 
  left, 
  right, 
  zIndex, 
  width, 
  height, 
  ...otherProps 
}) => {
  // 构建布局样式
  const layoutStyle = {
    position,
    top,
    bottom,
    left,
    right,
    zIndex,
    width,
    height,
  };

  return (
    <View style={[styles.container, layoutStyle, style]}>
      {imageUrl ? (
        <Image 
          source={{ uri: imageUrl }} 
          style={styles.image} 
          resizeMode="cover"
        />
      ) : (
        <View style={styles.gradient} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // 移除固定高度，支持动态高度
    borderRadius: 8,
    overflow: 'hidden',
    // 移除默认position，让layoutStyle中的position属性优先
    ...Platform.select({
      web: {
        // Web平台特定样式
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      },
      default: {
        // 默认样式
      }
    })
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    width: '100%',
    height: '100%',
    backgroundColor: '#007AFF',
  },
});

export default BackgroundLayer;