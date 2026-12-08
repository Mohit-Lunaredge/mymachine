import { Layout } from 'antd';
import Sidebar from '../components/Sidebar';
import AlertPanel from '../components/AlertPanel';
import { Outlet } from 'react-router-dom';
import './MainLayout.css';

const { Content } = Layout;

const MainLayout = () => {
  return (
    <Layout className="main-layout">
      <Sidebar />
      <Content className="main-content">
        <Outlet />
      </Content>
      <div className="right-panel">
        <AlertPanel />
      </div>
    </Layout>
  );
};

export default MainLayout;

