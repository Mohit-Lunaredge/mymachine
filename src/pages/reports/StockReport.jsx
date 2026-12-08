import { useEffect, useState } from 'react';
import { Card, Table, Tag, Spin } from 'antd';
import { reportsApi } from '../../api/client';

const StockReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getStock()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { title: 'Item Code', dataIndex: 'itemCode', key: 'itemCode', width: 120 },
    { title: 'Item Name', dataIndex: 'itemName', key: 'itemName' },
    { title: 'Category', dataIndex: 'category', key: 'category', width: 150 },
    { title: 'Current Stock', dataIndex: 'currentStock', key: 'currentStock', width: 120, align: 'right' },
    { title: 'Min Stock', dataIndex: 'minStock', key: 'minStock', width: 100, align: 'right' },
    { title: 'Max Stock', dataIndex: 'maxStock', key: 'maxStock', width: 100, align: 'right' },
    { title: 'Unit', dataIndex: 'unit', key: 'unit', width: 80 },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 120 },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => {
        const colorMap = {
          'In Stock': 'green',
          'Low Stock': 'orange',
          'Out of Stock': 'red'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      }
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Stock Report</h1>
        <p className="page-subtitle">View stock levels and inventory status</p>
      </div>
      
      <Card className="inner-card" title="Stock Report">
        <Spin spinning={loading}>
          <Table
          className="inner-table"
          columns={columns}
          dataSource={data}
          rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No stock data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default StockReport;

