import React, { useState, useMemo } from 'react';
import { Typography, Tree, Button, Popconfirm, message } from 'antd';
import { DeleteOutlined, DragOutlined } from '@ant-design/icons';
import '../App.css';

const { Title, Text } = Typography;

const ComponentTree = ({ components, selectedComponent, onComponentSelect, onComponentDelete, onComponentReorder, onComponentDrop }) => {
  // 递归查找节点的所有父节点ID
  const findAllParentIds = (currentComponent, allComponents) => {
    const parentIds = [];
    
    const findParent = (componentId, componentsList) => {
      for (const component of componentsList) {
        if (component.children && component.children.some(child => child.id === componentId)) {
          parentIds.push(component.id);
          findParent(component.id, allComponents);
          return;
        }
        if (component.children && component.children.length > 0) {
          findParent(componentId, component.children);
        }
      }
    };
    
    if (currentComponent) {
      findParent(currentComponent.id, allComponents);
    }
    
    return parentIds;
  };
  
  // 生成树形结构数据
  const generateTreeData = (componentsList, parentPath = []) => {
    return componentsList.map((component, index) => {
      // 生成当前节点的完整路径
      const currentPath = [...parentPath, index];
      
      // 为每个组件生成树节点
      const treeNode = {
        title: (
          <div className="component-tree-node">
            <DragOutlined className="drag-icon" />
            <span 
              className={`component-type ${selectedComponent?.id === component.id ? 'selected' : ''}`}
              onClick={() => onComponentSelect(component)}
            >
              {component.type}
            </span>
            <Popconfirm
              title="确定要删除这个组件吗？"
              onConfirm={() => onComponentDelete(component.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                className="delete-btn"
                size="small"
              />
            </Popconfirm>
          </div>
        ),
        key: component.id,
        // 将路径信息存储在dataRef中，以便Ant Design Tree组件能够访问
        dataRef: {
          path: currentPath,
          component: component,
          index: index
        }
      };
      
      // 如果组件有子组件，递归生成子节点
      if (component.children && component.children.length > 0) {
        treeNode.children = generateTreeData(component.children, currentPath);
      }
      
      return treeNode;
    });
  };

  // 树形结构数据
  const treeData = useMemo(() => {
    return generateTreeData(components);
  }, [components, selectedComponent]);
  
  // 计算需要展开的节点ID
  const expandedKeys = useMemo(() => {
    if (!selectedComponent) {
      return [];
    }
    
    // 查找所有父节点ID
    const parentIds = findAllParentIds(selectedComponent, components);
    // 展开所有父节点和当前节点
    return [...parentIds, selectedComponent.id];
  }, [selectedComponent, components]);
  
  // 滚动到选中节点
  React.useEffect(() => {
    if (selectedComponent) {
      const timer = setTimeout(() => {
        const selectedNode = document.querySelector(`.component-type.selected`);
        if (selectedNode) {
          selectedNode.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [selectedComponent]);

  // 处理拖拽结束
  const onDrop = (info) => {
    // 从事件对象中获取拖拽节点、放置节点和放置位置
    const { dragNode, dropNode, dropPosition, node } = info;
    
    // 确保拖拽节点存在
    if (!dragNode) {
      message.error('拖拽失败：未找到拖拽节点');
      return;
    }
    
    // 确保放置节点存在，优先使用dropNode，如果不存在则使用node
    const actualDropNode = dropNode || node;
    if (!actualDropNode) {
      message.error('拖拽失败：未找到放置节点');
      return;
    }
    
    // 检查dragNode是否有dataRef属性
    if (!dragNode.dataRef) {
      message.error('拖拽失败：拖拽节点数据引用缺失');
      return;
    }
    
    // 检查actualDropNode是否有dataRef属性
    if (!actualDropNode.dataRef) {
      message.error('拖拽失败：放置节点数据引用缺失');
      return;
    }
    
    // 获取节点数据
    const dragNodeData = dragNode.dataRef;
    const dropNodeData = actualDropNode.dataRef;
    
    // 确保节点数据存在
    if (!dragNodeData || !dropNodeData) {
      message.error('拖拽失败：节点数据缺失');
      return;
    }
    
    // 确保节点有path属性
    if (!dragNodeData.path || !dropNodeData.path) {
      message.error('拖拽失败：节点路径信息缺失');
      return;
    }
    
    // 获取拖拽前后的路径
    const dragPath = dragNodeData.path;
    const dropPath = dropNodeData.path;
    
    // 计算最终放置位置
    let finalDropPosition = [...dropPath];
    
    // 根据dropPosition处理不同的放置情况
    if (dropPosition === 1) {
      // 放置在目标节点之后
      finalDropPosition = [...dropPath.slice(0, -1), dropPath[dropPath.length - 1] + 1];
    } else if (dropPosition === -1) {
      // 放置在目标节点之前
      // 不需要修改路径，直接使用dropPath即可
    } else if (dropPosition === 0) {
      // 放置在目标节点内部（作为子节点）
      finalDropPosition = [...dropPath, 0];
    }
    
    // 调用父组件传递的reorder方法
    if (onComponentReorder) {
      onComponentReorder(dragPath, finalDropPosition);
      message.success('组件排序成功');
    } else {
      message.error('拖拽失败：未配置重排回调');
    }
  };

  // 自定义拖拽预览
  const customDragPreview = (_, dragNode) => {
    return dragNode;
  };



  return (
    <div 
      className="component-tree"

    >
      <Title level={4} className="component-tree-title">组件结构</Title>
      <Text className="component-count">共 {components.length} 个组件</Text>
      <div 
        className="tree-container"
      >
        <Tree
          treeData={treeData}
          expandedKeys={expandedKeys}
          defaultExpandAll={true}
          draggable={true}
          onDrop={onDrop}
          dragPreviewRender={customDragPreview}
          className="component-tree-content"
        />
      </div>
    </div>
  );
};

export default ComponentTree;
