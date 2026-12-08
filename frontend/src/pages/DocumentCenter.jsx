import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, DatePicker, InputNumber, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const STATUS_COLORS = { Active: 'green', Expired: 'red', Archived: 'default' };

export default function DocumentCenter() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const [filterStatus, setFilterStatus] = useState(null);
  const [filterEntityType, setFilterEntityType] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/documents');
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { message.error('Failed to load documents'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      expiryDate: record.expiryDate ? dayjs(record.expiryDate) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.expiryDate) payload.expiryDate = payload.expiryDate.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/documents/${editing.id}`, payload);
      else await api.post('/documents', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/documents/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  let filtered = data;
  if (filterStatus) filtered = filtered.filter(r => r.status === filterStatus);
  if (filterEntityType) filtered = filtered.filter(r => r.entityType === filterEntityType);

  const entityTypes = [...new Set(data.map(d => d.entityType).filter(Boolean))];

  const columns = [
    { title: 'Title', dataIndex: 'title', sorter: (a, b) => (a.title || '').localeCompare(b.title || '') },
    { title: 'Type', dataIndex: 'type', width: 120 },
    { title: 'Entity Type', dataIndex: 'entityType', width: 120 },
    { title: 'Entity', key: 'entity', render: (_, r) => r.entityName || r.entityId || '-', width: 130 },
    { title: 'Expiry Date', dataIndex: 'expiryDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110,
      sorter: (a, b) => new Date(a.expiryDate || 0) - new Date(b.expiryDate || 0) },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || '-'}</Tag>, width: 100 },
    { title: 'Reminder Days', dataIndex: 'reminderDaysBefore', width: 120 },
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Document Center</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Document</Button>
        </div>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Status" allowClear style={{ width: '100%' }} value={filterStatus}
              onChange={setFilterStatus} options={Object.keys(STATUS_COLORS).map(s => ({ label: s, value: s }))} />
          </Col>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Entity Type" allowClear style={{ width: '100%' }} value={filterEntityType}
              onChange={setFilterEntityType} options={entityTypes.map(t => ({ label: t, value: t }))} />
          </Col>
        </Row>
        <Table loading={loading} dataSource={filtered} rowKey="id" columns={columns} scroll={{ x: 1000 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} documents` }} />
      </Card>
      <Modal title={editing ? 'Edit Document' : 'Add Document'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="type" label="Document Type"><Input placeholder="e.g. Certificate, Manual, Report" /></Form.Item>
          <Form.Item name="entityType" label="Entity Type">
            <Select placeholder="Select entity type" allowClear
              options={['Asset', 'Vessel', 'Company', 'Project', 'Employee'].map(t => ({ label: t, value: t }))} />
          </Form.Item>
          <Form.Item name="entityId" label="Entity ID"><Input /></Form.Item>
          <Form.Item name="expiryDate" label="Expiry Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="reminderDaysBefore" label="Reminder Days Before Expiry"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="filePath" label="File Path"><Input placeholder="/path/to/document" /></Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={['Active', 'Expired', 'Archived'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
