import { useEffect, useState } from 'react';
import { Card, Table, Tag, Spin } from 'antd';
import { reportsApi } from '../../api/client';

const AssetReport = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getAsset()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Category', dataIndex: 'category', key: 'category', width: 150 },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 120 },
    { 
      title: 'Purchase Value (₹)', 
      dataIndex: 'purchaseValue', 
      key: 'purchaseValue', 
      width: 150,
      align: 'right',
      render: (value) => (value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { 
      title: 'Current Value (₹)', 
      dataIndex: 'currentValue', 
      key: 'currentValue', 
      width: 150,
      align: 'right',
      render: (value) => (value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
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
        <h1 className="page-title">Asset Report</h1>
        <p className="page-subtitle">View comprehensive asset information</p>
      </div>
      
      <Card className="inner-card" title="Asset Report">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No asset data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default AssetReport;

