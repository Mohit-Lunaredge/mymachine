import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Alert, Card, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

export default function MaintenanceJobs() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await api.get('/jobs');
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load.');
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
      code: record.code,
      name: record.name,
      category: record.category,
      estimatedHours: record.estimatedHours ? parseFloat(record.estimatedHours) : undefined,
      description: record.description,
      procedures: record.procedures,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await api.put(`/jobs/${editingRecord.id}`, values);
        message.success('Job updated');
      } else {
        await api.post('/jobs', values);
        message.success('Job created');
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
      await api.delete(`/jobs/${id}`);
      message.success('Job deleted');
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
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
          <h1 style={{ margin: 0 }}>Maintenance Job Library</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Job</Button>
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
          { title: 'Category', dataIndex: 'category' },
          { title: 'Est. Hours', dataIndex: 'estimatedHours' },
          { title: 'Components', dataIndex: ['_count', 'components'], render: (_, r) => r._count?.components ?? 0 },
          {
            title: 'Actions', key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm title="Delete Job" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Maintenance Job' : 'Add Maintenance Job'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel}>
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="category" label="Category"><Input /></Form.Item>
          <Form.Item name="estimatedHours" label="Estimated Hours"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea /></Form.Item>
          <Form.Item name="procedures" label="Procedures"><Input.TextArea rows={4} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
