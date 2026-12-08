import { useEffect, useState } from 'react';
import { Card, Table, Tag, Spin } from 'antd';
import { reportsApi } from '../../../api/client';

const SalesReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getSales()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);
  const columns = [
    { title: 'Invoice No.', dataIndex: 'invoiceNo', key: 'invoiceNo', width: 150 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
    { title: 'Customer', dataIndex: 'customer', key: 'customer' },
    { 
      title: 'Amount (₹)', 
      dataIndex: 'amount', 
      key: 'amount', 
      width: 150,
      align: 'right',
      render: (value) => (value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => {
        const colorMap = {
          'Paid': 'green',
          'Pending': 'orange',
          'Overdue': 'red'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      }
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Sales Report</h1>
        <p className="page-subtitle">View sales transaction reports</p>
      </div>
      
      <Card className="inner-card" title="Sales Report">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No sales data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default SalesReport;

