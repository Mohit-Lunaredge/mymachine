import { useEffect, useState } from 'react';
import { Card, Table, Tag, Spin } from 'antd';
import { reportsApi } from '../../api/client';

const PeoplesReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getPeoples()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);
  const columns = [
    { title: 'Employee Code', dataIndex: 'employeeCode', key: 'employeeCode', width: 120 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Department', dataIndex: 'department', key: 'department', width: 150 },
    { title: 'Designation', dataIndex: 'designation', key: 'designation', width: 150 },
    { title: 'Branch', dataIndex: 'branch', key: 'branch', width: 120 },
    { title: 'Join Date', dataIndex: 'joinDate', key: 'joinDate', width: 120 },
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
        <h1 className="page-title">Peoples Report</h1>
        <p className="page-subtitle">View employee information and details</p>
      </div>
      
      <Card className="inner-card" title="Peoples Report">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No employee data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default PeoplesReport;

