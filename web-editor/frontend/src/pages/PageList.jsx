import React, { useState, useEffect } from 'react';
import { Layout, Button, Input, Table, Modal, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import axios from '../utils/axiosConfig';
import { useNavigate } from 'react-router-dom';

const { Header, Content } = Layout;

const PageList = () => {
  // 页面列表状态
  const [pageList, setPageList] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [pageLoading, setPageLoading] = useState(false);
  const navigate = useNavigate();

  // 获取页面列表
  const fetchPageList = async () => {
    setPageLoading(true);
    try {
      const response = await axios.get('/api/page-configs');
      if (response.data.success) {
        setPageList(response.data.data || []);
      }
    } catch (error) {
      console.error('获取页面列表失败:', error);
      message.error('获取页面列表失败');
    } finally {
      setPageLoading(false);
    }
  };

  // 组件挂载时获取页面列表
  useEffect(() => {
    fetchPageList();
  }, []);

  // 过滤后的页面列表
  const filteredPageList = pageList.filter(page => {
    if (!searchKeyword) return true;
    const keyword = searchKeyword.toLowerCase();
    return (
      page.name.toLowerCase().includes(keyword) ||
      page.description.toLowerCase().includes(keyword)
    );
  });

  // 页面列表列定义
  const pageColumns = [
    {
      title: '页面名称',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <strong>{text}</strong>
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text) => new Date(text).toLocaleString()
    },
    {
      title: '更新时间',
      dataIndex: 'updatedAt',
      key: 'updatedAt',
      render: (text) => new Date(text).toLocaleString()
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <div>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={(e) => {
              e.stopPropagation(); // 阻止事件冒泡
              handleEditPage(record);
            }}
            style={{ marginRight: 8 }}
          >
            编辑
          </Button>
          <Button 
            type="link" 
            icon={<DeleteOutlined />} 
            onClick={(e) => {
              e.stopPropagation(); // 阻止事件冒泡
              handleDeletePage(record);
            }}
            danger
          >
            删除
          </Button>
        </div>
      )
    }
  ];

  // 新增页面
  const handleAddPage = () => {
    navigate('/editor/new');
  };

  // 编辑页面
  const handleEditPage = (record) => {
    navigate(`/editor/${record.id}`);
  };

  // 删除页面
  const handleDeletePage = (record) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除页面"${record.name}"吗？`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await axios.delete(`/api/page-configs/${record.id}`);
          if (response.data.success) {
            message.success('页面删除成功');
            fetchPageList();
          }
        } catch (error) {
          console.error('删除页面失败:', error);
          message.error('删除页面失败');
        }
      }
    });
  };

  return (
    <Layout style={{ height: '100vh' }}>
      <Header style={styles.header}>
        <div style={styles.headerTitle}>页面管理</div>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={handleAddPage}
        >
          新增页面
        </Button>
      </Header>

      <Content style={styles.content}>
        <div style={styles.container}>
          <div style={styles.searchBox}>
            <Input 
              placeholder="搜索页面" 
              prefix={<SearchOutlined />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
            />
          </div>
          <div style={styles.tableContainer}>
            <Table 
              columns={pageColumns} 
              dataSource={filteredPageList}
              rowKey="id"
              loading={pageLoading}
              pagination={{ pageSize: 10 }}
              onRow={(record) => ({
                onClick: () => handleEditPage(record)
              })}
            />
          </div>
        </div>
      </Content>
    </Layout>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    background: '#fff',
    borderBottom: '1px solid #e8e8e8',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    background: '#f5f5f5',
    overflow: 'auto',
  },
  container: {
    padding: 24,
    maxWidth: 1200,
    margin: '0 auto',
    width: '100%',
  },
  searchBox: {
    marginBottom: 16,
  },
  tableContainer: {
    background: '#fff',
    borderRadius: 4,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)',
    overflow: 'hidden',
  }
};

export default PageList;
