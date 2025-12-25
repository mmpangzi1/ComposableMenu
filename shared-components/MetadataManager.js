// 元数据管理模块，负责加载和管理组件元数据

// 引入通用样式属性配置
import { commonStyleProperties, isCommonStyleProperty } from './utils/commonStyles';

// 静态导入所有配置文件
import containerMetadata from './Container/container.config.json';
import statusbarMetadata from './StatusBar/statusbar.config.json';
import backgroundlayerMetadata from './BackgroundLayer/backgroundlayer.config.json';
import userinfosectionMetadata from './UserInfoSection/userinfosection.config.json';
import menugroupMetadata from './MenuGroup/menuGroup.config.json';
import menuitemMetadata from './MenuItem/menuItem.config.json';

// 组件元数据，从JSON文件中加载
const componentMetadata = {};

// 支持的组件类型列表
const supportedComponents = ['container', 'statusbar', 'backgroundlayer', 'userinfosection', 'menugroup', 'menuitem'];

// 将导入的元数据存储到对象中
const metadataImports = {
  container: containerMetadata,
  statusbar: statusbarMetadata,
  backgroundlayer: backgroundlayerMetadata,
  userinfosection: userinfosectionMetadata,
  menugroup: menugroupMetadata,
  menuitem: menuitemMetadata
};

// 处理每个组件的元数据
for (const componentType of supportedComponents) {
  try {
    console.log(`Loading metadata for ${componentType}`);
    const metadata = metadataImports[componentType];
    componentMetadata[componentType] = metadata;
    console.log(`${componentType} metadata loaded from ${componentType}.config.json`);
  } catch (error) {
    console.warn(`Failed to load ${componentType} metadata:`, error.message);
    // 如果加载失败，使用默认元数据
    componentMetadata[componentType] = {
      id: componentType,
      type: componentType,
      category: "业务组件",
      description: `${componentType}组件`,
      properties: [],
      styles: [],
      version: "1.0.0"
    };
    console.log(`Using default metadata for ${componentType}`);
  }
}

class MetadataManager {
  constructor() {
    this.metadataMap = new Map();
    this.isLoaded = false;
  }

  // 加载所有组件元数据
  loadMetadata() {
    try {
      // 将元数据添加到映射中
      Object.values(componentMetadata).forEach(metadata => {
        this.metadataMap.set(metadata.type, metadata);
      });

      this.isLoaded = true;
      console.log('All component metadata loaded successfully');
    } catch (error) {
      console.error('Failed to load component metadata:', error);
      throw error;
    }
  }

  // 获取所有组件元数据
  getAllMetadata() {
    if (!this.isLoaded) {
      this.loadMetadata();
    }
    return Array.from(this.metadataMap.values());
  }

  // 根据类型获取组件元数据
  getComponentMetadata(componentType) {
    if (!this.isLoaded) {
      this.loadMetadata();
    }
    return this.metadataMap.get(componentType);
  }

  // 获取组件属性定义
  getComponentProperties(componentType) {
    const metadata = this.getComponentMetadata(componentType);
    // 直接返回JSON中定义的properties，如果没有则返回空数组
    return metadata && metadata.properties ? metadata.properties : [];
  }

  // 获取组件样式属性定义
  getComponentStyleProperties(componentType) {
    const metadata = this.getComponentMetadata(componentType);
    
    // 创建样式属性映射，确保组件特定样式属性覆盖通用样式属性
    const stylePropsMap = new Map();
    
    // 首先添加通用样式属性
    commonStyleProperties.forEach(prop => {
      stylePropsMap.set(prop.name, prop);
    });
    
    // 如果JSON中直接定义了styles，用组件特定样式属性覆盖通用样式属性
    if (metadata && metadata.styles) {
      metadata.styles.forEach(style => {
        stylePropsMap.set(style.name, style);
      });
    }
    // 兼容旧版配置：如果JSON中只有properties，则过滤出样式属性并覆盖通用样式属性
    else if (metadata && metadata.properties) {
      const componentStyleProps = metadata.properties.filter(prop => isCommonStyleProperty(prop.name));
      componentStyleProps.forEach(prop => {
        stylePropsMap.set(prop.name, prop);
      });
    }
    console.log('Component style properties:', Array.from(stylePropsMap.values()));
    // 将映射转换为数组返回
    return Array.from(stylePropsMap.values());
  }

  // 获取组件默认样式
  getComponentDefaultStyles(componentType) {
    const metadata = this.getComponentMetadata(componentType);
    const defaultStyles = {};
    
    // 1. 首先加载通用样式默认值
    commonStyleProperties.forEach(styleProp => {
      if (styleProp.defaultValue !== undefined && styleProp.defaultValue !== null) {
        defaultStyles[styleProp.name] = styleProp.defaultValue;
      }
    });
    
    // 2. 然后用组件JSON中直接定义的styles覆盖通用样式默认值
    if (metadata && metadata.styles) {
      metadata.styles.forEach(style => {
        if (style.defaultValue !== undefined && style.defaultValue !== null) {
          defaultStyles[style.name] = style.defaultValue;
        }
      });
    } 
    // 3. 兼容旧版配置：处理properties中的样式属性，覆盖通用样式默认值
    else if (metadata && metadata.properties) {
      metadata.properties.forEach(prop => {
        if (isCommonStyleProperty(prop.name) && prop.defaultValue !== null) {
          defaultStyles[prop.name] = prop.defaultValue;
        }
      });
    }
    
    return defaultStyles;
  }

  // 检查组件是否存在
  hasComponent(componentType) {
    if (!this.isLoaded) {
      this.loadMetadata();
    }
    return this.metadataMap.has(componentType);
  }

  // 获取组件类型列表
  getComponentTypes() {
    if (!this.isLoaded) {
      this.loadMetadata();
    }
    return Array.from(this.metadataMap.keys());
  }

  // 根据组件类型获取默认属性值
  getDefaultProperties(componentType) {
    const properties = this.getComponentProperties(componentType);
    const defaultProps = {};
    
    properties.forEach(prop => {
      defaultProps[prop.name] = prop.defaultValue;
    });
    
    return defaultProps;
  }

  // 根据组件类型获取组件描述
  getComponentDescription(componentType) {
    const metadata = this.getComponentMetadata(componentType);
    return metadata ? metadata.description : '';
  }

  // 根据组件类型获取组件分类
  getComponentCategory(componentType) {
    const metadata = this.getComponentMetadata(componentType);
    return metadata ? metadata.category : '未分类';
  }

  // 获取特定类型的组件列表
  getComponentsByCategory(category) {
    const allMetadata = this.getAllMetadata();
    return allMetadata.filter(metadata => metadata.category === category);
  }
}

// 导出单例实例
const metadataManager = new MetadataManager();

// ES模块导出
export default metadataManager;
export { metadataManager };