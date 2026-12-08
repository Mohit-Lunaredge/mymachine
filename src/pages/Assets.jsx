import { Card, Table, Tag } from 'antd';
import { assetsListData } from '../data/mockData';

const Assets = () => {
  const columns = [
    { title: 'Asset Code', dataIndex: 'code', key: 'code', width: 120 },
    { title: 'Asset Name', dataIndex: 'name', key: 'name' },
    { title: 'Category', dataIndex: 'category', key: 'category', width: 150 },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 120 },
    { 
      title: 'Purchase Value (₹)', 
      dataIndex: 'purchaseValue', 
      key: 'purchaseValue', 
      width: 150,
      align: 'right',
      render: (value) => value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { 
      title: 'Current Value (₹)', 
      dataIndex: 'currentValue', 
      key: 'currentValue', 
      width: 150,
      align: 'right',
      render: (value) => value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 100,
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>{status}</Tag>
      )
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Assets</h1>
        <p className="page-subtitle">Manage all assets and their details</p>
      </div>
      
      <Card className="inner-card" title="Asset List">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={assetsListData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default Assets;

