import { Platform } from 'react-native';

// 图片资源导入 - 使用ES模块语法，兼容Web
import iconSettingWhite from './icon_setting_white.png';
import iconMsgWhite from './icon_msg_white.png';
import iconDefaultAvatar from './icon_default_avatar.png';
import iconBackgroundLayer from './icon_background_layer.png';

// Web平台图片映射
const webImages = {
  'icon_setting_white.png': iconSettingWhite,
  'icon_msg_white.png': iconMsgWhite,
  'icon_default_avatar.png': iconDefaultAvatar,
  'icon_background_layer.png': iconBackgroundLayer,
};



console.log(Platform.OS === 'web')
// 导出适合当前平台的图片映射表供直接使用
export const Images = webImages;
