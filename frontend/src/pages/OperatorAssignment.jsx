import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

export default function OperatorAssignment() {
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [assignRes, userRes, assetRes, projRes] = await Promise.all([
        api.get('/operator-assignments'),
        api.get('/users/list').catch(() => ({ data: [] })),
        api.get('/assets').catch(() => ({ data: [] })),
        api.get('/projects').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(assignRes.data) ? assignRes.data : []);
      setUsers(Array.isArray(userRes.data) ? userRes.data : []);
      setAssets(Array.isArray(assetRes.data) ? assetRes.data : []);
      setProjects(Array.isArray(projRes.data) ? projRes.data : []);
    } catch (e) { message.error('Failed to load assignments'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      assignedFrom: record.assignedFrom ? dayjs(record.assignedFrom) : undefined,
      assignedTo: record.assignedTo ? dayjs(record.assignedTo) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.assignedFrom) payload.assignedFrom = payload.assignedFrom.format('YYYY-MM-DD');
    if (payload.assignedTo) payload.assignedTo = payload.assignedTo.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/operator-assignments/${editing.id}`, payload);
      else await api.post('/operator-assignments', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/operator-assignments/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const columns = [
    { title: 'Operator', key: 'user', render: (_, r) => r.user?.name || users.find(u => u.id === r.userId)?.name || '-',
      sorter: (a, b) => ((a.user?.name || '').localeCompare(b.user?.name || '')), width: 150 },
    { title: 'Asset', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-', width: 150 },
    { title: 'Project', key: 'project', render: (_, r) => r.project?.name || projects.find(p => p.id === r.projectId)?.name || '-', width: 150 },
    { title: 'Shift', dataIndex: 'shiftType', width: 100 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={v === 'Active' ? 'green' : v === 'Completed' ? 'blue' : 'default'}>{v || '-'}</Tag>, width: 100 },
    { title: 'From', dataIndex: 'assignedFrom', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110 },
    { title: 'To', dataIndex: 'assignedTo', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110 },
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Operator Assignment</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Assignment</Button>
        </div>
        <Table loading={loading} dataSource={data} rowKey="id" columns={columns} scroll={{ x: 1050 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} assignments` }} />
      </Card>
      <Modal title={editing ? 'Edit Assignment' : 'Add Assignment'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="userId" label="Operator" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select operator" showSearch optionFilterProp="label"
              options={users.map(u => ({ label: u.name, value: u.id }))} />
          </Form.Item>
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="projectId" label="Project">
            <Select placeholder="Select project" allowClear showSearch optionFilterProp="label"
              options={projects.map(p => ({ label: p.name, value: p.id }))} />
          </Form.Item>
          <Form.Item name="shiftType" label="Shift Type">
            <Select placeholder="Select shift" options={['Day', 'Night', 'Rotating', 'Split'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="assignedFrom" label="From"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="assignedTo" label="To"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={['Active', 'Completed', 'Pending', 'Cancelled'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
