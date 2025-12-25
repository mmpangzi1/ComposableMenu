/**
 * 布局组件
 * 基于DSL配置的跨端布局组件，支持多种布局类型和表达式
 */
import React, { useState, useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import ComponentRenderer from './ComponentRenderer';
import expressionEngine from './ExpressionEngine';
import layoutManager from './layout/LayoutManager';

/**
 * 布局组件
 * @param {Object} props - 组件属性
 * @param {Object} props.layoutConfig - 布局配置
 * @param {Object} props.context - 上下文对象
 * @returns {React.ReactElement} 渲染后的布局组件
 */
const LayoutComponent = ({ layoutConfig, context = {} }) => {
  // 解析布局配置
  const parsedConfig = useMemo(() => {
    return expressionEngine.evaluateObject(layoutConfig, context);
  }, [layoutConfig, context]);

  // 检查配置有效性
  if (!parsedConfig || !parsedConfig.layout || !parsedConfig.layout.type) {
    console.error('无效的布局配置');
    return null;
  }

  const { layout, items = [] } = parsedConfig;
  const { type: layoutType, props: layoutProps = {} } = layout;

  // 查找对应的布局组件
  const Layout = layoutManager.getLayoutComponent(layoutType);
  if (!Layout) {
    console.error(`不支持的布局类型: ${layoutType}`);
    return null;
  }

  // 渲染每个项目
  const renderItem = ({ item, index }) => {
    // 为每个项目设置上下文
    const itemContext = {
      ...context,
      item,
      index,
      layout,
    };

    // 渲染项目内容
    if (item.children && Array.isArray(item.children)) {
      return (
        <View style={styles.itemContainer}>
          {item.children.map((child, childIndex) => {
            // 如果是字符串，包装成text组件
            if (typeof child === 'string') {
              return ComponentRenderer.renderComponent({
                id: `text_component_${childIndex}`,
                type: 'text',
                props: { text: child }
              }, itemContext);
            }
            return ComponentRenderer.renderComponent(child, itemContext);
          })}
        </View>
      );
    }

    // 如果是单个组件配置
    if (item.type) {
      return ComponentRenderer.renderComponent(item, itemContext);
    }

    return null;
  };

  // 准备布局组件属性
  const layoutComponentProps = {
    layoutProps,
    items,
    renderItem,
    context,
  };

  return (
    <Layout {...layoutComponentProps} />
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    flex: 1,
  },
});

export default LayoutComponent;