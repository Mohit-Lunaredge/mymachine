import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Table, Tag, Statistic, Select, Spin, Empty, Alert } from 'antd';
import {
  ClockCircleOutlined,
  WarningOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  GlobalOutlined,
  ToolOutlined,
  FormOutlined,
} from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../api/client';

const COLORS = ['#1890ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1'];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [vesselId, setVesselId] = useState('');

  useEffect(() => {
    load();
  }, [vesselId]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = vesselId ? { vesselId } : {};
      const [analytics, vessels] = await Promise.all([
        api.get('/dashboard/analytics', { params }),
        api.get('/vessels'),
      ]);
      setData({ ...analytics.data, vessels: vessels.data || [] });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load dashboard. Ensure backend is running on port 5000.');
      setData({
        stats: { upcomingCount: 0, overdueCount: 0, lowStockCount: 0 },
        upcoming: [],
        overdue: [],
        lowStock: [],
        recentWorkOrders: [],
        vessels: [],
        workOrderStatusDistribution: [],
        completionByMonth: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const stats = data?.stats || {};
  const upcoming = data?.upcoming || [];
  const overdue = data?.overdue || [];
  const lowStock = data?.lowStock || [];
  const recentWorkOrders = data?.recentWorkOrders || [];
  const vessels = data?.vessels || [];
  const workOrderStatusDistribution = data?.workOrderStatusDistribution || [];
  const completionByMonth = data?.completionByMonth || [];

  const woStatusData = workOrderStatusDistribution.map((s) => ({
    name: s.status || 'Unknown',
    value: s._count?.status ?? s._count?._all ?? (typeof s._count === 'object' ? Object.values(s._count)[0] : 0) ?? 0,
  })).filter((d) => d.value > 0);

  const completionData = [...completionByMonth].sort((a, b) => String(a.month).localeCompare(String(b.month))).slice(-6);
  const hasData = vessels.length > 0 || recentWorkOrders.length > 0 || overdue.length > 0 || lowStock.length > 0;

  if (loading && !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <Spin size="large" tip="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Dashboard</h1>
        <Select
          placeholder="All Vessels"
          allowClear
          style={{ width: 200 }}
          value={vesselId || undefined}
          onChange={(v) => setVesselId(v || '')}
          options={vessels.map((v) => ({ label: v.name, value: String(v.id) }))}
        />
      </div>

      {error && (
        <Alert
          message="Connection Issue"
          description={error}
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 24 }}
        />
      )}

      {!hasData && !loading && (
        <Card style={{ marginBottom: 24, background: 'linear-gradient(135deg, #f0f5ff 0%, #e6f7ff 100%)' }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <span>
                No fleet data yet. Run <code>npm run db:seed</code> in the backend folder to populate sample data.
              </span>
            }
          >
            <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Card size="small" style={{ minWidth: 140 }}><Statistic title="Vessels" value={0} prefix={<GlobalOutlined />} /></Card>
              <Card size="small" style={{ minWidth: 140 }}><Statistic title="Equipment" value={0} prefix={<ToolOutlined />} /></Card>
              <Card size="small" style={{ minWidth: 140 }}><Statistic title="Work Orders" value={0} prefix={<FormOutlined />} /></Card>
            </div>
          </Empty>
        </Card>
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Upcoming Maintenance"
              value={stats.upcomingCount ?? 0}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Overdue"
              value={stats.overdueCount ?? 0}
              prefix={<WarningOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={stats.overdueCount > 0 ? { color: '#ff4d4f' } : {}}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Low Stock Alerts"
              value={stats.lowStockCount ?? 0}
              prefix={<InboxOutlined style={{ color: '#faad14' }} />}
              valueStyle={stats.lowStockCount > 0 ? { color: '#faad14' } : {}}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Completed (Month)"
              value={completionData.reduce((a, c) => a + (c.count || 0), 0)}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Maintenance Completion by Month" loading={loading}>
            {completionData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={completionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1890ff" name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Empty description="No completion data" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Work Order Status" loading={loading}>
            {woStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={woStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {woStatusData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Empty description="No work orders yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Upcoming Maintenance" extra={upcoming.length > 0 && <Tag color="blue">{upcoming.length}</Tag>}>
            <Table
              dataSource={upcoming}
              rowKey="id"
              size="small"
              pagination={false}
              locale={{ emptyText: 'No upcoming maintenance' }}
              columns={[
                { title: 'Component', dataIndex: ['component', 'name'], render: (v) => v || '-' },
                { title: 'Job', dataIndex: ['maintenanceJob', 'name'], render: (v) => v || '-' },
                { title: 'Due', dataIndex: 'nextDueAt', render: (v) => (v ? new Date(v).toLocaleDateString() : '-') },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Overdue Maintenance" extra={overdue.length > 0 && <Tag color="error">{overdue.length}</Tag>}>
            <Table
              dataSource={overdue}
              rowKey="id"
              size="small"
              pagination={false}
              locale={{ emptyText: 'No overdue maintenance' }}
              columns={[
                { title: 'Component', dataIndex: ['component', 'name'], render: (v) => v || '-' },
                { title: 'Job', dataIndex: ['maintenanceJob', 'name'], render: (v) => v || '-' },
                { title: 'Due', dataIndex: 'nextDueAt', render: (v) => (v ? new Date(v).toLocaleDateString() : '-') },
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Recent Work Orders">
            <Table
              dataSource={recentWorkOrders}
              rowKey="id"
              size="small"
              pagination={false}
              locale={{ emptyText: 'No work orders' }}
              columns={[
                { title: 'WO#', dataIndex: 'woNumber' },
                { title: 'Vessel', dataIndex: ['vessel', 'name'], render: (v) => v || '-' },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  render: (v) => (
                    <Tag color={v === 'Completed' ? 'green' : v === 'In Progress' ? 'blue' : 'default'}>{v || '-'}</Tag>
                  ),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="Low Stock Alerts">
            <Table
              dataSource={lowStock}
              rowKey="id"
              size="small"
              pagination={false}
              locale={{ emptyText: 'No low stock items' }}
              columns={[
                { title: 'Code', dataIndex: 'code' },
                { title: 'Name', dataIndex: 'name' },
                { title: 'Current', dataIndex: 'currentStock' },
                { title: 'Min', dataIndex: 'minStock' },
                { title: 'Unit', dataIndex: 'unit' },
              ]}
            />
          </Card>
        </Col>
      </Row>

      {vessels.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24}>
            <Card title="Fleet Overview">
              <Row gutter={[16, 16]}>
                {vessels.map((v) => (
                  <Col xs={24} sm={12} md={8} lg={6} key={v.id}>
                    <Card size="small" style={{ background: '#fafafa' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <GlobalOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{v.name}</div>
                          <div style={{ fontSize: 12, color: '#666' }}>IMO: {v.imoNumber || '-'} {v.vesselType?.name && <Tag>{v.vesselType.name}</Tag>}</div>
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
}
