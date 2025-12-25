import React from 'react';
import { StyleSheet, ScrollView, RefreshControl, ActivityIndicator, Text, View } from 'react-native';
import ComponentRenderer from '../../core/ComponentRenderer';

class MyPageComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      refreshing: false,
      loading: true,
      error: null,
      pageConfig: null,
      lastRefreshTime: Date.now()
    };
  }

  // 获取配置数据
  fetchConfig = async () => {
    try {
      this.setState({ loading: true, error: null });
      
      console.log('开始获取配置...');
      // 从后端服务获取配置，页面id是1766113554104
      const response = await fetch('http://192.168.20.14:7001/api/page-configs/1766130106709');
      
      console.log('响应状态:', response.status);
      console.log('响应头:', response.headers);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      
      // 获取响应文本，添加调试
      const responseText = await response.text();
      console.log('响应文本:', responseText);

      // 尝试解析JSON
      const data = JSON.parse(responseText);
      console.log('解析后的JSON数据:', data);
      
      if (data.success) {
        this.setState({ 
          pageConfig: data.data, 
          lastRefreshTime: Date.now(),
          loading: false 
        });
      } else {
        throw new Error(data.message || '获取配置失败');
      }
    } catch (error) {
      console.error('获取配置失败:', error);
      console.error('错误堆栈:', error.stack);
      this.setState({ 
        error: error.message,
        loading: false 
      });
    }
  };

  // 组件挂载时获取配置
  componentDidMount() {
    this.fetchConfig();
  }

  // 下拉刷新处理函数
  onRefresh = async () => {
    try {
      this.setState({ refreshing: true, error: null });
      
      // 重新获取配置
      await this.fetchConfig();
      
      this.setState({ refreshing: false });
    } catch (error) {
      console.error('刷新失败:', error);
      this.setState({ refreshing: false });
    }
  };

  render() {
    const { loading, error, pageConfig, lastRefreshTime } = this.state;

    // 加载状态
    if (loading && !this.state.refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#30C48B" />
          <Text style={styles.loadingText}>加载配置中...</Text>
        </View>
      );
    }

    // 错误状态
    if (error) {
      return (
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={this.onRefresh}
              colors={['#30C48B']}
              tintColor={'#30C48B'}
            />
          }
          contentContainerStyle={styles.scrollViewContent}
        >
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>错误：{error}</Text>
            <Text style={styles.errorSubText}>请下拉刷新重试</Text>
          </View>
        </ScrollView>
      );
    }

    // 使用从后端获取的配置，或者默认配置
    const menuConfig = pageConfig?.config?.menuConfig || {
      groups: []
    };

    // 页面布局配置，使用从后端获取的组件配置
    let renderedContent;
    
    // 检查是否有components数组（新格式）
    if (pageConfig?.config?.components && Array.isArray(pageConfig.config.components)) {
      // 新格式：components数组，使用renderComponents方法渲染所有组件
      renderedContent = ComponentRenderer.renderComponents(pageConfig.config.components);
    } 

    // 添加ScrollView包裹，实现下拉刷新
    return (
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={this.state.refreshing}
            onRefresh={this.onRefresh}
            colors={['#30C48B']}
            tintColor={'#30C48B'}
          />
        }
        contentContainerStyle={styles.scrollViewContent}
      >
        {renderedContent}
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: '#f6f6f6'
  },
  scrollView: {
    flex: 1,
    width: "100%"
  },
  scrollViewContent: {
    minHeight: "100%"
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: 232,
    zIndex: 0
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'transparent'
  },
  navbar: {
    position: 'absolute',
    top: 44,
    left: 0,
    right: 0,
    height: 88
  },
  userInfo: {
    marginTop: 132,
    alignItems: 'center',
    zIndex: 10
  },
  cardGrid: {
    marginTop: 30,
    paddingHorizontal: 16,
    zIndex: 10
  },
  menuSection: {
    marginTop: 30,
    paddingHorizontal: 16,
    marginBottom: 20,
    zIndex: 10
  },
  // 加载状态样式
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f6f6f6'
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666666'
  },
  // 错误状态样式
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200
  },
  errorText: {
    fontSize: 16,
    color: '#FF6B6B',
    marginBottom: 8,
    textAlign: 'center'
  },
  errorSubText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center'
  }
});

export default MyPageComponent;
