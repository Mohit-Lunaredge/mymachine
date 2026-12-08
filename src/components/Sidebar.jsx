import { useState, useEffect } from 'react';
import { Menu } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  AppstoreOutlined,
  UserOutlined,
  SwapOutlined,
  TagsOutlined,
  BarChartOutlined,
  ToolOutlined,
  ToolFilled
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openKeys, setOpenKeys] = useState([]);

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: 'organizations',
      icon: <BankOutlined />,
      label: 'Organizations',
      children: [
        { key: '/organizations/currency', label: 'Currency' },
        { key: '/organizations/financial-year', label: 'Financial Year' },
        { key: '/organizations/country', label: 'Country' },
        { key: '/organizations/state', label: 'State' },
        { key: '/organizations/city', label: 'City' },
        { key: '/organizations/location', label: 'Location' },
        { key: '/organizations/company', label: 'Company' },
        { key: '/organizations/branch', label: 'Branch' },
        { key: '/organizations/department', label: 'Department' },
        { key: '/organizations/designation', label: 'Designation' },
        { key: '/organizations/account-header', label: 'Account Header' },
      ],
    },
    {
      key: 'master',
      icon: <AppstoreOutlined />,
      label: 'Master',
      children: [
        { key: '/master/customer', label: 'Customer' },
        { key: '/master/vendor', label: 'Vendor' },
        { key: '/master/general', label: 'General' },
        { key: '/master/unit', label: 'Unit' },
        { key: '/master/terms', label: 'Terms' },
        { key: '/master/tax', label: 'Tax' },
        { key: '/master/hsn-code', label: 'HSN Code' },
        { key: '/master/category', label: 'Category' },
        { key: '/master/products', label: 'Products' },
        { key: '/master/price-list', label: 'Price List' },
        { key: '/master/asset-parameter', label: 'Asset Parameter' },
        { key: '/master/asset-parameter-details', label: 'Asset Parameter Details' },
        { key: '/master/income-tax-act', label: 'Income Tax Act' },
        { key: '/master/company-act', label: 'Company Act' },
      ],
    },
    {
      key: 'people',
      icon: <UserOutlined />,
      label: 'People',
      children: [
        { key: '/people/employees', label: 'Employees' },
        { key: '/people/attendance', label: 'Attendance' },
        { key: '/people/leaves', label: 'Leaves' },
        { key: '/people/payroll', label: 'Payroll' },
      ],
    },
    {
      key: 'trading',
      icon: <SwapOutlined />,
      label: 'Trading',
      children: [
        { key: '/trading/hire-asset', label: 'Hire Asset' },
        { key: '/trading/hire-asset-assign', label: 'Hire Asset Assign' },
        { key: '/trading/hire-asset-transfer', label: 'Hire Asset Transfer' },
        { key: '/trading/hire-asset-return', label: 'Hire Asset Return' },
        { key: '/trading/asset-in', label: 'Asset In' },
        { key: '/trading/asset-out', label: 'Asset Out' },
      ],
    },
    {
      key: 'assets',
      icon: <TagsOutlined />,
      label: 'Assets',
      children: [
        { key: '/assets/asset-master', label: 'Asset Master' },
        { key: '/assets/asset-list', label: 'Asset List' },
        { key: '/assets/asset-assign', label: 'Asset Assign' },
        { key: '/assets/asset-transfer', label: 'Asset Transfer' },
        { key: '/assets/asset-return', label: 'Asset Return' },
        { key: '/assets/asset-audit', label: 'Asset Audit' },
        { key: '/assets/asset-service', label: 'Asset Service' },
        { key: '/assets/daily-equipment-log', label: 'Daily Equipment Log' },
        { key: '/assets/fuel-consumption', label: 'Fuel Consumption Record' },
      ],
    },
    {
      key: 'reports',
      icon: <BarChartOutlined />,
      label: 'Reports',
      children: [
        {
          key: 'reports-trading',
          label: 'Trading',
          children: [
            { key: '/reports/trading/purchase', label: 'Purchase Report' },
            { key: '/reports/trading/sales', label: 'Sales Report' },
            { key: '/reports/trading/invoice', label: 'Invoice Report' },
          ],
        },
        { key: '/reports/stock-report', label: 'Stock Report' },
        { key: '/reports/asset-report', label: 'Asset Report' },
        { key: '/reports/depreciation', label: 'Depreciation' },
        { key: '/reports/peoples-report', label: 'Peoples Report' },
      ],
    },
    {
      key: 'maintenance',
      icon: <ToolFilled />,
      label: 'Maintenance',
      children: [
        { key: '/assets/maintenance', label: 'Maintenance Tasks' },
      ],
    },
    {
      key: 'tools',
      icon: <ToolOutlined />,
      label: 'Tools',
      children: [
        { key: '/tools/today-rate', label: 'Today Rate' },
        { key: '/tools/configuration', label: 'Configuration' },
        { key: '/tools/master-setting', label: 'Master Setting' },
      ],
    },
  ];

  const handleMenuClick = ({ key }) => {
    if (key.startsWith('/')) {
      navigate(key);
    }
  };

  const getSelectedKeys = () => {
    const path = location.pathname;
    if (path === '/dashboard' || path === '/') {
      return ['/dashboard'];
    }
    return [path];
  };

  useEffect(() => {
    const path = location.pathname;
    const keys = [];
    if (path.startsWith('/organizations')) {
      keys.push('organizations');
    }
    if (path.startsWith('/master')) {
      keys.push('master');
    }
    if (path.startsWith('/people')) {
      keys.push('people');
    }
    if (path.startsWith('/trading')) {
      keys.push('trading');
    }
    if (path.startsWith('/assets')) {
      keys.push('assets');
      if (path.startsWith('/assets/maintenance')) {
        keys.push('maintenance');
      }
    }
    if (path.startsWith('/reports')) {
      keys.push('reports');
      if (path.startsWith('/reports/trading')) {
        keys.push('reports-trading');
      }
    }
    if (path.startsWith('/assets/maintenance')) {
      keys.push('maintenance');
    }
    if (path.startsWith('/tools')) {
      keys.push('tools');
    }
    setOpenKeys(keys);
  }, [location.pathname]);

  const onOpenChange = (keys) => {
    setOpenKeys(keys);
  };

  return (
    <div className="sidebar-container">
      <div className="sidebar-logo">
        <img 
          src="https://www.meka.com/img/logo/logo.png" 
          alt="MEKA Logo" 
          className="logo-image"
          onError={(e) => {
            // Fallback to text if image fails to load
            e.target.style.display = 'none';
            e.target.parentElement.innerHTML = '<span class="logo-text">MEKA</span>';
          }}
        />
      </div>
      <div className="sidebar-menu-wrapper">
      <Menu
        mode="inline"
        selectedKeys={getSelectedKeys()}
          openKeys={openKeys}
          onOpenChange={onOpenChange}
        items={menuItems}
        onClick={handleMenuClick}
        className="sidebar-menu"
      />
      </div>
    </div>
  );
};

export default Sidebar;

