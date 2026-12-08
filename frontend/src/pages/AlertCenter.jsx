import React, { useState, useEffect } from 'react';
import { Table, Button, message, Space, Tag, Card, Row, Col, Statistic } from 'antd';
import { AlertOutlined, WarningOutlined, InfoCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import api from '../api/client';

const SEV_COLORS = { info: 'blue', warning: 'orange', critical: 'red' };
const STATUS_COLORS = { active: 'red', acknowledged: 'orange', resolved: 'green' };

export default function AlertCenter() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/alerts');
      const alertData = res.data?.data || (Array.isArray(res.data) ? res.data : []);
      setData(alertData);
    } catch (e) { message.error('Failed to load alerts'); }
    finally { setLoading(false); }
  };

  const acknowledge = async (id) => {
    try {
      await api.put(`/alerts/${id}/acknowledge`);
      message.success('Alert acknowledged');
      load();
    } catch (e) { message.error('Failed to acknowledge'); }
  };

  const resolve = async (id) => {
    try {
      await api.put(`/alerts/${id}/resolve`);
      message.success('Alert resolved');
      load();
    } catch (e) { message.error('Failed to resolve'); }
  };

  const activeCount = data.filter(a => a.status === 'active').length;
  const criticalCount = data.filter(a => a.severity === 'critical' && a.status === 'active').length;
  const warningCount = data.filter(a => a.severity === 'warning' && a.status === 'active').length;
  const infoCount = data.filter(a => a.severity === 'info' && a.status === 'active').length;

  const columns = [
    { title: 'Type', dataIndex: 'type', width: 120 },
    { title: 'Title', dataIndex: 'title', sorter: (a, b) => (a.title || '').localeCompare(b.title || '') },
    { title: 'Message', dataIndex: 'message', ellipsis: true },
    { title: 'Severity', dataIndex: 'severity', render: (v) => <Tag color={SEV_COLORS[v] || 'default'}>{v}</Tag>, width: 100,
      filters: [{ text: 'Info', value: 'info' }, { text: 'Warning', value: 'warning' }, { text: 'Critical', value: 'critical' }],
      onFilter: (value, record) => record.severity === value },
    { title: 'Asset', key: 'asset', render: (_, r) => r.asset?.name || '-', width: 130 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v}</Tag>, width: 120,
      filters: [{ text: 'Active', value: 'active' }, { text: 'Acknowledged', value: 'acknowledged' }, { text: 'Resolved', value: 'resolved' }],
      onFilter: (value, record) => record.status === value },
    { title: 'Created', dataIndex: 'createdAt', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 170,
      sorter: (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0), defaultSortOrder: 'descend' },
    {
      title: 'Actions', key: 'actions', width: 200,
      render: (_, record) => (
        <Space>
          {record.status === 'active' && (
            <Button type="link" onClick={() => acknowledge(record.id)}>Acknowledge</Button>
          )}
          {(record.status === 'active' || record.status === 'acknowledged') && (
            <Button type="link" onClick={() => resolve(record.id)}>Resolve</Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <h1 style={{ margin: '0 0 16px 0', fontSize: 20 }}>Alert Center</h1>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Active Alerts" value={activeCount} prefix={<AlertOutlined />} valueStyle={{ color: '#cf1322' }} /></Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Critical" value={criticalCount} prefix={<WarningOutlined />} valueStyle={{ color: '#cf1322' }} /></Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Warning" value={warningCount} prefix={<WarningOutlined />} valueStyle={{ color: '#fa8c16' }} /></Card>
          </Col>
          <Col xs={24} sm={6}>
            <Card><Statistic title="Info" value={infoCount} prefix={<InfoCircleOutlined />} valueStyle={{ color: '#1890ff' }} /></Card>
          </Col>
        </Row>
        <Table loading={loading} dataSource={data} rowKey="id" columns={columns} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} alerts` }} />
      </Card>
    </div>
  );
}
