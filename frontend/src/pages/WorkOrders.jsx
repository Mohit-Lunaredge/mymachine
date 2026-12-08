import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Tag, Alert, Card, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

export default function WorkOrders() {
  const [data, setData] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [components, setComponents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/vessels').then((r) => setVessels(Array.isArray(r.data) ? r.data : [])).catch(() => setVessels([]));
    api.get('/components').then((r) => setComponents(Array.isArray(r.data) ? r.data : [])).catch(() => setComponents([]));
    api.get('/jobs').then((r) => setJobs(Array.isArray(r.data) ? r.data : [])).catch(() => setJobs([]));
    api.get('/users/list').then((r) => setUsers(Array.isArray(r.data) ? r.data : [])).catch(() => setUsers([]));
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await api.get('/workorders');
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
      vesselId: record.vesselId,
      componentId: record.componentId || undefined,
      maintenanceJobId: record.maintenanceJobId || undefined,
      assignedToId: record.assignedToId || undefined,
      priority: record.priority,
      status: record.status,
      scheduledDate: record.scheduledDate ? record.scheduledDate.slice(0, 10) : undefined,
      jobInstructions: record.jobInstructions,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await api.put(`/workorders/${editingRecord.id}`, values);
        message.success('Work order updated');
      } else {
        await api.post('/workorders', values);
        message.success('Work order created');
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
      await api.delete(`/workorders/${id}`);
      message.success('Work order deleted');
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

  const statusColors = { Pending: 'default', 'In Progress': 'processing', Completed: 'success', Cancelled: 'default' };

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h1 style={{ margin: 0 }}>Work Orders</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Create Work Order</Button>
        </div>
        {error && (
          <Alert message="Connection Issue" description={error} type="warning" showIcon closable onClose={() => setError(null)} style={{ marginBottom: 16 }} />
        )}
        <Table
        loading={loading}
        dataSource={data}
        rowKey="id"
        columns={[
          { title: 'WO#', dataIndex: 'woNumber' },
          { title: 'Vessel', dataIndex: ['vessel', 'name'] },
          { title: 'Component', dataIndex: ['component', 'name'] },
          { title: 'Job', dataIndex: ['maintenanceJob', 'name'] },
          { title: 'Priority', dataIndex: 'priority' },
          { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={statusColors[v]}>{v}</Tag> },
          { title: 'Assigned', dataIndex: ['assignedTo', 'name'] },
          { title: 'Scheduled', dataIndex: 'scheduledDate', render: (v) => v ? new Date(v).toLocaleDateString() : '-' },
          {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm title="Delete Work Order" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Work Order' : 'Create Work Order'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel} width={600}>
        <Form form={form} layout="vertical">
          <Form.Item name="vesselId" label="Vessel" rules={[{ required: true }]}>
            <Select options={vessels.map((v) => ({ label: v.name, value: v.id }))} placeholder="Select vessel" />
          </Form.Item>
          <Form.Item name="componentId" label="Component"><Select options={components.map((c) => ({ label: c.name, value: c.id }))} placeholder="Optional" allowClear /></Form.Item>
          <Form.Item name="maintenanceJobId" label="Maintenance Job"><Select options={jobs.map((j) => ({ label: j.name, value: j.id }))} placeholder="Optional" allowClear /></Form.Item>
          <Form.Item name="assignedToId" label="Assign To"><Select options={users.map((u) => ({ label: u.name, value: u.id }))} placeholder="Optional" allowClear /></Form.Item>
          <Form.Item name="priority" label="Priority" initialValue="Normal">
            <Select options={[{ value: 'Low' }, { value: 'Normal' }, { value: 'High' }, { value: 'Critical' }].map((p) => ({ label: p.value, value: p.value }))} />
          </Form.Item>
          {editingRecord && (
            <Form.Item name="status" label="Status">
              <Select options={[{ value: 'Pending' }, { value: 'In Progress' }, { value: 'Completed' }, { value: 'Cancelled' }].map((s) => ({ label: s.value, value: s.value }))} />
            </Form.Item>
          )}
          <Form.Item name="scheduledDate" label="Scheduled Date"><Input type="date" /></Form.Item>
          <Form.Item name="jobInstructions" label="Instructions"><Input.TextArea rows={3} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
