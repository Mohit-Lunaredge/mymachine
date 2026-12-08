import { Card, Table, Tag } from 'antd';
import { reportsData } from '../data/mockData';

const Reports = () => {
  const columns = [
    { title: 'Report Name', dataIndex: 'name', key: 'name' },
    { title: 'Type', dataIndex: 'type', key: 'type', width: 120 },
    { title: 'Frequency', dataIndex: 'frequency', key: 'frequency', width: 120 },
    { title: 'Last Generated', dataIndex: 'lastGenerated', key: 'lastGenerated', width: 130 },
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
        <h1 className="page-title">Reports</h1>
        <p className="page-subtitle">View and manage system reports</p>
      </div>
      
      <Card className="inner-card" title="Available Reports">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={reportsData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default Reports;

