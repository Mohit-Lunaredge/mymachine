import { Card, Table, Tag } from 'antd';
import { toolsData } from '../data/mockData';

const Tools = () => {
  const columns = [
    { title: 'Tool Name', dataIndex: 'name', key: 'name' },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    { title: 'Last Run', dataIndex: 'lastRun', key: 'lastRun', width: 180 },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => (
        <Tag color={status === 'Available' ? 'green' : 'orange'}>{status}</Tag>
      )
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Tools</h1>
        <p className="page-subtitle">System utilities and maintenance tools</p>
      </div>
      
      <Card className="inner-card" title="Available Tools">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={toolsData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default Tools;

