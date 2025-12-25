// 组件注册表，管理所有可用组件
class ComponentRegistry {
  constructor() {
    this.components = new Map();
    this.rnComponents = new Map();
  }

  // 注册Web组件
  register(componentType, componentConfig) {
    this.components.set(componentType, componentConfig);
  }

  // 注册RN组件
  registerRNComponent(componentType, componentConfig) {
    this.rnComponents.set(componentType, componentConfig);
  }

  // 获取组件配置
  get(componentType) {
    return this.components.get(componentType) || this.rnComponents.get(componentType);
  }

  // 获取所有组件
  getAll() {
    return [...this.components.values(), ...this.rnComponents.values()];
  }

  // 检查组件是否存在
  has(componentType) {
    return this.components.has(componentType) || this.rnComponents.has(componentType);
  }

  // 获取组件类型（Web或RN）
  getComponentType(componentType) {
    if (this.components.has(componentType)) {
      return 'web';
    }
    if (this.rnComponents.has(componentType)) {
      return 'rn';
    }
    return null;
  }
}

// 导出单例实例
export default new ComponentRegistry();
