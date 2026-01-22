import { Layout, Menu, Button, Avatar, Dropdown, Tag, message } from 'antd';
import { UserOutlined, HomeOutlined, LogoutOutlined, AppstoreOutlined, SwapOutlined, VideoCameraOutlined, BarChartOutlined } from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

const { Header, Content, Sider } = Layout;

const MainLayout = () => {
  const { user, currentRole, logout, switchRole, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleSwitchRole = async () => {
    const newRole = currentRole === 'HR' ? 'CANDIDATE' : 'HR';
    try {
      await switchRole(newRole);
      message.success(`已切换为${newRole === 'HR' ? 'HR' : '候选人'}身份`);
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      const err = error as { message?: string };
      message.error(err.message || '切换身份失败');
    }
  };

  // 根据当前身份显示不同菜单
  const hrMenuItems = [
    {
      key: '/dashboard',
      icon: <HomeOutlined />,
      label: '首页',
    },
    {
      key: '/dashboard/positions',
      icon: <AppstoreOutlined />,
      label: '岗位管理',
    },
    {
      key: '/dashboard/interviews',
      icon: <VideoCameraOutlined />,
      label: '面试管理',
    },
    {
      key: '/dashboard/statistics',
      icon: <BarChartOutlined />,
      label: '数据统计',
    },
  ];

  const candidateMenuItems = [
    {
      key: '/dashboard',
      icon: <HomeOutlined />,
      label: '首页',
    },
    {
      key: '/dashboard/my-interviews',
      icon: <VideoCameraOutlined />,
      label: '我的面试',
    },
  ];

  const menuItems = currentRole === 'HR' ? hrMenuItems : candidateMenuItems;

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息',
    },
    {
      key: 'switch',
      icon: <SwapOutlined />,
      label: `切换为${currentRole === 'HR' ? '候选人' : 'HR'}`,
      onClick: handleSwitchRole,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light" collapsible>
        <div style={{ 
          height: 64, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <h2 style={{ margin: 0, color: '#1890ff', fontSize: 16 }}>AI智能面试</h2>
        </div>
        <Menu 
          mode="inline" 
          selectedKeys={[location.pathname]} 
          items={menuItems} 
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ 
          background: '#fff', 
          padding: '0 24px', 
          display: 'flex', 
          justifyContent: 'flex-end', 
          alignItems: 'center',
          gap: 16,
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
        }}>
          <Tag color={currentRole === 'HR' ? 'blue' : 'green'}>
            {currentRole === 'HR' ? 'HR 模式' : '候选人模式'}
          </Tag>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button type="text" loading={isLoading} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar icon={<UserOutlined />} src={user?.avatar} />
              <span>{user?.username}</span>
            </Button>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, padding: 24, background: '#fff', borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
