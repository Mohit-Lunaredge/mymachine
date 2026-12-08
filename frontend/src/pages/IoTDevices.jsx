import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const DEVICE_TYPES = ['GPS', 'FuelSensor', 'EngineHours', 'Vibration', 'Temperature', 'Generic'];
const STATUS_COLORS = { Active: 'green', Inactive: 'default', Faulty: 'red', Decommissioned: 'grey' };

export default function IoTDevices() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [devRes, assetRes] = await Promise.all([
        api.get('/iot-devices'),
        api.get('/assets').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(devRes.data) ? devRes.data : []);
      setAssets(Array.isArray(assetRes.data) ? assetRes.data : []);
    } catch (e) { message.error('Failed to load devices'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      installDate: record.installDate ? dayjs(record.installDate) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.installDate) payload.installDate = payload.installDate.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/iot-devices/${editing.id}`, payload);
      else await api.post('/iot-devices', payload);
      message.success(editing ? 'Device updated' : 'Device created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/iot-devices/${id}`);
      message.success('Device deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const columns = [
    { title: 'Device Serial', dataIndex: 'deviceSerial', sorter: (a, b) => (a.deviceSerial || '').localeCompare(b.deviceSerial || ''), width: 150 },
    { title: 'Device Type', dataIndex: 'deviceType', render: (v) => <Tag>{v}</Tag>, width: 130 },
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-', width: 150 },
    { title: 'Manufacturer', dataIndex: 'manufacturer', width: 130 },
    { title: 'Model', dataIndex: 'model', width: 120 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || 'Active'}</Tag>, width: 100 },
    { title: 'Last Heartbeat', dataIndex: 'lastHeartbeat', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 170 },
    {
      title: 'Actions', key: 'actions', width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          <Popconfirm title="Delete device?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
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
          <h1 style={{ margin: 0, fontSize: 20 }}>IoT Devices</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Device</Button>
        </div>
        <Table loading={loading} dataSource={data} rowKey="id" columns={columns} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} devices` }} />
      </Card>
      <Modal title={editing ? 'Edit Device' : 'Add Device'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="deviceSerial" label="Device Serial" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="deviceType" label="Device Type" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select type" options={DEVICE_TYPES.map(t => ({ label: t, value: t }))} />
          </Form.Item>
          <Form.Item name="assetId" label="Asset">
            <Select placeholder="Select asset" allowClear showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="manufacturer" label="Manufacturer"><Input /></Form.Item>
          <Form.Item name="model" label="Model"><Input /></Form.Item>
          <Form.Item name="installDate" label="Install Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={['Active', 'Inactive', 'Faulty', 'Decommissioned'].map(s => ({ label: s, value: s }))} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
