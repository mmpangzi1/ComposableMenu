import ComponentRegistry from './ComponentRegistry';
import metadataManager from '@shared-components/MetadataManager';
import { sharedComponents } from '@shared-components';


// 组件初始化器
class ComponentInitializer {
  // 初始化所有组件
  static init() {
    console.log('Initializing components...');
    

    
    // 注册共享组件，使用MetadataManager单例实例
    metadataManager.loadMetadata();
    
    // 获取所有共享组件元数据
    const allSharedMetadata = metadataManager.getAllMetadata();
    
    allSharedMetadata.forEach(metadata => {
      const componentType = metadata.type.toLowerCase();
      // 检查是否有对应的组件实例
      if (sharedComponents[componentType]) {
        ComponentRegistry.registerRNComponent(componentType, { 
          ...metadata, 
          type: componentType,
          component: sharedComponents[componentType] // 使用实际的组件实例
        });
        console.log(`Registered shared component: ${componentType} with actual component`);
      } else {
        console.warn(`No component instance found for type: ${componentType}`);
      }
    });
    
    console.log('Component initialization completed.');
  }
  
  // 获取所有注册的组件
  static getAllComponents() {
    return ComponentRegistry.getAll();
  }
  
  // 获取组件分类
  static getComponentCategories() {
    const components = this.getAllComponents();
    const categories = new Set();
    
    components.forEach(component => {
      if (component.category) {
        categories.add(component.category);
      }
    });
    
    return Array.from(categories).sort();
  }
  
  // 根据分类获取组件
  static getComponentsByCategory(category) {
    const components = this.getAllComponents();
    return components.filter(component => component.category === category);
  }
}

export default ComponentInitializer;
