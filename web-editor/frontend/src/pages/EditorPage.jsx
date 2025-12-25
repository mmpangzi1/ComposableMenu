import React, { useState, useEffect } from 'react';
import { Layout, Button, Tabs, message, Modal, Form, Input as AntInput } from 'antd';
import { SaveOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons';
import axios from '../utils/axiosConfig';
import { useParams, useNavigate } from 'react-router-dom';
import ComponentPalette from '../components/ComponentPalette';
import ComponentTree from '../components/ComponentTree';
import PropertyPanel from '../components/PropertyPanel';
import Canvas from '../components/Canvas';
import PreviewPanel from '../components/PreviewPanel';
import ComponentInitializer from '../core/ComponentInitializer';
import ComponentRegistry from '../core/ComponentRegistry';
import metadataManager from '@shared-components/MetadataManager';

const { Header, Content, Sider } = Layout;
const { TabPane } = Tabs;

const EditorPage = () => {
  const { pageId } = useParams();
  const navigate = useNavigate();
  
  // 编辑器状态
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [canvasConfig, setCanvasConfig] = useState({
    components: [
      {
        id: 'default_container_' + Date.now(),
        type: 'container',
        props: {
          position: 'relative'
        },
        style: {
          position: 'relative',
          width: '100%',
          zIndex: 0
        },
        children: []
      }
    ]
  });
  const [previewVisible, setPreviewVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allComponents, setAllComponents] = useState([]);
  
  // 页面信息
  const [pageName, setPageName] = useState('');
  const [pageDescription, setPageDescription] = useState('');
  const [pageFormVisible, setPageFormVisible] = useState(false);

  // 初始化组件
  useEffect(() => {
    // 初始化所有组件
    ComponentInitializer.init();
    // 获取所有注册的组件
    const components = ComponentInitializer.getAllComponents();
    setAllComponents(components);
    
    // 如果是编辑页面，获取页面配置
    if (pageId && pageId !== 'new') {
      fetchPageConfig();
    }
  }, [pageId]);

  // 获取页面配置
  const fetchPageConfig = async () => {
    console.log('fetchPageConfig:', pageId);
    setLoading(true);
    try {
      const response = await axios.get(`/api/page-configs/${pageId}`);
      if (response.data.success) {
        const pageData = response.data.data;
        setPageName(pageData.name);
        setPageDescription(pageData.description);
        if (pageData.config) {
          setCanvasConfig({
            components: pageData.config.components || [],
          });
        }
      }
    } catch (error) {
      console.error('获取页面配置失败:', error);
      message.error('获取页面配置失败');
    } finally {
      setLoading(false);
    }
  };

  // 递归查找组件并更新
  const findAndUpdateComponent = (components, componentId, updateFn) => {
    return components.map(component => {
      if (component.id === componentId) {
        return updateFn(component);
      } else if (component.children && component.children.length > 0) {
        return {
          ...component,
          children: findAndUpdateComponent(component.children, componentId, updateFn)
        };
      }
      return component;
    });
  };

  // 处理组件拖放
  const handleComponentDrop = async (componentType, position, parentComponentId) => {
    // 确保组件类型为小写，保持一致性
    const lowerComponentType = componentType.toLowerCase();
    
    // 查找组件模板
    const componentTemplate = ComponentRegistry.get(lowerComponentType);
    if (!componentTemplate) {
      message.error(`找不到组件模板: ${lowerComponentType}`);
      return;
    }
    
    // 初始化props，确保为空对象
    let props = {};
    
    // 检查组件模板的properties属性
    if (componentTemplate.properties) {
      // 从properties直接获取属性定义
      props = componentTemplate.properties.reduce((acc, prop) => {
        acc[prop.name] = prop.defaultValue;
        return acc;
      }, {});
    } 
    
    // 获取组件的默认样式，确保包含所有通用样式属性
    const defaultStyles = metadataManager.getComponentDefaultStyles(lowerComponentType);
    
    // 计算新组件的z-index，确保比现有组件的最大值大1
    const calculateNewZIndex = (components) => {
      let maxZIndex = 0;
      
      const findMaxZIndex = (compList) => {
        compList.forEach(component => {
          const componentZIndex = component.style?.zIndex || component.props?.zIndex || 0;
          maxZIndex = Math.max(maxZIndex, componentZIndex);
          if (component.children && component.children.length > 0) {
            findMaxZIndex(component.children);
          }
        });
      };
      
      findMaxZIndex(components);
      return maxZIndex + 1;
    };

    // 计算新组件的z-index
    const newZIndex = calculateNewZIndex(canvasConfig.components);

    // 创建新组件配置
    let newComponent = {
      id: `${lowerComponentType}_${Date.now()}`,
      type: lowerComponentType,
      props: props, // 确保props不为null
      style: {
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #e0e0e0',
        zIndex: newZIndex,
        ...defaultStyles // 合并组件默认样式
      },
      children: [] // 添加children属性，支持嵌套
    };

    
    // 添加到画布配置
    if (parentComponentId) {
      // 有父组件，添加到父组件的children中
      setCanvasConfig(prev => ({
        ...prev,
        components: findAndUpdateComponent(prev.components, parentComponentId, (parentComponent) => ({
          ...parentComponent,
          children: [...parentComponent.children, newComponent]
        }))
      }));
    } else {
      // 没有父组件，直接添加到根组件列表
      setCanvasConfig(prev => ({
        ...prev,
        components: [...prev.components, newComponent]
      }));
    }

    // 自动选择新添加的组件
    setSelectedComponent(newComponent);
    message.success('组件添加成功');
  };

  // 处理组件选择
  const handleComponentSelect = (component) => {
    setSelectedComponent(component);
  };

  // 递归更新组件属性
  const updateComponentPropertyRecursive = (components, componentId, propertyName, value) => {
    return components.map(component => {
      if (component.id === componentId) {
        // 更新当前组件的属性
        const updatedComp = {
          ...component,
          props: {
            ...component.props,
            [propertyName]: value
          }
        };
        return updatedComp;
      } else if (component.children && component.children.length > 0) {
        // 递归更新子组件的属性
        return {
          ...component,
          children: updateComponentPropertyRecursive(component.children, componentId, propertyName, value)
        };
      }
      return component;
    });
  };

  // 处理属性更新
  const handlePropertyChange = (propertyName, value) => {
    if (!selectedComponent) return;

    setCanvasConfig(prev => {
    
      const updatedComponents = updateComponentPropertyRecursive(prev.components, selectedComponent.id, propertyName, value);
      
      // 更新选中的组件
      const findUpdatedComponent = (components) => {
        for (const component of components) {
          if (component.id === selectedComponent.id) {
            return component;
          } else if (component.children && component.children.length > 0) {
            const found = findUpdatedComponent(component.children);
            if (found) return found;
          }
        }
        return null;
      };
      
      const updatedSelectedComponent = findUpdatedComponent(updatedComponents);
      if (updatedSelectedComponent) {
        setSelectedComponent(updatedSelectedComponent);
      }
      
      return {
        ...prev,
        components: updatedComponents
      };
    });
  };

  // 递归更新组件样式
  const updateComponentStyleRecursive = (components, componentId, styleName, value) => {
    return components.map(component => {
      if (component.id === componentId) {
        // 更新当前组件的样式
        const updatedComp = {
          ...component,
          style: {
            ...component.style,
            [styleName]: value
          }
        };
        return updatedComp;
      } else if (component.children && component.children.length > 0) {
        
        // 递归更新子组件的样式
        return {
          ...component,
          children: updateComponentStyleRecursive(component.children, componentId, styleName, value)
        };
      }
      return component;
    });
  };

  // 处理样式更新
  const handleStyleChange = (styleName, value) => {
    if (!selectedComponent) return;
    setCanvasConfig(prev => {
      const updatedComponents = updateComponentStyleRecursive(prev.components, selectedComponent.id, styleName, value);
      
      // 更新选中的组件
      const findUpdatedComponent = (components) => {
        for (const component of components) {
          if (component.id === selectedComponent.id) {
            return component;
          } else if (component.children && component.children.length > 0) {
            const found = findUpdatedComponent(component.children);
            if (found) return found;
          }
        }
        return null;
      };
      
      const updatedSelectedComponent = findUpdatedComponent(updatedComponents);
      if (updatedSelectedComponent) {
        setSelectedComponent(updatedSelectedComponent);
      }
      
      return {
        ...prev,
        components: updatedComponents
      };
    });
  };

  // 递归删除组件
  const deleteComponentRecursive = (components, componentId) => {
    let updatedComponents = components.filter(component => {
      if (component.id === componentId) {
        return false; // 删除当前组件
      } else if (component.children && component.children.length > 0) {
        // 递归删除子组件
        component.children = deleteComponentRecursive(component.children, componentId);
        return true;
      }
      return true;
    });
    return updatedComponents;
  };

  // 处理组件删除
  const handleComponentDelete = (componentId) => {
    setCanvasConfig(prev => {
      const updatedComponents = deleteComponentRecursive(prev.components, componentId);
      // 如果删除的是当前选中的组件，清除选中状态
      if (selectedComponent && selectedComponent.id === componentId) {
        setSelectedComponent(null);
      }
      return {
        ...prev,
        components: updatedComponents
      };
    });
    message.success('组件删除成功');
  };

  // 防抖函数
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // 递归更新组件树的辅助函数
  const updateComponentTree = (components, path, updateFn) => {
    if (path.length === 0) {
      return updateFn(components);
    }
    
    const index = path[0];
    const newComponents = [...components];
    const component = newComponents[index];
    
    if (path.length === 1) {
      // 到达目标层级，执行更新函数
      return updateFn(newComponents);
    } else {
      // 递归处理子组件
      const updatedChildren = updateComponentTree(
        component.children || [],
        path.slice(1),
        updateFn
      );
      newComponents[index] = {
        ...component,
        children: updatedChildren
      };
      return newComponents;
    }
  };

  // 防抖版本的组件顺序改变处理方法（支持嵌套组件）
  const debouncedComponentReorder = debounce((sourcePath, targetPath) => {
    setCanvasConfig(prev => {
      // 深拷贝组件数组，避免直接修改原对象
      let componentsCopy = JSON.parse(JSON.stringify(prev.components));
      
      // 1. 移除源组件
      let movedComponent = null;
      componentsCopy = updateComponentTree(componentsCopy, sourcePath, (components) => {
        const updated = [...components];
        movedComponent = updated.splice(sourcePath[sourcePath.length - 1], 1)[0];
        return updated;
      });
      
      // 2. 插入到目标位置
      componentsCopy = updateComponentTree(componentsCopy, targetPath, (components) => {
        const updated = [...components];
        updated.splice(targetPath[targetPath.length - 1], 0, movedComponent);
        return updated;
      });
      
      return {
        ...prev,
        components: componentsCopy
      };
    });
  }, 200);

  // 处理组件顺序改变
  const handleComponentReorder = (sourcePath, targetPath) => {
    debouncedComponentReorder(sourcePath, targetPath);
  };

  // 保存配置
  const handleSaveConfig = async (saveName, saveDescription) => {
    // 使用传入的参数或当前状态值
    const finalName = saveName || pageName;
    const finalDescription = saveDescription || pageDescription;
    
    // 如果是新页面，先填写页面信息
    if (pageId === 'new' && !finalName) {
      setPageFormVisible(true);
      return;
    }

    setLoading(true);
    try {
      // 深拷贝并清理组件配置，去除React内部属性，避免循环引用
      const cleanComponentConfig = (component) => {
        // 只保留我们需要的属性
        const { id, type, props, style, children } = component;
        
        // 递归清理子组件
        const cleanChildren = children ? children.map(cleanComponentConfig) : [];
        
        // 返回清理后的组件配置
        return {
          id,
          type,
          props: { ...props },
          style: { ...style },
          children: cleanChildren
        };
      };
      
      // 清理所有组件
      const cleanedComponents = canvasConfig.components.map(cleanComponentConfig);
      
      // 移除配置中的layout部分，只保存components
      const configToSave = {
        name: finalName,
        description: finalDescription,
        config: {
          components: cleanedComponents
        }
      };
      
      let response;
      if (pageId === 'new') {
        // 新增页面
        response = await axios.post('/api/page-configs', configToSave);
      } else {
        // 更新页面
        response = await axios.put(`/api/page-configs/${pageId}`, configToSave);
      }
      
      if (response.data.success) {
        message.success('配置保存成功');
        // 更新本地状态
        setPageName(finalName);
        setPageDescription(finalDescription);
      } else {
        message.error(response.data.message || '配置保存失败');
      }
    } catch (error) {
      console.error('保存配置失败:', error);
      message.error('配置保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 提交页面表单
  const handlePageFormSubmit = async (values) => {
    setPageFormVisible(false);
    // 直接传递最新的表单值给保存函数，避免状态更新延迟问题
    handleSaveConfig(values.name, values.description);
  };

  // 切换预览模式
  const togglePreview = () => {
    setPreviewVisible(!previewVisible);
  };

  return (
    <Layout style={{ height: '100vh' }}>
      {/* 顶部工具栏 */}
      <Header style={styles.header}>
        <div style={styles.headerTitle}>
          可视化编辑器
          {pageName && <span style={styles.pageName}>- {pageName}</span>}
        </div>
        <div style={styles.headerActions}>
          <Button 
            type="default" 
            onClick={() => navigate('/')}
            style={styles.headerButton}
          >
            返回列表
          </Button>
          <Button 
            type="default" 
            onClick={() => setPageFormVisible(true)}
            style={styles.headerButton}
          >
            编辑页面信息
          </Button>
          <Button 
            type="primary" 
            icon={<SaveOutlined />} 
            onClick={() => handleSaveConfig(pageName, pageDescription)}
            loading={loading}
            style={styles.headerButton}
          >
            保存配置
          </Button>
          {/* <Button 
            type="default" 
            icon={previewVisible ? <EyeInvisibleOutlined /> : <EyeOutlined />} 
            onClick={togglePreview}
          >
            {previewVisible ? '返回编辑' : '实时预览'}
          </Button> */}
        </div>
      </Header>

      <Layout>
        {/* 左侧 - 组件库 */}
        <Sider width={350} style={styles.sider} theme="light">
          <ComponentPalette 
            components={allComponents}
            onComponentDrop={handleComponentDrop}
          />
        </Sider>

        {/* 中间 - 组件树 */}
        <Sider width={350} style={styles.sider} theme="light" className="component-tree-sider">
          <ComponentTree
            components={canvasConfig.components}
            selectedComponent={selectedComponent}
            onComponentSelect={handleComponentSelect}
            onComponentDelete={handleComponentDelete}
            onComponentReorder={handleComponentReorder}
          />
        </Sider>

        {/* 右侧 - 画布和属性面板 */}
        <Layout>
          {/* 右侧上部分 - 画布 */}
          <Content style={styles.content}>
            {previewVisible ? (
              <PreviewPanel config={canvasConfig} />
            ) : (
              <Canvas 
                config={canvasConfig}
                selectedComponent={selectedComponent}
                onComponentSelect={handleComponentSelect}
                onComponentDrop={handleComponentDrop}
              />
            )}
          </Content>

          {/* 右侧下部分 - 属性面板 */}
          <Sider width={300} style={styles.sider} theme="light">
            <PropertyPanel 
              component={selectedComponent}
              onPropertyChange={handlePropertyChange}
              onStyleChange={handleStyleChange}
            />
          </Sider>
        </Layout>
      </Layout>
      
      {/* 页面信息表单 */}
      <Modal
        title="页面信息"
        visible={pageFormVisible}
        onCancel={() => setPageFormVisible(false)}
        footer={null}
      >
        <Form
          layout="vertical"
          initialValues={{ name: pageName, description: pageDescription }}
          onFinish={handlePageFormSubmit}
        >
          <Form.Item
            name="name"
            label="页面名称"
            rules={[{ required: true, message: '请输入页面名称' }]}
          >
            <AntInput placeholder="请输入页面名称" />
          </Form.Item>
          <Form.Item
            name="description"
            label="页面描述"
          >
            <AntInput.TextArea rows={4} placeholder="请输入页面描述" />
          </Form.Item>
          <Form.Item style={{ textAlign: 'right' }}>
            <Button type="default" onClick={() => setPageFormVisible(false)} style={{ marginRight: 8 }}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    background: '#fff',
    borderBottom: '1px solid #e8e8e8',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  pageName: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'normal',
    color: '#666',
  },
  headerActions: {
    display: 'flex',
    gap: 12,
  },
  headerButton: {
    marginRight: 8,
  },
  content: {
    padding: 24,
    background: '#f5f5f5',
    overflow: 'auto',
  },
  sider: {
    background: '#fff',
    borderRight: '1px solid #e8e8e8',
    overflow: 'auto',
    padding: 16,
  },
};

export default EditorPage;
