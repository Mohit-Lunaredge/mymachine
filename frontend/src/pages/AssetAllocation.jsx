import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

export default function AssetAllocation() {
  const [data, setData] = useState([]);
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
      const [allocRes, assetRes, projRes] = await Promise.all([
        api.get('/asset-allocations'),
        api.get('/assets').catch(() => ({ data: [] })),
        api.get('/projects').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(allocRes.data) ? allocRes.data : []);
      setAssets(Array.isArray(assetRes.data) ? assetRes.data : []);
      setProjects(Array.isArray(projRes.data) ? projRes.data : []);
    } catch (e) { message.error('Failed to load allocations'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      allocatedFrom: record.allocatedFrom ? dayjs(record.allocatedFrom) : undefined,
      allocatedTo: record.allocatedTo ? dayjs(record.allocatedTo) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.allocatedFrom) payload.allocatedFrom = payload.allocatedFrom.format('YYYY-MM-DD');
    if (payload.allocatedTo) payload.allocatedTo = payload.allocatedTo.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/asset-allocations/${editing.id}`, payload);
      else await api.post('/asset-allocations', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/asset-allocations/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const columns = [
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-',
      sorter: (a, b) => ((a.asset?.name || '').localeCompare(b.asset?.name || '')), width: 160 },
    { title: 'Project Name', key: 'project', render: (_, r) => r.project?.name || projects.find(p => p.id === r.projectId)?.name || '-', width: 160 },
    { title: 'Allocated From', dataIndex: 'allocatedFrom', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 130 },
    { title: 'Allocated To', dataIndex: 'allocatedTo', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 130 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={v === 'Active' ? 'green' : v === 'Completed' ? 'blue' : 'default'}>{v || '-'}</Tag>, width: 100 },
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Asset Allocation</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Allocation</Button>
        </div>
        <Table loading={loading} dataSource={data} rowKey="id" columns={columns} scroll={{ x: 900 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} allocations` }} />
      </Card>
      <Modal title={editing ? 'Edit Allocation' : 'Add Allocation'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="projectId" label="Project" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select project" showSearch optionFilterProp="label"
              options={projects.map(p => ({ label: p.name, value: p.id }))} />
          </Form.Item>
          <Form.Item name="allocatedFrom" label="Allocated From"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="allocatedTo" label="Allocated To"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={['Active', 'Completed', 'Pending', 'Cancelled'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
