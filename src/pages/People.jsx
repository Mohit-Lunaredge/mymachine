import { Card, Table, Tag } from 'antd';
import { peopleData } from '../data/mockData';

const People = () => {
  const columns = [
    { title: 'Employee Code', dataIndex: 'code', key: 'code', width: 120 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Designation', dataIndex: 'designation', key: 'designation', width: 150 },
    { title: 'Department', dataIndex: 'department', key: 'department', width: 150 },
    { title: 'Branch', dataIndex: 'branch', key: 'branch', width: 150 },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', width: 130 },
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
        <h1 className="page-title">People</h1>
        <p className="page-subtitle">Manage employees and staff</p>
      </div>
      
      <Card className="inner-card" title="Employee List">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={peopleData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default People;

