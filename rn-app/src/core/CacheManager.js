/**
 * 缓存管理器
 * 实现组件复用机制，优化渲染性能
 */
class CacheManager {
  constructor() {
    // 组件实例缓存，按组件类型组织
    this.componentCache = new Map();
    // 布局实例缓存
    this.layoutCache = new Map();
    // 缓存配置
    this.config = {
      maxComponentInstances: 100,
      maxLayoutInstances: 50,
      instanceTTL: 300000, // 5分钟，单位毫秒
    };
    // 缓存使用统计
    this.stats = {
      hits: 0,
      misses: 0,
      totalRequests: 0,
    };
  }

  /**
   * 设置缓存配置
   * @param {Object} newConfig - 新的缓存配置
   */
  setConfig(newConfig) {
    this.config = {
      ...this.config,
      ...newConfig,
    };
  }

  /**
   * 获取缓存统计信息
   * @returns {Object} 统计信息
   */
  getStats() {
    return { ...this.stats };
  }

  /**
   * 清除统计信息
   */
  resetStats() {
    this.stats = {
      hits: 0,
      misses: 0,
      totalRequests: 0,
    };
  }

  /**
   * 安全地序列化对象，避免循环引用
   * @param {Object} obj - 要序列化的对象
   * @returns {string} 序列化后的字符串
   */
  safeStringify(obj) {
    try {
      // 只序列化基本类型的属性，跳过对象或函数类型的属性
      const safeObj = {};
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || value === null) {
          safeObj[key] = value;
        }
      }
      return JSON.stringify(safeObj);
    } catch (error) {
      // 如果序列化失败，返回一个基于时间戳的唯一字符串
      return Date.now().toString();
    }
  }

  /**
   * 生成组件缓存键
   * @param {string} type - 组件类型
   * @param {Object} props - 组件属性
   * @returns {string} 缓存键
   */
  generateComponentCacheKey(type, props = {}) {
    const propsString = this.safeStringify(props);
    return `${type}_${propsString}`;
  }

  /**
   * 缓存组件实例
   * @param {string} type - 组件类型
   * @param {Object} props - 组件属性
   * @param {React.Component} instance - 组件实例
   */
  cacheComponent(type, props, instance) {
    const cacheKey = this.generateComponentCacheKey(type, props);
    
    // 按组件类型获取或创建缓存
    if (!this.componentCache.has(type)) {
      this.componentCache.set(type, new Map());
    }
    
    const typeCache = this.componentCache.get(type);
    
    // 检查缓存大小限制
    if (typeCache.size >= this.config.maxComponentInstances) {
      this.evictOldestInstance(typeCache);
    }
    
    // 存储实例及元数据
    typeCache.set(cacheKey, {
      instance,
      timestamp: Date.now(),
      lastUsed: Date.now(),
    });
  }

  /**
   * 获取缓存的组件实例
   * @param {string} type - 组件类型
   * @param {Object} props - 组件属性
   * @returns {React.Component|null} 组件实例或null
   */
  getComponent(type, props = {}) {
    this.stats.totalRequests++;
    
    if (!this.componentCache.has(type)) {
      this.stats.misses++;
      return null;
    }
    
    const cacheKey = this.generateComponentCacheKey(type, props);
    const typeCache = this.componentCache.get(type);
    
    if (!typeCache.has(cacheKey)) {
      this.stats.misses++;
      return null;
    }
    
    const cachedItem = typeCache.get(cacheKey);
    
    // 检查实例是否过期
    if (Date.now() - cachedItem.timestamp > this.config.instanceTTL) {
      typeCache.delete(cacheKey);
      this.stats.misses++;
      return null;
    }
    
    // 更新最后使用时间
    cachedItem.lastUsed = Date.now();
    this.stats.hits++;
    
    return cachedItem.instance;
  }

  /**
   * 清除特定类型的组件缓存
   * @param {string} type - 组件类型
   */
  clearComponentCache(type) {
    if (type) {
      this.componentCache.delete(type);
    } else {
      this.componentCache.clear();
    }
  }

  /**
   * 缓存布局实例
   * @param {string} layoutId - 布局ID
   * @param {Object} layoutConfig - 布局配置
   * @param {React.Component} instance - 布局实例
   */
  cacheLayout(layoutId, layoutConfig, instance) {
    const cacheKey = `${layoutId}_${this.safeStringify(layoutConfig.layout)}`;
    
    // 检查缓存大小限制
    if (this.layoutCache.size >= this.config.maxLayoutInstances) {
      this.evictOldestLayout();
    }
    
    // 存储实例及元数据
    this.layoutCache.set(cacheKey, {
      instance,
      timestamp: Date.now(),
      lastUsed: Date.now(),
    });
  }

  /**
   * 获取缓存的布局实例
   * @param {string} layoutId - 布局ID
   * @param {Object} layoutConfig - 布局配置
   * @returns {React.Component|null} 布局实例或null
   */
  getLayout(layoutId, layoutConfig) {
    this.stats.totalRequests++;
    
    const cacheKey = `${layoutId}_${this.safeStringify(layoutConfig.layout)}`;
    
    if (!this.layoutCache.has(cacheKey)) {
      this.stats.misses++;
      return null;
    }
    
    const cachedItem = this.layoutCache.get(cacheKey);
    
    // 检查实例是否过期
    if (Date.now() - cachedItem.timestamp > this.config.instanceTTL) {
      this.layoutCache.delete(cacheKey);
      this.stats.misses++;
      return null;
    }
    
    // 更新最后使用时间
    cachedItem.lastUsed = Date.now();
    this.stats.hits++;
    
    return cachedItem.instance;
  }

  /**
   * 清除布局缓存
   */
  clearLayoutCache() {
    this.layoutCache.clear();
  }

  /**
   * 清除所有缓存
   */
  clearAllCache() {
    this.clearComponentCache();
    this.clearLayoutCache();
    this.resetStats();
  }

  /**
   * 移除最旧的组件实例
   * @param {Map} typeCache - 特定类型的缓存
   */
  evictOldestInstance(typeCache) {
    let oldestKey = null;
    let oldestTime = Date.now();
    
    typeCache.forEach((value, key) => {
      if (value.lastUsed < oldestTime) {
        oldestTime = value.lastUsed;
        oldestKey = key;
      }
    });
    
    if (oldestKey) {
      typeCache.delete(oldestKey);
    }
  }

  /**
   * 移除最旧的布局实例
   */
  evictOldestLayout() {
    let oldestKey = null;
    let oldestTime = Date.now();
    
    this.layoutCache.forEach((value, key) => {
      if (value.lastUsed < oldestTime) {
        oldestTime = value.lastUsed;
        oldestKey = key;
      }
    });
    
    if (oldestKey) {
      this.layoutCache.delete(oldestKey);
    }
  }

  /**
   * 清理过期缓存
   */
  cleanupExpiredCache() {
    const now = Date.now();
    
    // 清理过期组件
    this.componentCache.forEach((typeCache, type) => {
      typeCache.forEach((value, key) => {
        if (now - value.timestamp > this.config.instanceTTL) {
          typeCache.delete(key);
        }
      });
      
      // 如果缓存为空，删除整个类型缓存
      if (typeCache.size === 0) {
        this.componentCache.delete(type);
      }
    });
    
    // 清理过期布局
    this.layoutCache.forEach((value, key) => {
      if (now - value.timestamp > this.config.instanceTTL) {
        this.layoutCache.delete(key);
      }
    });
  }
}

// 导出单例实例
const cacheManager = new CacheManager();
export default cacheManager;
export { CacheManager };