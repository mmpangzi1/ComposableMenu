import componentRegistry from '../core/ComponentRegistry';
import componentConfigManager from '../core/ComponentConfigManager';

// 导出业务组件
export { default as MyPageComponent } from './business/MyPageComponent';

// 导出所有组件配置
const getComponentConfigs = () => {
  // 导入共享组件
  const { sharedComponentMetadata } = require('shared-components');

  return sharedComponentMetadata;
};


// 获取所有组件类型映射
export const getAllComponents = () => {
  // 导入共享组件
  const { sharedComponents } = require('shared-components');
  
  return sharedComponents;
};


// 注册所有组件
export const registerAllComponents = () => {
  // 注册项目自定义组件
  const components = getAllComponents();
  const configs = getComponentConfigs();
  
  // 注册组件类与配置的关联
  Object.entries(components).forEach(([type, component]) => {
    console.log(`注册组件类型: ${type}`);
    console.log(configs)
    const config = configs[type];
    if (config) {
      componentConfigManager.registerComponentConfig(type, component, config);
    }
  });
  // 将所有组件注册到组件注册中心
  componentConfigManager.registerAllComponents();
  
  console.log('所有组件已通过配置文件注册');
};



export const ComponentRegistry = componentRegistry;
export const ComponentConfigManager = componentConfigManager;
