import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

// 导入图片资源管理模块
import {   Images } from '../assets/index';
// 导入平台服务管理模块
import platformService from '../utils/PlatformService';


class UserInfoSection extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoggedIn: false,
      userInfo: null,
      displayName: '138****0000',
      maxLength: 11
    };
  }

 async componentDidMount() {
    await platformService.initialize();
    // 查询当前用户信息
    this.getCurrentUserInfo();
  }

  // 检查字符串是否为空
  isEmpty = (str) => {
    return !str || str.trim().length === 0;
  };

  // 手机号脱敏处理，保留前3后4位
  hideMobileWithStar = (mobile) => {
    if (!mobile || mobile.length < 7) {
      return mobile;
    }
    return mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  };

  // 头像点击事件处理函数
  handleAvatarPress = () => {
    // 获取Router服务
    const router = platformService.getRouter();
    if (!router || !router.navigate) {
      console.error('Router is not available');
      return;
    }
    
    // 根据登录状态跳转到不同页面
    if (!this.state.isLoggedIn) {
      // 未登录，跳转到登录页面
      router.navigate('LoginPage');
    } else {
      // 已登录，跳转到用户中心页面
      router.navigate('UserCenterPage');
    }
  };


  // 立即登录点击事件处理函数
  handleLoginPress = () => {
    // 获取Router服务
    const router = platformService.getRouter();
    if (!router || !router.navigate) {
      console.error('Router is not available');
      return;
    }
    
    router.navigate('LoginPage');
  };

  // 消息按钮点击事件处理函数
  handleMessagePress = () => {
    // 获取Router服务
    const router = platformService.getRouter();
    if (!router || !router.navigate) {
      console.error('Router is not available');
      return;
    }
    
    // 根据登录状态跳转到不同页面
    if (!this.state.isLoggedIn) {
      // 未登录，跳转到登录页面
      router.navigate('LoginPage');
    } else {
      // 已登录，跳转到消息类型页面
      router.navigate('MessagePage');
    }
  };

  // 设置按钮点击事件处理函数
  handleSettingPress = () => {
    // 获取Router服务
    const router = platformService.getRouter();
    if (!router || !router.navigate) {
      console.error('Router is not available');
      return;
    }
    
    router.navigate('SettingPage');
  };

  // 获取当前用户信息
  getCurrentUserInfo = async () => {
    try {
      // 使用平台服务获取UserService
      const userService = platformService.getUserService();
      console.log("userService22:", userService)
      if (!userService || !userService.getCurrentUser) {
        console.error('UserService is not available');
        return;
      }
      
      // 使用UserService查询用户信息
      const result = await userService.getCurrentUser();
      console.log("userinfo result:" + JSON.stringify(result))
      
      if (result && result.success && result.userInfo) {
        const userInfo = result.userInfo;
        // 处理用户名称显示逻辑
        let displayName = '';
        let maxLength = 11;

        if (this.isEmpty(userInfo.nick_name)) {
          // 没有昵称，显示脱敏手机号
          displayName = this.hideMobileWithStar(userInfo.mobile_phone || userInfo.phone);
          maxLength = 11;
        } else {
          // 有昵称，显示昵称
          displayName = userInfo.nick_name;
          maxLength = 5;
        }

        // 用户已登录，更新状态
        this.setState({
          isLoggedIn: true,
          userInfo: userInfo,
          displayName: displayName,
          maxLength: maxLength,
        });
      } else {
        // 用户未登录
        this.setState({
          isLoggedIn: false,
          userInfo: null
        });
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
      this.setState({
        isLoggedIn: false,
        userInfo: null
      });
    }
  };

  render() {
    // 获取外部传递的样式配置
    const {
      containerStyle,
      showAvatar,
    } = this.props;
    
    const {
      isLoggedIn,
      displayName,
      userInfo 
    } = this.state;

    return (
      <View style={[styles.container, containerStyle]}>
        {/* 背景View - 个人中心标题栏 */}
        <View style={styles.headerContainer}>
          {/* 个人中心标题 */}
          <Text style={styles.titleText}>个人中心</Text>
          {/*icon 居右*/}
          <View style={styles.iconContainer}>
            {/* 消息按钮 */}
            <TouchableOpacity onPress={this.handleMessagePress} activeOpacity={0.7}>
              <Image
                style={styles.msgIcon}
                source={Images['icon_msg_white.png']} // 消息图标
              />
            </TouchableOpacity>

            {/* 设置图标容器 */}
            <TouchableOpacity onPress={this.handleSettingPress} activeOpacity={0.7} style={styles.settingIconContainer}>
              <Image
                style={styles.settingIcon}
                source={Images['icon_setting_white.png']} // 设置图标
              />
              {/* 消息红点 */}
              <View style={[styles.notificationDot, { display: 'none' }]} />
            </TouchableOpacity>
          </View>
        </View>

        {!isLoggedIn ? (
          /* 未登录状态 */
          <View style={styles.loginContainer}>
            <TouchableOpacity style={styles.loginBg} onPress={this.handleLoginPress} activeOpacity={0.7}>
              <Text style={styles.loginButtonText}>立即登录</Text>
            </TouchableOpacity>
            {/* 显示用户头像 */}
            {showAvatar && (
              <TouchableOpacity style={styles.avatarContainer} onPress={this.handleAvatarPress} activeOpacity={0.7}>
                <Image
                  style={styles.avatarImage}
                  source={Images['icon_default_avatar.png']} // 占位符图标
                />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          /* 已登录状态 */
          <View style={styles.userInfoContainer}>
            <View style={styles.userInfoBg} >
              <Text
                style={styles.userName}
                numberOfLines={1}
                ellipsizeMode="tail"
                adjustsFontSizeToFit={true}
              >{displayName}</Text>
            
            </View>

            {/* 用户头像 */}
            {/* 显示用户头像 */}
            {showAvatar && (
              <TouchableOpacity style={styles.avatarContainer} onPress={this.handleAvatarPress} activeOpacity={0.7}>
                <Image
                  style={styles.avatarImage}
                    source={userInfo.avatar ? { uri: userInfo.avatar } : Images.iconDefaultAvatar} // 占位符图标
                />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  // 容器样式
  container: {
    width: '100%',
    alignItems: 'center',
    marginTop: 0, // 减少顶部间距
    marginBottom: 32,
  },

  // 头部容器样式
  headerContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    position: 'relative',
    zIndex: 1
  },
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 29,
    marginLeft: 'auto' // 确保iconContainer完全居右
  },

  // 标题文本样式
  titleText: {
    fontSize: 17,
    color: '#fff',
    position: 'absolute',
    top: 29,
    left: 0,
    right: 0,
    textAlign: 'center'
  },



  // 设置图标样式
  settingIcon: {
    width: 24,
    height: 24,
  },

  // 消息图标样式
  msgIcon: {
    width: 24,
    height: 24,
    marginRight: 15,
  },

  // 设置图标容器样式
  settingIconContainer: {
    position: 'relative',
    marginRight: 12
  },

  // 消息红点样式
  notificationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'red',
    position: 'absolute',
    right: 10, // 相对于设置图标容器的位置
    top: -2 // 相对于设置图标容器的位置
  },

  // 未登录状态容器
  loginContainer: {
    width: 145,
    height: 46,
    position: 'relative',
    marginTop: 30 // 调整位置，与已登录状态一致
  },

  // 未登录背景
  loginBg: {
    width: 145,
    height: 40,
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    top: 3,
    backgroundColor: '#30C48B',
    borderRadius: 20,
  },

  // 已登录背景
  userInfoBg: {
    width: 145,
    height: 40,
    position: 'absolute',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingLeft: 14,
    top: 3,
    backgroundColor: '#30C48B',
    borderRadius: 20,
  },

  // 登录按钮文本
  loginButtonText: {
    fontSize: 12,
    color: '#FFE5E5',
    fontWeight: '600',
    marginRight: 8
  },

  // 头像容器（未登录状态）
  avatarContainer: {
    width: 46,
    height: 46,
    position: 'absolute',
    right: 0,
    justifyContent: 'center',
    alignItems: 'center'
  },
  // 头像图片（未登录状态）
  avatarImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },


  // 已登录状态容器
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 145,
    height: 46,
    position: 'relative',
    marginTop: 30 // 调整位置，与已登录状态一致
  },

  // 用户名文本
  userName: {
    fontSize: 13,
    color: '#FFE5E5',
    marginBottom: 3
  },



});

export default UserInfoSection;