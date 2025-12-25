import React from 'react';
import { Card, Typography, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import '../App.css';

const { Title, Text } = Typography;

const ComponentPalette = ({ components, onComponentDrop }) => {
  // 按分类分组组件
  const groupedComponents = components.reduce((groups, component) => {
    const category = component.category || '未分类';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(component);
    return groups;
  }, {});

  // 处理组件拖拽开始
  const handleDragStart = (e, componentType) => {
    e.dataTransfer.setData('componentType', componentType);
    e.dataTransfer.effectAllowed = 'copy';
    // 添加拖拽样式
    e.currentTarget.classList.add('dragging-component');
  };

  // 处理组件拖拽结束
  const handleDragEnd = (e) => {
    // 移除拖拽样式
    e.currentTarget.classList.remove('dragging-component');
  };

  return (
    <div className="component-palette">
      <Title level={4} className="component-palette-title">组件库</Title>
      
      {Object.entries(groupedComponents).map(([category, categoryComponents]) => (
        <div key={category} className="category-section">
          <Text strong className="category-title">{category}</Text>
          <div className="components-grid">
            {categoryComponents.map((component) => (
              <div
                key={component.type}
                className="component-item"
                draggable
                onDragStart={(e) => handleDragStart(e, component.type)}
                onDragEnd={handleDragEnd}
              >
                <div className="component-icon">
                  <PlusOutlined style={{ fontSize: 20, color: '#fff' }} />
                </div>
                <div className="component-name">{component.type}</div>
                <div className="component-description">{component.description}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ComponentPalette;