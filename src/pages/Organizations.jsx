import { Card, Table } from 'antd';
import './Organizations.css';

const Organizations = () => {
  // Example data for organizations page
  const organizationsData = [
    {
      id: 1,
      name: 'Main Company',
      type: 'Company',
      location: 'Mumbai',
      status: 'Active'
    },
    {
      id: 2,
      name: 'Branch Office',
      type: 'Branch',
      location: 'Delhi',
      status: 'Active'
    }
  ];

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    { title: 'Status', dataIndex: 'status', key: 'status' }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Organizations</h1>
        <p className="page-subtitle">Manage your organization structure</p>
      </div>
      
      <Card className="inner-card" title="Organization List">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={organizationsData}
          rowKey="id"
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default Organizations;

