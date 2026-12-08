import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card, Row, Col, Statistic, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api/client';
import dayjs from 'dayjs';

const COLORS = ['#1890ff', '#f5222d', '#fa8c16', '#52c41a', '#722ed1', '#13c2c2', '#eb2f96', '#a0d911'];
const REASONS = ['Mechanical Failure', 'Electrical Failure', 'Scheduled Maintenance', 'Weather', 'Awaiting Parts', 'Operator Unavailable', 'Inspection', 'Other'];

export default function DowntimeAnalysis() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [filterAsset, setFilterAsset] = useState(null);
  const [filterReason, setFilterReason] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [dtRes, assetRes] = await Promise.all([
        api.get('/downtime'),
        api.get('/assets').catch(() => ({ data: [] })),
      ]);
      const dtData = dtRes.data?.data || (Array.isArray(dtRes.data) ? dtRes.data : []);
      setData(dtData);
      const assetData = assetRes.data?.data || (Array.isArray(assetRes.data) ? assetRes.data : []);
      setAssets(assetData);
    } catch (e) { message.error('Failed to load downtime data'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      startTime: record.startTime ? dayjs(record.startTime) : undefined,
      endTime: record.endTime ? dayjs(record.endTime) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.startTime) payload.startTime = payload.startTime.toISOString();
    if (payload.endTime) payload.endTime = payload.endTime.toISOString();
    try {
      if (editing) await api.put(`/downtime/${editing.id}`, payload);
      else await api.post('/downtime', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/downtime/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  let filtered = data;
  if (filterAsset) filtered = filtered.filter(r => r.assetId === filterAsset);
  if (filterReason) filtered = filtered.filter(r => r.reason === filterReason);

  const totalHours = filtered.reduce((sum, r) => sum + (parseFloat(r.durationHours) || 0), 0);

  const reasonBreakdown = {};
  filtered.forEach(r => {
    const reason = r.reason || 'Unknown';
    reasonBreakdown[reason] = (reasonBreakdown[reason] || 0) + (parseFloat(r.durationHours) || 0);
  });
  const pieData = Object.entries(reasonBreakdown).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(1)) }));

  const columns = [
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-', width: 150 },
    { title: 'Reason', dataIndex: 'reason', width: 160 },
    { title: 'Start', dataIndex: 'startTime', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 160,
      sorter: (a, b) => new Date(a.startTime || 0) - new Date(b.startTime || 0) },
    { title: 'End', dataIndex: 'endTime', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 160 },
    { title: 'Duration (hrs)', dataIndex: 'durationHours', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 120 },
    { title: 'Work Order', dataIndex: 'workOrderId', render: (v) => v || '-', width: 100 },
    { title: 'Notes', dataIndex: 'notes', ellipsis: true },
    {
      title: 'Actions', key: 'actions', width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          <Popconfirm title="Delete?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
            <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ margin: 0, fontSize: 20 }}>Downtime Analysis</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Record</Button>
        </div>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Total Downtime Hours" value={totalHours.toFixed(1)} suffix="hrs" /></Card>
          </Col>
          <Col xs={24} sm={16}>
            {pieData.length > 0 && (
              <Card title="Breakdown by Reason">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            )}
          </Col>
        </Row>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Asset" allowClear style={{ width: '100%' }} value={filterAsset}
              onChange={setFilterAsset} showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Col>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Reason" allowClear style={{ width: '100%' }} value={filterReason}
              onChange={setFilterReason} options={REASONS.map(r => ({ label: r, value: r }))} />
          </Col>
        </Row>
        <Table loading={loading} dataSource={filtered} rowKey="id" columns={columns} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} records` }} />
      </Card>
      <Modal title={editing ? 'Edit Downtime' : 'Add Downtime'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="reason" label="Reason" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select reason" options={REASONS.map(r => ({ label: r, value: r }))} />
          </Form.Item>
          <Form.Item name="startTime" label="Start Time" rules={[{ required: true, message: 'Required' }]}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endTime" label="End Time"><DatePicker showTime style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="durationHours" label="Duration (hours)"><Input type="number" /></Form.Item>
          <Form.Item name="workOrderId" label="Work Order ID"><Input /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
