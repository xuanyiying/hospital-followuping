import { useState } from 'react';
import { Layout, Menu, Dropdown, Button, theme, Avatar } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  FileTextOutlined,
  PhoneOutlined,
  CustomerServiceOutlined,
  HeartOutlined,
  BarChartOutlined,
  CloudServerOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  FormOutlined,
  WarningOutlined,
  MedicineBoxOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: '首页' },
  {
    key: 'patient-group',
    icon: <UserOutlined />,
    label: '患者管理',
    children: [
      { key: '/patients', label: '患者列表' },
      { key: '/patient-groups', label: '患者分组' },
    ],
  },
  {
    key: 'followup-group',
    icon: <FileTextOutlined />,
    label: '随访管理',
    children: [
      { key: '/followup-plans', label: '随访计划' },
      { key: '/followup-tasks', label: '随访任务' },
      { key: '/abnormal-tasks', icon: <WarningOutlined />, label: '异常任务' },
      { key: '/diseases', icon: <MedicineBoxOutlined />, label: '病种管理' },
    ],
  },
  {
    key: 'survey-group',
    icon: <CustomerServiceOutlined />,
    label: '满意度调查',
    children: [
      { key: '/survey-plans', label: '调查计划' },
      { key: '/survey-tasks', label: '调查任务' },
      { key: '/survey-statistics', label: '满意度统计' },
    ],
  },
  {
    key: 'form-group',
    icon: <FormOutlined />,
    label: '表单库',
    children: [
      { key: '/forms?type=FOLLOW_UP', label: '随访表单' },
      { key: '/forms?type=SURVEY', label: '满意度表单' },
    ],
  },
  { key: '/calls', icon: <PhoneOutlined />, label: '呼叫系统' },
  { key: '/health-education', icon: <HeartOutlined />, label: '健康宣教' },
  { key: '/batch-management', icon: <SendOutlined />, label: '群发管理' },
  { key: '/statistics', icon: <BarChartOutlined />, label: '统计报表' },
  { key: '/integration', icon: <CloudServerOutlined />, label: '第三方对接' },
];

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuthStore();
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();

  const getSelectedKeys = () => {
    const path = location.pathname;
    // For forms page with query params, construct the full key
    if (path === '/forms') {
      const search = location.search;
      if (search) return [`/forms${search}`];
    }
    return [path];
  };

  const getOpenKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/patients') || path.startsWith('/patient-groups')) return ['patient-group'];
    if (path.startsWith('/followup') || path === '/abnormal-tasks' || path === '/diseases') return ['followup-group'];
    if (path.startsWith('/survey')) return ['survey-group'];
    if (path.startsWith('/forms')) return ['form-group'];
    return [];
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userName = user?.realName || user?.username || localStorage.getItem('token') ? '用户' : '';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="light" width={220} style={{ boxShadow: '2px 0 8px rgba(0,0,0,0.1)' }}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: collapsed ? 14 : 18, fontWeight: 'bold', color: '#1890ff' }}>
          {collapsed ? '随访' : '随访管理系统'}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          onClick={({ key }) => {
            if (key.startsWith('/')) navigate(key);
          }}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 24px', background: colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, width: 48, height: 48 }}
          />
          <Dropdown menu={{ items: [{ key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout }] }}>
            <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar size="small" icon={<UserOutlined />} />
              <span>{userName}</span>
            </Button>
          </Dropdown>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, minHeight: 280, background: colorBgContainer, borderRadius: borderRadiusLG, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;