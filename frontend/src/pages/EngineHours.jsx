import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card, Row, Col, InputNumber, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

export default function EngineHours() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [filterAsset, setFilterAsset] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [ehRes, assetRes] = await Promise.all([
        api.get('/engine-hours'),
        api.get('/assets').catch(() => ({ data: [] })),
      ]);
      const ehData = ehRes.data?.data || (Array.isArray(ehRes.data) ? ehRes.data : []);
      setData(ehData);
      const assetData = assetRes.data?.data || (Array.isArray(assetRes.data) ? assetRes.data : []);
      setAssets(assetData);
    } catch (e) { message.error('Failed to load engine hours'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      recordedAt: record.recordedAt ? dayjs(record.recordedAt) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.recordedAt) payload.recordedAt = payload.recordedAt.toISOString();
    try {
      if (editing) await api.put(`/engine-hours/${editing.id}`, payload);
      else await api.post('/engine-hours', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/engine-hours/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  let filtered = data;
  if (filterAsset) filtered = filtered.filter(r => r.assetId === filterAsset);

  const columns = [
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-',
      sorter: (a, b) => ((a.asset?.name || '').localeCompare(b.asset?.name || '')), width: 160 },
    { title: 'Previous Reading', dataIndex: 'previousReading', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 140 },
    { title: 'Current Reading', dataIndex: 'currentReading', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 140 },
    { title: 'Operating Hours', dataIndex: 'operatingHours', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 130 },
    { title: 'Idle Hours', dataIndex: 'idleHours', render: (v) => v != null ? parseFloat(v).toFixed(1) : '-', width: 100 },
    { title: 'Source', dataIndex: 'source', width: 100 },
    { title: 'Recorded At', dataIndex: 'recordedAt', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 170,
      sorter: (a, b) => new Date(a.recordedAt || 0) - new Date(b.recordedAt || 0) },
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Engine Hours</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Record</Button>
        </div>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Asset" allowClear style={{ width: '100%' }} value={filterAsset} onChange={setFilterAsset}
              showSearch optionFilterProp="label" options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Col>
        </Row>
        <Table loading={loading} dataSource={filtered} rowKey="id" columns={columns} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} records` }} />
      </Card>
      <Modal title={editing ? 'Edit Engine Hours' : 'Log Engine Hours'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="previousReading" label="Previous Reading"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="currentReading" label="Current Reading" rules={[{ required: true, message: 'Required' }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="operatingHours" label="Operating Hours"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="idleHours" label="Idle Hours"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="source" label="Source"><Input placeholder="e.g. manual, sensor, iot" /></Form.Item>
          <Form.Item name="recordedAt" label="Recorded At"><DatePicker showTime style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
