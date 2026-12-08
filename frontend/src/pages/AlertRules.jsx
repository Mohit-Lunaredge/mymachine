import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, Switch, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ThunderboltOutlined } from '@ant-design/icons';
import api from '../api/client';

const RULE_TYPES = ['geofence', 'speed', 'fuel_anomaly', 'engine_hours', 'temperature', 'vibration', 'idle_time', 'overuse'];
const SEVERITIES = ['info', 'warning', 'critical'];
const SEV_COLORS = { info: 'blue', warning: 'orange', critical: 'red' };

export default function AlertRules() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [rulesRes, assetRes] = await Promise.all([
        api.get('/alert-rules'),
        api.get('/assets').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(rulesRes.data) ? rulesRes.data : []);
      setAssets(Array.isArray(assetRes.data) ? assetRes.data : []);
    } catch (e) { message.error('Failed to load alert rules'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      conditions: record.conditions ? JSON.stringify(record.conditions, null, 2) : '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.conditions) {
      try { payload.conditions = JSON.parse(payload.conditions); } catch { message.error('Invalid JSON in conditions'); return; }
    }
    try {
      if (editing) await api.put(`/alert-rules/${editing.id}`, payload);
      else await api.post('/alert-rules', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/alert-rules/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const evaluateRules = async () => {
    try {
      await api.post('/alert-rules/evaluate');
      message.success('Rules evaluated successfully');
    } catch (e) { message.error('Failed to evaluate rules'); }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
    { title: 'Rule Type', dataIndex: 'ruleType', render: (v) => <Tag>{v}</Tag>, width: 130 },
    { title: 'Asset', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || 'Company-wide', width: 150 },
    { title: 'Severity', dataIndex: 'severity', render: (v) => <Tag color={SEV_COLORS[v] || 'default'}>{v}</Tag>, width: 100 },
    { title: 'Active', dataIndex: 'isActive', render: (v) => <Tag color={v ? 'green' : 'default'}>{v ? 'Yes' : 'No'}</Tag>, width: 80 },
    { title: 'Cooldown (min)', dataIndex: 'cooldownMinutes', width: 120 },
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Alert Rules</h1>
          <Space>
            <Button icon={<ThunderboltOutlined />} onClick={evaluateRules}>Evaluate Rules</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Rule</Button>
          </Space>
        </div>
        <Table loading={loading} dataSource={data} rowKey="id" columns={columns} scroll={{ x: 900 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} rules` }} />
      </Card>
      <Modal title={editing ? 'Edit Alert Rule' : 'Add Alert Rule'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} width={600} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="ruleType" label="Rule Type" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select type" options={RULE_TYPES.map(t => ({ label: t.replace(/_/g, ' '), value: t }))} />
          </Form.Item>
          <Form.Item name="assetId" label="Asset (leave empty for company-wide)">
            <Select placeholder="Select asset" allowClear showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="conditions" label="Conditions (JSON)">
            <Input.TextArea rows={4} placeholder='{"maxSpeed": 15, "zone": "port"}' />
          </Form.Item>
          <Form.Item name="severity" label="Severity" rules={[{ required: true, message: 'Required' }]}>
            <Select options={SEVERITIES.map(s => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked"><Switch /></Form.Item>
          <Form.Item name="cooldownMinutes" label="Cooldown (minutes)"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
