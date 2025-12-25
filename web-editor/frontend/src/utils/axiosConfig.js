import axios from 'axios';

// 创建axios实例
const axiosInstance = axios.create({
  // 统一设置baseURL
  baseURL: 'http://localhost:7001'
});

export default axiosInstance;