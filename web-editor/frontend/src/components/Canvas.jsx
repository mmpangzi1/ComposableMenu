import React from 'react';
import { Typography, Empty } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import '../App.css';
import ComponentRenderer from '../core/ComponentRenderer.jsx';

const { Title, Text } = Typography;

const Canvas = ({ config, selectedComponent, onComponentSelect, onComponentDrop, onComponentReorder }) => {
  // 使用React状态跟踪拖拽状态
  const [dragState, setDragState] = React.useState({
    dragging: false,
    sourceIndex: null,
    targetIndex: null,
    isDraggingOver: false
  });

  // 处理拖拽进入 - 确保正确处理内部组件的拖拽
  const handleDragEnter = (e) => {
    e.preventDefault();
    // 只有当拖拽来源不是drop-zone内部的组件时才添加drag-over类
    if (!e.currentTarget.contains(e.relatedTarget)) {
      e.currentTarget.classList.add('drag-over');
      setDragState(prev => ({ ...prev, isDraggingOver: true }));
    }
  };

  // 处理拖拽离开 - 确保正确处理内部组件的拖拽
  const handleDragLeave = (e) => {
    e.preventDefault();
    // 只有当拖拽目标不是drop-zone内部的组件时才移除drag-over类
    if (!e.currentTarget.contains(e.relatedTarget)) {
      e.currentTarget.classList.remove('drag-over');
      setDragState(prev => ({ ...prev, isDraggingOver: false }));
    }
  };

  // 处理拖拽悬停 - 确保正确处理内部组件的拖拽
  const handleDragOver = (e) => {
    e.preventDefault();
    // 设置拖拽效果为移动
    e.dataTransfer.dropEffect = 'move';
    
    // 检查拖拽来源是否是内部组件
    const sourceIndex = e.dataTransfer.getData('sourceIndex');
    if (sourceIndex !== '') {
      // 如果是内部组件拖拽，设置效果为移动
      e.dataTransfer.dropEffect = 'move';
    } else {
      // 如果是外部组件拖入，设置效果为复制
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  // 递归查找组件
  const findComponentById = (components, componentId) => {
    for (const component of components) {
      if (component.id === componentId) {
        return component;
      }
      if (component.children && component.children.length > 0) {
        const found = findComponentById(component.children, componentId);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };

  // 递归查找组件的父容器
  const findParentContainer = (components, componentId) => {
    for (const component of components) {
      // 检查当前组件的子组件中是否包含目标组件
      if (component.children && component.children.some(child => child.id === componentId)) {
        return component;
      }
      // 递归查找子组件树
      if (component.children && component.children.length > 0) {
        const found = findParentContainer(component.children, componentId);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };
  
  // 处理拖拽放置
  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    const componentType = e.dataTransfer.getData('componentType');
    if (componentType && onComponentDrop) {
      // 获取放置位置
      const position = {
        x: e.clientX,
        y: e.clientY
      };
      
      let parentComponent = null;
      
      // 1. 优先使用当前选中的组件作为父组件
      if (selectedComponent) {
        console.log('使用当前选中组件:', selectedComponent);
        
        // 如果选中的是容器组件或菜单组组件，直接使用
        if (selectedComponent.type === 'container' || selectedComponent.type === 'menugroup') {
          parentComponent = selectedComponent;
        } else {
          // 否则查找选中组件的父容器或菜单组
          console.log('查找选中组件的父容器:', selectedComponent.id);
          parentComponent = findParentContainer(config.components, selectedComponent.id);
          console.log('找到父容器:', parentComponent);
        }
      }
      
      // 2. 如果没有通过选中组件找到父容器，尝试通过DOM元素查找
      if (!parentComponent) {
        let targetElement = e.target;
        console.log('通过DOM元素查找父组件:', targetElement);

        // 遍历DOM树，查找最近的组件容器
        while (targetElement && targetElement !== e.currentTarget) {
          const componentId = targetElement.dataset.componentId;
          console.log('当前元素:', componentId);
          if (componentId) {
            // 递归查找对应的组件
            parentComponent = findComponentById(config.components, componentId);
            console.log('找到父组件:', parentComponent);
            // 如果找到父组件，跳出循环
            break;
          }
          targetElement = targetElement.parentElement;
        }
      }
      
      // 3. 如果仍然没有找到父组件，使用最后一个容器组件
      if (!parentComponent && config.components.length > 0) {
        // 递归查找所有容器组件，包括子组件中的容器
        const findAllContainerComponents = (components) => {
          let containers = [];
          components.forEach(comp => {
            if (comp.type === 'container') {
              containers.push(comp);
            }
            if (comp.children && comp.children.length > 0) {
              containers = containers.concat(findAllContainerComponents(comp.children));
            }
          });
          return containers;
        };
        
        // 递归找到所有container组件，取最后一个
        const allContainerComponents = findAllContainerComponents(config.components);
        console.log('所有容器组件:', allContainerComponents);
        parentComponent = allContainerComponents.length > 0 ? allContainerComponents[allContainerComponents.length - 1] : config.components[0];
      }
      
      console.log('最终使用父组件:', parentComponent);
      // 直接调用父组件传递的回调函数
      onComponentDrop(componentType, position, parentComponent?.id);
    }
  };

  // 组件拖拽开始 - 添加dragging类，统一effectAllowed设置
  const handleComponentDragStart = (e, index, component) => {
    // 设置拖拽允许的效果为移动
    e.dataTransfer.effectAllowed = 'move';
    // 存储源索引和组件ID
    e.dataTransfer.setData('sourceIndex', index);
    e.dataTransfer.setData('componentId', component.id);
    
    // 更新拖拽状态
    setDragState({
      dragging: true,
      sourceIndex: index,
      targetIndex: null,
      isDraggingOver: false
    });
    
    // 添加拖拽状态类
    e.currentTarget.classList.add('dragging');
  };

  // 组件拖拽结束 - 计算最终位置并调用reorder
  const handleComponentDragEnd = (e) => {
    // 移除拖拽状态类
    e.currentTarget.classList.remove('dragging');
    
    // 获取源索引和目标索引
    const sourceIndex = dragState.sourceIndex;
    const targetIndex = dragState.targetIndex;
    
    // 重置拖拽状态
    setDragState({
      dragging: false,
      sourceIndex: null,
      targetIndex: null,
      isDraggingOver: false
    });
    
    // 只有当索引实际变化时才调用reorder
    if (sourceIndex !== null && targetIndex !== null && sourceIndex !== targetIndex && onComponentReorder) {
      onComponentReorder(sourceIndex, targetIndex);
    }
    
    // 移除所有高亮效果
    document.querySelectorAll('.drag-target').forEach(el => el.classList.remove('drag-target'));
  };

  // 组件拖拽进入 - 添加高亮效果
  const handleComponentDragEnter = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 为拖拽目标添加高亮效果
    e.currentTarget.classList.add('drag-target');
    
    // 更新目标索引
    setDragState(prev => ({
      ...prev,
      targetIndex: index
    }));
  };

  // 组件拖拽离开 - 移除高亮效果
  const handleComponentDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 移除拖拽目标的高亮效果
    e.currentTarget.classList.remove('drag-target');
  };

  // 组件拖拽悬停 - 计算目标位置并调用reorder
  const handleComponentDragOver = (e, index) => {
    e.preventDefault();
    // 设置拖拽效果为移动
    e.dataTransfer.dropEffect = 'move';
    
    // 防止事件冒泡到父元素的drop-zone
    e.stopPropagation();
    
    // 更新目标索引
    setDragState(prev => ({
      ...prev,
      targetIndex: index
    }));
  };

  // 递归渲染组件及其子组件
  const renderComponent = (component, index, parentComponent = null) => {
    // 渲染组件内容
    const componentContent = ComponentRenderer.renderComponent(component);
    
    // 直接克隆组件，添加事件处理
    const enhancedComponent = React.cloneElement(componentContent, {
      draggable: true,
      'data-component-id': component.id,
      onClick: (e) => {
        onComponentSelect(component);
      },
      onDragStart: (e) => handleComponentDragStart(e, index, component),
      onDragEnd: (e) => handleComponentDragEnd(e),
      onDragOver: (e) => handleComponentDragOver(e, index),
      onDragEnter: (e) => handleComponentDragEnter(e, index),
      onDragLeave: (e) => handleComponentDragLeave(e),
    });
    
    return (
      <React.Fragment key={component.id}>
        {/* 直接渲染增强后的组件内容 */}
        {enhancedComponent}
      </React.Fragment>
    );
  };

  return (
    <div className="canvas">
      <div className="canvas-header">
        <Title level={4} className="canvas-title">画布</Title>
        <Text className="component-count">组件数量: {config.components.length}</Text>
      </div>
      
      <div className="canvas-area">
        <div 
          className="canvas-content"
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          {/* 渲染组件，按z-index值排序，z-index值高的组件渲染在上面，优先被选择 */}
          {config.components.length > 0 ? (
            [...config.components]
              .sort((a, b) => {
                // 获取组件的z-index值，默认值为0
                const zIndexA = a.style?.zIndex || a.props?.zIndex || 0;
                const zIndexB = b.style?.zIndex || b.props?.zIndex || 0;
                // 按z-index值升序排序，值低的先渲染，值高的后渲染（在上面）
                return zIndexA - zIndexB;
              })
              .map((component, index) => renderComponent(component, index))
          ) : (
            <div className="empty-canvas">
              <Empty
                image={<PlusOutlined style={{ fontSize: 48, color: '#e0e0e0' }} />}
                description={
                  <div>
                    <Text className="empty-canvas-text">从左侧组件库添加组件到画布</Text>
                  </div>
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Canvas;