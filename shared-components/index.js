// 共享组件统一导出文件
// 同时支持ES模块和CommonJS模块导入

// 业务组件
export { default as StatusBar } from './StatusBar/StatusBar';
export { default as BackgroundLayer } from './BackgroundLayer/BackgroundLayer';
export { default as UserInfoSection } from './UserInfoSection/UserInfoSection';
export { default as MenuGroup } from './MenuGroup/MenuGroup';
export { default as MenuItem } from './MenuItem/MenuItem';
export { default as Container } from './Container/Container';

// 静态导入组件，用于创建组件映射
import StatusBarComponent from './StatusBar/StatusBar';
import BackgroundLayerComponent from './BackgroundLayer/BackgroundLayer';
import UserInfoSectionComponent from './UserInfoSection/UserInfoSection';
import MenuGroupComponent from './MenuGroup/MenuGroup';
import MenuItemComponent from './MenuItem/MenuItem';
import ContainerComponent from './Container/Container';

// 导入元数据管理模块
export { default as MetadataManager } from './MetadataManager';
import metadataManager from './MetadataManager';
import PlatformService from './utils/PlatformService';

// 导出所有共享组件的映射，使用小写类型名
export const sharedComponents = {
  statusbar: StatusBarComponent,
  backgroundlayer: BackgroundLayerComponent,
  userinfosection: UserInfoSectionComponent,
  menugroup: MenuGroupComponent,
  menuitem: MenuItemComponent,
  container: ContainerComponent,
};

// 导出组件元数据，从MetadataManager获取
export const sharedComponentMetadata = {
  container: metadataManager.getComponentMetadata('container'),
  statusbar: metadataManager.getComponentMetadata('statusbar'),
  backgroundlayer: metadataManager.getComponentMetadata('backgroundlayer'),
  userinfosection: metadataManager.getComponentMetadata('userinfosection'),
  menugroup: metadataManager.getComponentMetadata('menugroup'),
  menuitem: metadataManager.getComponentMetadata('menuitem'),
};
