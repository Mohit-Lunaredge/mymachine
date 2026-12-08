import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Alert, Card, Space, Popconfirm, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MaintenanceHistory() {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [vesselFilter, setVesselFilter] = useState('');
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/vessels').then((r) => setVessels(Array.isArray(r.data) ? r.data : [])).catch(() => setVessels([]));
  }, []);

  useEffect(() => {
    if (vesselFilter) {
      api.get('/components', { params: { vesselId: vesselFilter } }).then((r) => setComponents(Array.isArray(r.data) ? r.data : [])).catch(() => setComponents([]));
    } else {
      setComponents([]);
    }
  }, [vesselFilter]);

  useEffect(() => {
    load();
  }, [vesselFilter]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = vesselFilter ? { vesselId: vesselFilter } : {};
      const { data: res } = await api.get('/maintenance-history', { params });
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
    form.setFieldsValue({ vesselId: vesselFilter ? parseInt(vesselFilter) : undefined });
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    const vesselId = record.component?.vesselId;
    if (vesselId) {
      api.get('/components', { params: { vesselId } }).then((r) => setComponents(Array.isArray(r.data) ? r.data : [])).catch(() => setComponents([]));
    }
    form.setFieldsValue({
      vesselId: vesselId || undefined,
      componentId: record.componentId,
      performedAt: record.performedAt ? record.performedAt.slice(0, 16) : undefined,
      runningHours: record.runningHours,
      remarks: record.remarks,
      jobOutcome: record.jobOutcome,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const { vesselId, ...payload } = values;
      if (editingRecord) {
        await api.put(`/maintenance-history/${editingRecord.id}`, payload);
        message.success('Record updated');
      } else {
        await api.post('/maintenance-history', { ...payload, performedById: user?.id });
        message.success('Record added');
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
      await api.delete(`/maintenance-history/${id}`);
      message.success('Record deleted');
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
          <h1 style={{ margin: 0 }}>Maintenance History</h1>
          <div>
            <Select placeholder="Filter by Vessel" allowClear style={{ width: 200, marginRight: 8 }} value={vesselFilter || undefined} onChange={setVesselFilter} options={vessels.map((v) => ({ label: v.name, value: String(v.id) }))} />
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Record</Button>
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
          { title: 'Component', dataIndex: ['component', 'name'], render: (_, r) => r.component?.name ?? '-' },
          { title: 'Job', render: (_, r) => r.workOrder?.woNumber ?? r.maintenanceJob?.name ?? '-' },
          { title: 'Performed By', dataIndex: ['performedBy', 'name'], render: (_, r) => r.performedBy?.name ?? '-' },
          { title: 'Date', dataIndex: 'performedAt', render: (v) => (v ? new Date(v).toLocaleDateString() : '-') },
          { title: 'Running Hrs', dataIndex: 'runningHours', render: (v) => (v != null ? v : '-') },
          { title: 'Outcome', dataIndex: 'jobOutcome', render: (v) => v ?? '-' },
          { title: 'Remarks', dataIndex: 'remarks', ellipsis: true, render: (v) => v ?? '-' },
          {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm title="Delete Record" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Record' : 'Add Maintenance Record'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel} width={500}>
        <Form form={form} layout="vertical">
          <Form.Item name="vesselId" label="Vessel" rules={[{ required: true }]}>
            <Select
              placeholder="Select vessel"
              options={vessels.map((v) => ({ label: v.name, value: v.id }))}
              onChange={(id) => { form.setFieldsValue({ componentId: undefined }); if (id) api.get('/components', { params: { vesselId: id } }).then((r) => setComponents(Array.isArray(r.data) ? r.data : [])).catch(() => setComponents([])); else setComponents([]); }}
            />
          </Form.Item>
          <Form.Item name="componentId" label="Component" rules={[{ required: true }]}>
            <Select options={components.map((c) => ({ label: c.name, value: c.id }))} placeholder="Select component" />
          </Form.Item>
          <Form.Item name="performedAt" label="Date" rules={[{ required: true }]}><Input type="datetime-local" /></Form.Item>
          <Form.Item name="runningHours" label="Running Hours"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="remarks" label="Remarks"><Input.TextArea /></Form.Item>
          <Form.Item name="jobOutcome" label="Outcome" initialValue="Success"><Select options={[{ value: 'Success' }, { value: 'Partial' }, { value: 'Failed' }, { value: 'Deferred' }].map((o) => ({ label: o.value, value: o.value }))} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
