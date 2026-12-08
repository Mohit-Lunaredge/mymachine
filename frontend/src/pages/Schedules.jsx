import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Tag, Alert, Card, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

const INTERVAL_TYPES = [
  { value: 'RUNNING_HOURS', label: 'Running Hours' },
  { value: 'DAYS', label: 'Days' },
  { value: 'WEEKS', label: 'Weeks' },
  { value: 'MONTHS', label: 'Months' },
  { value: 'YEARS', label: 'Years' },
  { value: 'CONDITION_BASED', label: 'Condition Based' },
];

export default function Schedules() {
  const [data, setData] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [components, setComponents] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [filter, setFilter] = useState('');
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/vessels').then((r) => setVessels(Array.isArray(r.data) ? r.data : [])).catch(() => setVessels([]));
    api.get('/jobs').then((r) => setJobs(Array.isArray(r.data) ? r.data : [])).catch(() => setJobs([]));
  }, []);

  useEffect(() => {
    load();
  }, [filter]);

  const onVesselChange = (vesselId) => {
    if (vesselId) api.get('/components', { params: { vesselId } }).then((r) => setComponents(Array.isArray(r.data) ? r.data : [])).catch(() => setComponents([]));
    else setComponents([]);
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filter === 'overdue') params.overdue = 'true';
      if (filter === 'upcoming') params.upcoming = 'true';
      const { data: res } = await api.get('/schedules', { params });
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
    const vesselId = record.vesselId;
    if (vesselId) onVesselChange(vesselId);
    form.setFieldsValue({
      vesselId: vesselId,
      componentId: record.componentId,
      maintenanceJobId: record.maintenanceJobId,
      intervalType: record.intervalType,
      intervalValue: record.intervalValue,
      lastDoneAt: record.lastDoneAt ? record.lastDoneAt.slice(0, 10) : undefined,
      lastDoneHours: record.lastDoneHours ? parseFloat(record.lastDoneHours) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = { ...values };
      if (payload.lastDoneAt) payload.lastDoneAt = new Date(payload.lastDoneAt).toISOString().slice(0, 10);
      if (editingRecord) {
        await api.put(`/schedules/${editingRecord.id}`, payload);
        message.success('Schedule updated');
      } else {
        await api.post('/schedules', payload);
        message.success('Schedule created');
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
      await api.delete(`/schedules/${id}`);
      message.success('Schedule deleted');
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
          <h1 style={{ margin: 0 }}>Maintenance Schedules</h1>
          <div>
            <Select value={filter} onChange={setFilter} style={{ width: 140, marginRight: 8 }} placeholder="All">
              <Select.Option value="">All</Select.Option>
              <Select.Option value="overdue">Overdue</Select.Option>
              <Select.Option value="upcoming">Upcoming</Select.Option>
            </Select>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Schedule</Button>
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
          { title: 'Component', dataIndex: ['component', 'name'], render: (_, r) => r.component?.name || '-' },
          { title: 'Job', dataIndex: ['maintenanceJob', 'name'], render: (_, r) => r.maintenanceJob?.name || '-' },
          { title: 'Interval', render: (_, r) => `${r.intervalValue || ''} ${(r.intervalType || '').replace(/_/g, ' ')}` },
          { title: 'Last Done', dataIndex: 'lastDoneAt', render: (v) => (v ? new Date(v).toLocaleDateString() : '-') },
          { title: 'Next Due', dataIndex: 'nextDueAt', render: (v) => (v ? new Date(v).toLocaleDateString() : '-') },
          { title: 'Status', dataIndex: 'isOverdue', render: (v) => (v ? <Tag color="error">Overdue</Tag> : <Tag color="green">OK</Tag>) },
          {
            title: 'Actions', key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm title="Delete Schedule" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Schedule' : 'Add Schedule'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel} width={500}>
        <Form form={form} layout="vertical">
          <Form.Item name="vesselId" label="Vessel" rules={[{ required: true }]}>
            <Select options={vessels.map((v) => ({ label: v.name, value: v.id }))} placeholder="Select vessel" onChange={(v) => { onVesselChange(v); form.setFieldsValue({ componentId: undefined }); }} />
          </Form.Item>
          <Form.Item name="componentId" label="Component" rules={[{ required: true }]}>
            <Select options={components.map((c) => ({ label: c.name, value: c.id }))} placeholder="Select component" />
          </Form.Item>
          <Form.Item name="maintenanceJobId" label="Maintenance Job" rules={[{ required: true }]}>
            <Select options={jobs.map((j) => ({ label: j.name, value: j.id }))} placeholder="Select job" />
          </Form.Item>
          <Form.Item name="intervalType" label="Interval Type" rules={[{ required: true }]}>
            <Select options={INTERVAL_TYPES} />
          </Form.Item>
          <Form.Item name="intervalValue" label="Interval Value" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={1} />
          </Form.Item>
          <Form.Item name="lastDoneAt" label="Last Done Date"><Input type="date" /></Form.Item>
          <Form.Item name="lastDoneHours" label="Last Done (Running Hrs)"><InputNumber style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
