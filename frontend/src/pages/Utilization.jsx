import React, { useState, useEffect } from 'react';
import { Table, Select, message, Card, Row, Col, Statistic, DatePicker } from 'antd';
import { DashboardOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function Utilization() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterAsset, setFilterAsset] = useState(null);
  const [filterDates, setFilterDates] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [assetRes, summRes] = await Promise.all([
        api.get('/assets').catch(() => ({ data: [] })),
        api.get('/utilization/summary').catch(() => ({ data: {} })),
      ]);
      const assetData = assetRes.data?.data || (Array.isArray(assetRes.data) ? assetRes.data : []);
      setAssets(assetData);
      const summArr = Array.isArray(summRes.data) ? summRes.data : [];
      const agg = { averageUtilization: 0, totalOperatingHours: 0, totalIdleHours: 0, totalDownHours: 0 };
      if (summArr.length > 0) {
        let totalUtil = 0;
        for (const s of summArr) {
          totalUtil += parseFloat(s.avgUtilization || 0);
          agg.totalOperatingHours += parseFloat(s.totalOperatingHours || 0);
          agg.totalDownHours += parseFloat(s.totalDownHours || 0);
        }
        agg.averageUtilization = (totalUtil / summArr.length).toFixed(1);
      }
      setSummary(agg);
    } catch (e) { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (filterAsset) {
      loadAssetData(filterAsset);
    } else {
      loadAllData();
    }
  }, [filterAsset]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/utilization');
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { setData([]); }
    finally { setLoading(false); }
  };

  const loadAssetData = async (assetId) => {
    setLoading(true);
    try {
      const res = await api.get(`/utilization/${assetId}`);
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { setData([]); }
    finally { setLoading(false); }
  };

  let filtered = data;
  if (filterDates) {
    const [start, end] = filterDates;
    filtered = filtered.filter(r => {
      const d = dayjs(r.date);
      return d.isAfter(start.startOf('day')) && d.isBefore(end.endOf('day'));
    });
  }

  const columns = [
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-',
      sorter: (a, b) => ((a.asset?.name || '').localeCompare(b.asset?.name || '')), width: 160 },
    { title: 'Date', dataIndex: 'date', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110,
      sorter: (a, b) => new Date(a.date || 0) - new Date(b.date || 0) },
    { title: 'Operating Hours', dataIndex: 'operatingHours', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 130 },
    { title: 'Idle Hours', dataIndex: 'idleHours', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 100 },
    { title: 'Down Hours', dataIndex: 'downHours', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 100 },
    { title: 'Utilization %', dataIndex: 'utilizationPercent', render: (v) => v != null ? `${parseFloat(v).toFixed(1)}%` : '-', width: 120,
      sorter: (a, b) => (a.utilizationPercent || 0) - (b.utilizationPercent || 0) },
    { title: 'Fuel Consumed', dataIndex: 'fuelConsumed', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 120 },
  ];

  return (
    <div>
      <Card>
        <h1 style={{ margin: '0 0 16px 0', fontSize: 20 }}>Utilization</h1>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Fleet Avg Utilization" value={summary.averageUtilization || 0} suffix="%" precision={1} prefix={<DashboardOutlined />} /></Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Total Operating Hours" value={summary.totalOperatingHours || 0} precision={0} /></Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Total Idle Hours" value={summary.totalIdleHours || 0} precision={0} /></Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Total Down Hours" value={summary.totalDownHours || 0} precision={0} /></Card>
          </Col>
        </Row>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Asset" allowClear style={{ width: '100%' }} value={filterAsset}
              onChange={setFilterAsset} showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Col>
          <Col xs={24} sm={8}>
            <RangePicker style={{ width: '100%' }} onChange={setFilterDates} />
          </Col>
        </Row>
        <Table loading={loading} dataSource={filtered} rowKey={(r) => r.id || `${r.assetId}-${r.date}`}
          columns={columns} scroll={{ x: 900 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} records` }} />
      </Card>
    </div>
  );
}
