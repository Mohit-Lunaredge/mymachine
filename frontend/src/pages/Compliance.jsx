import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, Tabs, Switch, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

function ChecklistsTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/compliance/checklists');
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { message.error('Failed to load checklists'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => { setEditing(record); form.setFieldsValue(record); setModalOpen(true); };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) await api.put(`/compliance/checklists/${editing.id}`, values);
      else await api.post('/compliance/checklists', values);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/compliance/checklists/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
    { title: 'Description', dataIndex: 'description', ellipsis: true },
    { title: 'Frequency', dataIndex: 'frequency', width: 120 },
    { title: 'Active', dataIndex: 'isActive', render: (v) => <Tag color={v ? 'green' : 'default'}>{v ? 'Yes' : 'No'}</Tag>, width: 80 },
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
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Checklist</Button>
      </div>
      <Table loading={loading} dataSource={data} rowKey="id" columns={columns}
        pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} checklists` }} />
      <Modal title={editing ? 'Edit Checklist' : 'Add Checklist'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="frequency" label="Frequency">
            <Select placeholder="Select frequency" options={['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annually'].map(f => ({ label: f, value: f }))} />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

function RecordsTab() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [checklists, setChecklists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [recRes, assetRes, clRes] = await Promise.all([
        api.get('/compliance/records'),
        api.get('/assets').catch(() => ({ data: [] })),
        api.get('/compliance/checklists').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(recRes.data) ? recRes.data : []);
      setAssets(Array.isArray(assetRes.data) ? assetRes.data : []);
      setChecklists(Array.isArray(clRes.data) ? clRes.data : []);
    } catch (e) { message.error('Failed to load records'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.nextDueDate) payload.nextDueDate = payload.nextDueDate.format('YYYY-MM-DD');
    try {
      await api.post('/compliance/records', payload);
      message.success('Record created');
      setModalOpen(false);
      form.resetFields();
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const STATUS_COLORS = { Completed: 'green', Pending: 'orange', Failed: 'red', Overdue: 'red' };

  const columns = [
    { title: 'Asset', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-', width: 150 },
    { title: 'Checklist', key: 'checklist', render: (_, r) => r.checklist?.name || checklists.find(c => c.id === r.checklistId)?.name || '-', width: 160 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || '-'}</Tag>, width: 100 },
    { title: 'Completed By', key: 'completedBy', render: (_, r) => r.completedBy?.name || r.completedByName || '-', width: 130 },
    { title: 'Completed At', dataIndex: 'completedAt', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 160 },
    { title: 'Next Due', dataIndex: 'nextDueDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110 },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalOpen(true); }}>Add Record</Button>
      </div>
      <Table loading={loading} dataSource={data} rowKey="id" columns={columns}
        pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} records` }} />
      <Modal title="Add Compliance Record" open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="checklistId" label="Checklist" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select checklist" options={checklists.map(c => ({ label: c.name, value: c.id }))} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Required' }]}>
            <Select options={['Completed', 'Pending', 'Failed'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="nextDueDate" label="Next Due Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default function Compliance() {
  const items = [
    { key: 'checklists', label: 'Checklists', children: <ChecklistsTab /> },
    { key: 'records', label: 'Records', children: <RecordsTab /> },
  ];

  return (
    <div>
      <Card>
        <h1 style={{ margin: '0 0 16px 0', fontSize: 20 }}>Compliance</h1>
        <Tabs items={items} />
      </Card>
    </div>
  );
}
