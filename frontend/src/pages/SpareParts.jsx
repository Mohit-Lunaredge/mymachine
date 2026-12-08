import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, Tag, Alert, Card, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

export default function SpareParts() {
  const [data, setData] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [filter, setFilter] = useState('');
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/vessels').then((r) => setVessels(Array.isArray(r.data) ? r.data : [])).catch(() => setVessels([]));
  }, []);

  useEffect(() => {
    load();
  }, [filter]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = filter === 'low' ? { lowStock: 'true' } : {};
      const { data: res } = await api.get('/spares', { params });
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load. Ensure server is running.');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue({
      vesselId: record.vesselId || undefined,
      code: record.code,
      name: record.name,
      unit: record.unit,
      minStock: record.minStock,
      currentStock: record.currentStock,
      location: record.location,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await api.put(`/spares/${editingRecord.id}`, values);
        message.success('Spare part updated');
      } else {
        await api.post('/spares', values);
        message.success('Spare part created');
      }
      setModalOpen(false);
      setEditingRecord(null);
      form.resetFields();
      load();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/spares/${id}`);
      message.success('Spare part deleted');
      load();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  const handleCancel = () => {
    setModalOpen(false);
    setEditingRecord(null);
    form.resetFields();
  };

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h1 style={{ margin: 0 }}>Spare Parts Inventory</h1>
          <div>
            <Select value={filter} onChange={setFilter} style={{ width: 140, marginRight: 8 }} placeholder="All">
              <Select.Option value="">All</Select.Option>
              <Select.Option value="low">Low Stock</Select.Option>
            </Select>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Spare Part</Button>
          </div>
        </div>
        {error && (
          <Alert message="Connection Issue" description={error} type="warning" showIcon closable onClose={() => setError(null)} style={{ marginBottom: 16 }} />
        )}
        <Table
        loading={loading}
        dataSource={data}
        rowKey="id"
        columns={[
          { title: 'Code', dataIndex: 'code' },
          { title: 'Name', dataIndex: 'name' },
          { title: 'Current Stock', dataIndex: 'currentStock' },
          { title: 'Min Stock', dataIndex: 'minStock' },
          { title: 'Unit', dataIndex: 'unit' },
          { title: 'Status', dataIndex: 'isLowStock', render: (v) => (v ? <Tag color="orange">Low Stock</Tag> : <Tag color="green">OK</Tag>) },
          {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm title="Delete Spare Part" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Spare Part' : 'Add Spare Part'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel}>
        <Form form={form} layout="vertical">
          <Form.Item name="vesselId" label="Vessel"><Select options={vessels.map((v) => ({ label: v.name, value: v.id }))} placeholder="Optional" allowClear /></Form.Item>
          <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="unit" label="Unit" initialValue="PCS"><Input /></Form.Item>
          <Form.Item name="minStock" label="Min Stock" initialValue={0}><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="currentStock" label="Current Stock" initialValue={0}><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="location" label="Location"><Input /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
