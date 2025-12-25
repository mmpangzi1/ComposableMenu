import React, { useState } from 'react';
import { Typography, Tabs, Form, Input, InputNumber, Switch, Select, Empty, Tooltip } from 'antd';
import '../App.css';
import metadataManager from '@shared-components/MetadataManager';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

// MetadataManager已经是单例实例，直接使用
metadataManager.loadMetadata();

const PropertyPanel = ({ component, onPropertyChange, onStyleChange }) => {
  // 分离属性和样式配置
  const [activeTab, setActiveTab] = useState('properties');

  if (!component) {
    return (
      <div className="property-panel">
        <Title level={4} className="property-panel-title">属性配置</Title>
        <div className="no-selection">
          <Empty
            description={<Text className="no-selection-text">请选择一个组件进行配置</Text>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </div>
      </div>
    );
  }

  // 获取组件完整的属性定义
  const getComponentPropertyDefinitions = (componentType) => {
    return metadataManager.getComponentProperties(componentType) || [];
  };

  // 获取合并后的属性值（默认值 + 当前值）
  const getMergedProperties = (componentType, currentProps) => {
    const propertyDefinitions = getComponentPropertyDefinitions(componentType);
    const mergedProps = {};
    
    // 首先设置默认值
    propertyDefinitions.forEach(propDef => {
      mergedProps[propDef.name] = propDef.defaultValue;
    });
    
    // 然后合并当前属性值
    if (currentProps) {
      Object.entries(currentProps).forEach(([propName, propValue]) => {
        mergedProps[propName] = propValue;
      });
    }
    
    return mergedProps;
  };

  // 根据属性类型渲染不同的表单控件，支持属性描述
  const renderPropertyControl = (propertyName, propertyValue, propertyDefinition, isStyle = false) => {
    // 获取属性的完整信息
    const { type: propType, description, defaultValue } = propertyDefinition;
    
    // 创建带描述的标签
    const renderLabel = () => {
      return (
        <Tooltip title={description} placement="topLeft">
          <div className="property-label">
            {propertyName}
            <Text type="secondary" className="property-default-value">
              {` (默认: ${JSON.stringify(defaultValue)})`}
            </Text>
          </div>
        </Tooltip>
      );
    };
    
    // 检查属性是否有固定选项
    const hasEnum = propertyDefinition.enum && Array.isArray(propertyDefinition.enum);
    
    // 确定使用哪个回调函数
    const onChange = isStyle ? onStyleChange : onPropertyChange;
    
    switch (propType) {
      case 'string':
        // 如果有固定选项，使用Select组件
        if (hasEnum) {
          return (
            <Form.Item key={propertyName} label={renderLabel()}>
              <Select
                value={propertyValue || ''}
                onChange={(value) => onChange(propertyName, value)}
                placeholder={`选择 ${propertyName}`}
                style={{ width: '100%' }}
              >
                {propertyDefinition.enum.map((option) => (
                  <Select.Option key={option} value={option}>
                    {option}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          );
        }
        // 否则使用Input组件
        return (
          <Form.Item key={propertyName} label={renderLabel()}>
            <Input
              value={propertyValue || ''}
              onChange={(e) => onChange(propertyName, e.target.value)}
              placeholder={`输入 ${propertyName}`}
            />
          </Form.Item>
        );

      case 'number':
        return (
          <Form.Item key={propertyName} label={renderLabel()}>
            <InputNumber
              value={propertyValue}
              onChange={(value) => onChange(propertyName, value)}
              style={{ width: '100%' }}
              placeholder={`输入 ${propertyName}`}
            />
          </Form.Item>
        );

      case 'boolean':
        return (
          <Form.Item key={propertyName} label={renderLabel()} valuePropName="checked">
            <Switch
              checked={propertyValue}
              onChange={(checked) => onChange(propertyName, checked)}
            />
          </Form.Item>
        );

      case 'object':
        return (
          <Form.Item key={propertyName} label={renderLabel()}>
            <Input.TextArea
              value={JSON.stringify(propertyValue || {}, null, 2)}
              onChange={(e) => {
                try {
                  const objValue = JSON.parse(e.target.value);
                  onChange(propertyName, objValue);
                } catch (e) {
                  // 忽略无效的JSON
                }
              }}
              placeholder={`输入JSON格式的 ${propertyName}`}
              rows={4}
            />
          </Form.Item>
        );

      default:
        return (
          <Form.Item key={propertyName} label={renderLabel()}>
            <Input
              value={String(propertyValue || '')}
              onChange={(e) => onChange(propertyName, e.target.value)}
              placeholder={`输入 ${propertyName}`}
            />
          </Form.Item>
        );
    }
  };

  return (
    <div className="property-panel">
      <Title level={4} className="property-panel-title">属性配置</Title>
      
      {/* 选项卡切换 */}
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab} 
        className="tabs"
        size="small"
      >
        <TabPane tab="组件属性" key="properties" />
        <TabPane tab="样式配置" key="style" />
      </Tabs>

      {/* 组件基本信息 */}
      <div className="component-info">
        <Text className="component-info-label">组件类型:</Text>
        <Text strong className="component-info-value">{component.type}</Text>
      </div>
      <div className="component-info">
        <Text className="component-info-label">组件ID:</Text>
        <Text strong className="component-info-value">{component.id}</Text>
      </div>

      {/* 属性表单 */}
      <Form layout="vertical" className="properties-list">
        {activeTab === 'properties' ? (
          /* 属性配置 */
          (() => {
            // 获取组件的完整属性定义
            const propertyDefinitions = getComponentPropertyDefinitions(component.type);
            
            if (propertyDefinitions.length === 0) {
              return <Text className="no-properties-text">该组件没有可配置的属性</Text>;
            }
            
            // 获取合并后的属性值（默认值 + 当前值）
            const mergedProps = getMergedProperties(component.type, component.props);
            
            // 根据属性定义渲染表单控件
            return propertyDefinitions.map((propDef) => {
              const propName = propDef.name;
              const propValue = mergedProps[propName];
              return renderPropertyControl(propName, propValue, propDef);
            });
          })()
        ) : (
          /* 样式配置 */
          (() => {
            // 获取组件样式属性定义
            const styleDefinitions = metadataManager.getComponentStyleProperties(component.type);
            
            if (styleDefinitions.length === 0) {
              return <Text className="no-properties-text">该组件没有可配置的样式</Text>;
            }
              console.log('component style properties : ', component.style);
            // 获取当前样式值
            const currentStyles = component.style || {};
            
            // 获取默认样式值
            const defaultStyles = metadataManager.getComponentDefaultStyles(component.type);
            
            // 合并默认样式和当前样式，当前样式优先级更高
              const mergedStyles = { ...defaultStyles, ...currentStyles};
            
            // 根据样式定义渲染表单控件
            return styleDefinitions.map((styleDef) => {
              const styleName = styleDef.name;
              const styleValue = mergedStyles[styleName];
              console.log('Style name : ', styleName, 'Style value : ', styleValue);
              return renderPropertyControl(styleName, styleValue, styleDef, true);
            });
          })()
        )}
      </Form>
    </div>
  );
};

export default PropertyPanel;