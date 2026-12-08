import { useEffect, useState } from 'react';
import { Card, Table, Tag, Spin } from 'antd';
import { reportsApi } from '../../../api/client';

const PurchaseReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getPurchase()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);
  const columns = [
    { title: 'Invoice No.', dataIndex: 'invoiceNo', key: 'invoiceNo', width: 150 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
    { title: 'Vendor', dataIndex: 'vendor', key: 'vendor' },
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
        <h1 className="page-title">Purchase Report</h1>
        <p className="page-subtitle">View purchase transaction reports</p>
      </div>
      
      <Card className="inner-card" title="Purchase Report">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No purchase data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default PurchaseReport;

