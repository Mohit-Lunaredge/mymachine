import { useEffect, useState } from 'react';
import { Card, Table, Spin } from 'antd';
import { reportsApi } from '../../api/client';

const Depreciation = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi.getDepreciation()
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, []);
  const columns = [
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Method', dataIndex: 'method', key: 'method', width: 150 },
    { 
      title: 'Rate (%)', 
      dataIndex: 'rate', 
      key: 'rate', 
      width: 100,
      align: 'right',
      render: (value) => `${value ?? 0}%`
    },
    { 
      title: 'Purchase Value (₹)', 
      dataIndex: 'purchaseValue', 
      key: 'purchaseValue', 
      width: 150,
      align: 'right',
      render: (value) => (value ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { 
      title: 'Depreciation (₹)', 
      dataIndex: 'depreciation', 
      key: 'depreciation', 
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
    { title: 'Fiscal Year', dataIndex: 'fiscalYear', key: 'fiscalYear', width: 120 }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Depreciation Report</h1>
        <p className="page-subtitle">View asset depreciation calculations and reports</p>
      </div>
      
      <Card className="inner-card" title="Depreciation Report">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: 'No depreciation data' }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default Depreciation;

