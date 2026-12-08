import { useEffect, useState } from 'react';
import { Card, Table, Tag, Spin } from 'antd';
import { reportsApi } from '../../../api/client';

const InvoiceReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getInvoice()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);
  const columns = [
    { title: 'Invoice No.', dataIndex: 'invoiceNo', key: 'invoiceNo', width: 150 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
    { title: 'Party', dataIndex: 'party', key: 'party' },
    { title: 'Type', dataIndex: 'type', key: 'type', width: 120 },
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
        <h1 className="page-title">Invoice Report</h1>
        <p className="page-subtitle">View purchase and sales invoice reports</p>
      </div>
      
      <Card className="inner-card" title="Invoice Report">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No invoice data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default InvoiceReport;

