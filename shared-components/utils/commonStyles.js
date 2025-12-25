// 通用样式属性配置
// 定义所有组件通用的样式属性

// 样式类型枚举
export const STYLE_TYPES = {
  MARGIN: 'margin',
  PADDING: 'padding',
  BACKGROUND: 'background',
  BORDER: 'border',
  POSITION: 'position',
  DIMENSION: 'dimension',
  FLEX: 'flex',
  TYPOGRAPHY: 'typography'
};

// 通用样式属性定义
export const commonStyleProperties = [
  // 定位相关
  {
    name: 'position',
    type: 'string',
    description: '定位类型',
    defaultValue: 'relative',
    enum: ['relative', 'absolute', 'fixed', 'sticky'],
    category: STYLE_TYPES.POSITION
  },
  {
    name: 'top',
    type: 'number',
    description: '距离顶部的距离',
    defaultValue: null,
    category: STYLE_TYPES.POSITION
  },
  {
    name: 'bottom',
    type: 'number',
    description: '距离底部的距离',
    defaultValue: null,
    category: STYLE_TYPES.POSITION
  },
  {
    name: 'left',
    type: 'number',
    description: '距离左侧的距离',
    defaultValue: null,
    category: STYLE_TYPES.POSITION
  },
  {
    name: 'right',
    type: 'number',
    description: '距离右侧的距离',
    defaultValue: null,
    category: STYLE_TYPES.POSITION
  },
  {
    name: 'zIndex',
    type: 'number',
    description: 'z-index层级',
    defaultValue: null,
    category: STYLE_TYPES.POSITION
  },
  
  // 尺寸相关
  {
    name: 'width',
    type: 'string',
    description: '宽度，支持px、%等单位',
    defaultValue: '100%',
    category: STYLE_TYPES.DIMENSION
  },
  {
    name: 'height',
    type: 'string',
    description: '高度，支持px、%等单位',
    defaultValue: null,
    category: STYLE_TYPES.DIMENSION
  },
  
  // Margin相关
  {
    name: 'margin',
    type: 'number',
    description: '外边距',
    defaultValue: null,
    category: STYLE_TYPES.MARGIN
  },
  {
    name: 'marginTop',
    type: 'number',
    description: '上边距',
    defaultValue: null,
    category: STYLE_TYPES.MARGIN
  },
  {
    name: 'marginBottom',
    type: 'number',
    description: '下边距',
    defaultValue: null,
    category: STYLE_TYPES.MARGIN
  },
  {
    name: 'marginLeft',
    type: 'number',
    description: '左边距',
    defaultValue: null,
    category: STYLE_TYPES.MARGIN
  },
  {
    name: 'marginRight',
    type: 'number',
    description: '右边距',
    defaultValue: null,
    category: STYLE_TYPES.MARGIN
  },
  
  // Padding相关
  {
    name: 'padding',
    type: 'number',
    description: '内边距',
    defaultValue: null,
    category: STYLE_TYPES.PADDING
  },
  {
    name: 'paddingTop',
    type: 'number',
    description: '上边距',
    defaultValue: null,
    category: STYLE_TYPES.PADDING
  },
  {
    name: 'paddingBottom',
    type: 'number',
    description: '下边距',
    defaultValue: null,
    category: STYLE_TYPES.PADDING
  },
  {
    name: 'paddingLeft',
    type: 'number',
    description: '左边距',
    defaultValue: null,
    category: STYLE_TYPES.PADDING
  },
  {
    name: 'paddingRight',
    type: 'number',
    description: '右边距',
    defaultValue: null,
    category: STYLE_TYPES.PADDING
  },
  
  // Background相关
  {
    name: 'backgroundColor',
    type: 'string',
    description: '背景颜色',
    defaultValue: null,
    category: STYLE_TYPES.BACKGROUND
  },
  {
    name: 'backgroundImage',
    type: 'string',
    description: '背景图片URL',
    defaultValue: null,
    category: STYLE_TYPES.BACKGROUND
  },
  
  // Border相关
  {
    name: 'borderRadius',
    type: 'number',
    description: '边框圆角',
    defaultValue: null,
    category: STYLE_TYPES.BORDER
  },
  {
    name: 'borderWidth',
    type: 'number',
    description: '边框宽度',
    defaultValue: null,
    category: STYLE_TYPES.BORDER
  },
  {
    name: 'borderColor',
    type: 'string',
    description: '边框颜色',
    defaultValue: null,
    category: STYLE_TYPES.BORDER
  },
  
  // Flex相关
  {
    name: 'flex',
    type: 'number',
    description: 'Flex值',
    defaultValue: null,
    category: STYLE_TYPES.FLEX
  },
  {
    name: 'flexDirection',
    type: 'string',
    description: 'Flex方向',
    defaultValue: 'column',
    enum: ['row', 'column', 'row-reverse', 'column-reverse'],
    category: STYLE_TYPES.FLEX
  },
  {
    name: 'justifyContent',
    type: 'string',
    description: '主轴对齐方式',
    defaultValue: 'flex-start',
    enum: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
    category: STYLE_TYPES.FLEX
  },
  {
    name: 'alignItems',
    type: 'string',
    description: '交叉轴对齐方式',
    defaultValue: 'flex-start',
    enum: ['flex-start', 'center', 'flex-end', 'stretch', 'baseline'],
    category: STYLE_TYPES.FLEX
  }
];

// 获取通用样式属性
export const getCommonStyleProperties = () => {
  return commonStyleProperties;
};

// 根据类型获取样式属性
export const getStylePropertiesByCategory = (category) => {
  return commonStyleProperties.filter(prop => prop.category === category);
};

// 根据名称获取样式属性
export const getStylePropertyByName = (name) => {
  return commonStyleProperties.find(prop => prop.name === name);
};

// 检查是否是通用样式属性
export const isCommonStyleProperty = (name) => {
  return commonStyleProperties.some(prop => prop.name === name);
};

// 合并样式属性
export const mergeStyleProperties = (componentStyleProps, commonStyleProps = []) => {
  return [...componentStyleProps, ...commonStyleProps];
};
