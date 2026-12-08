import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, DatePicker, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const STATUS_COLORS = { Active: 'green', Completed: 'blue', OnHold: 'orange', Cancelled: 'red' };

export default function Projects() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { message.error('Failed to load projects'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      startDate: record.startDate ? dayjs(record.startDate) : undefined,
      endDate: record.endDate ? dayjs(record.endDate) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.startDate) payload.startDate = payload.startDate.format('YYYY-MM-DD');
    if (payload.endDate) payload.endDate = payload.endDate.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/projects/${editing.id}`, payload);
      else await api.post('/projects', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const columns = [
    { title: 'Code', dataIndex: 'code', sorter: (a, b) => (a.code || '').localeCompare(b.code || ''), width: 100 },
    { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
    { title: 'Client', dataIndex: 'clientName', width: 150 },
    { title: 'Location', dataIndex: 'location', width: 150 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || 'Active'}</Tag>, width: 110 },
    { title: 'Start Date', dataIndex: 'startDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110 },
    { title: 'End Date', dataIndex: 'endDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110 },
    { title: 'Budget', dataIndex: 'budget', render: (v) => v ? `$${parseFloat(v).toLocaleString()}` : '-', width: 120 },
    {
      title: 'Actions', key: 'actions', width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          <Popconfirm title="Delete project?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Projects</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Project</Button>
        </div>
        <Table loading={loading} dataSource={data} rowKey="id" columns={columns} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} projects` }} />
      </Card>
      <Modal title={editing ? 'Edit Project' : 'Add Project'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} width={600} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="code" label="Code" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="clientName" label="Client Name"><Input /></Form.Item>
          <Form.Item name="location" label="Location"><Input /></Form.Item>
          <Form.Item name="startDate" label="Start Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="endDate" label="End Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={['Active', 'Completed', 'OnHold', 'Cancelled'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="budget" label="Budget"><InputNumber style={{ width: '100%' }} prefix="$" /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
