import { Card, Table, Tag } from 'antd';
import { tradingData } from '../data/mockData';

const Trading = () => {
  const columns = [
    { title: 'Transaction No.', dataIndex: 'transactionNo', key: 'transactionNo', width: 120 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
    { title: 'Type', dataIndex: 'type', key: 'type', width: 120 },
    { title: 'Party', dataIndex: 'party', key: 'party' },
    { 
      title: 'Amount (₹)', 
      dataIndex: 'amount', 
      key: 'amount', 
      width: 150,
      align: 'right',
      render: (value) => value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => {
        const colorMap = {
          'Completed': 'green',
          'Pending': 'orange',
          'Cancelled': 'red'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      }
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Trading</h1>
        <p className="page-subtitle">Manage purchase and sales transactions</p>
      </div>
      
      <Card className="inner-card" title="Trading Transactions">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={tradingData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default Trading;

