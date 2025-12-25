import React from 'react';
import { Typography, Card, Row, Col } from 'antd';
import '../App.css';
import ComponentRenderer from '../core/ComponentRenderer.jsx';

const { Title, Text } = Typography;

const PreviewPanel = ({ config }) => {
  // 使用统一渲染引擎渲染组件
  const renderComponent = (component) => {
    return ComponentRenderer.renderComponent(component);
  };

  return (
    <div className="preview-panel">
      <div className="preview-header">
        <Title level={3} className="preview-title">实时预览</Title>
        <Text className="preview-subtitle">共 {config.components.length} 个组件</Text>
      </div>
      
      <div className="preview-content">
        {config.components.length > 0 ? (
          config.components.map(renderComponent)
        ) : (
          <div style={{ 
            textAlign: 'center', 
            padding: '48px 24px',
            color: '#999',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '2px dashed #e0e0e0'
          }}>
            <Text>画布为空，添加组件后将在此处显示预览效果</Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewPanel;