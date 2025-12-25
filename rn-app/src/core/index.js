/**
 * 核心模块索引文件
 * 统一导出所有核心模块
 */

// 直接导入单例实例
import componentRegistry from './ComponentRegistry';
import ConfigParser from './ConfigParser';
import CacheManager from './CacheManager';
import ComponentRenderer from './ComponentRenderer';
import LayoutManager from './layout/LayoutManager';
import BaseLayout from './layout/BaseLayout';
import ListLayout from './layout/ListLayout';
import GridLayout from './layout/GridLayout';
import WaterfallLayout from './layout/WaterfallLayout';
import AbsoluteLayout from './layout/AbsoluteLayout';

// 导出所有模块
export { 
  componentRegistry as ComponentRegistry, 
  ConfigParser, 
  CacheManager, 
  ComponentRenderer,
  LayoutManager,
  BaseLayout,
  ListLayout,
  GridLayout,
  WaterfallLayout,
  AbsoluteLayout
};

// 导出主要API对象
const ComposableMenu = {
  ComponentRegistry: componentRegistry,
  ConfigParser,
  CacheManager,
  ComponentRenderer,
  LayoutManager,
};

// 触发热重载
export default ComposableMenu;