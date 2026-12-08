import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

export default function Departments() {
  const [data, setData] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/vessels').then((r) => setVessels(r.data));
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/departments');
      setData(res);
    } catch (err) {
      message.error('Failed to load departments');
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
      vesselId: record.vesselId,
      name: record.name,
      code: record.code,
      description: record.description,
      status: record.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await api.put(`/departments/${editingRecord.id}`, values);
        message.success('Department updated');
      } else {
        await api.post('/departments', values);
        message.success('Department created');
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
      await api.delete(`/departments/${id}`);
      message.success('Department deleted');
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
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0 }}>Departments</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Department</Button>
      </div>
      <Table
        loading={loading}
        dataSource={data}
        rowKey="id"
        columns={[
          { title: 'Name', dataIndex: 'name' },
          { title: 'Code', dataIndex: 'code' },
          { title: 'Vessel', dataIndex: ['vessel', 'name'] },
          { title: 'Components', dataIndex: ['_count', 'components'] },
          { title: 'Status', dataIndex: 'status' },
          {
            title: 'Actions', key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm title="Delete Department" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <Modal title={editingRecord ? 'Edit Department' : 'Add Department'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel}>
        <Form form={form} layout="vertical">
          <Form.Item name="vesselId" label="Vessel" rules={[{ required: true }]}>
            <Select options={vessels.map((v) => ({ label: v.name, value: v.id }))} placeholder="Select vessel" />
          </Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea /></Form.Item>
          {editingRecord && (
            <Form.Item name="status" label="Status">
              <Select options={[{ value: 'Active' }, { value: 'Inactive' }].map((s) => ({ label: s.value, value: s.value }))} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
