import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card, Row, Col, Statistic, DatePicker, InputNumber } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function FuelTracking() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const [filterAsset, setFilterAsset] = useState(null);
  const [filterType, setFilterType] = useState(null);
  const [filterDates, setFilterDates] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [fuelRes, assetRes, summRes] = await Promise.all([
        api.get('/fuel'),
        api.get('/assets').catch(() => ({ data: [] })),
        api.get('/fuel/summary').catch(() => ({ data: {} })),
      ]);
      const fuelData = fuelRes.data?.data || (Array.isArray(fuelRes.data) ? fuelRes.data : []);
      setData(fuelData);
      const assetData = assetRes.data?.data || (Array.isArray(assetRes.data) ? assetRes.data : []);
      setAssets(assetData);
      setSummary(summRes.data || {});
    } catch (e) { message.error('Failed to load fuel data'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      date: record.date ? dayjs(record.date) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.date) payload.date = payload.date.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/fuel/${editing.id}`, payload);
      else await api.post('/fuel', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/fuel/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  let filtered = data;
  if (filterAsset) filtered = filtered.filter(f => f.assetId === filterAsset);
  if (filterType) filtered = filtered.filter(f => f.type === filterType);
  if (filterDates) {
    const [start, end] = filterDates;
    filtered = filtered.filter(f => {
      const d = dayjs(f.date);
      return d.isAfter(start.startOf('day')) && d.isBefore(end.endOf('day'));
    });
  }

  const columns = [
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-',
      sorter: (a, b) => ((a.asset?.name || '').localeCompare(b.asset?.name || '')), width: 150 },
    { title: 'Type', dataIndex: 'type', width: 120 },
    { title: 'Quantity', dataIndex: 'quantity', render: (v) => v ? parseFloat(v).toFixed(2) : '-', width: 100 },
    { title: 'Unit', dataIndex: 'unit', width: 80 },
    { title: 'Fuel Type', dataIndex: 'fuelType', width: 110 },
    { title: 'Meter Reading', dataIndex: 'meterReading', width: 120 },
    { title: 'Cost', dataIndex: 'totalCost', render: (v) => v ? `$${parseFloat(v).toFixed(2)}` : '-', width: 100 },
    { title: 'Date', dataIndex: 'recordedAt', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110,
      sorter: (a, b) => new Date(a.recordedAt || 0) - new Date(b.recordedAt || 0) },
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
        <h1 style={{ margin: '0 0 16px 0', fontSize: 20 }}>Fuel Tracking</h1>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Total Consumption" value={summary.totalConsumption || 0} suffix="L" precision={0} /></Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Total Cost" value={summary.totalCost || 0} prefix="$" precision={2} /></Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Average per Asset" value={summary.averagePerAsset || 0} suffix="L" precision={0} /></Card>
          </Col>
        </Row>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Asset" allowClear style={{ width: '100%' }} value={filterAsset} onChange={setFilterAsset}
              showSearch optionFilterProp="label" options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Col>
          <Col xs={24} sm={8}>
            <Select placeholder="Filter by Type" allowClear style={{ width: '100%' }} value={filterType} onChange={setFilterType}
              options={['consumption', 'refuel', 'transfer'].map(t => ({ label: t, value: t }))} />
          </Col>
          <Col xs={24} sm={8}>
            <RangePicker style={{ width: '100%' }} onChange={setFilterDates} />
          </Col>
        </Row>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Record</Button>
        </div>
        <Table loading={loading} dataSource={filtered} rowKey="id" columns={columns} scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} records` }} />
      </Card>
      <Modal title={editing ? 'Edit Fuel Record' : 'Add Fuel Record'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true, message: 'Required' }]}>
            <Select options={['consumption', 'refuel', 'transfer'].map(t => ({ label: t, value: t }))} />
          </Form.Item>
          <Form.Item name="quantity" label="Quantity" rules={[{ required: true, message: 'Required' }]}><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="unit" label="Unit"><Input placeholder="e.g. liters, gallons" /></Form.Item>
          <Form.Item name="fuelType" label="Fuel Type"><Input placeholder="e.g. Diesel, HFO, MGO" /></Form.Item>
          <Form.Item name="meterReading" label="Meter Reading"><InputNumber style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="cost" label="Cost"><InputNumber style={{ width: '100%' }} prefix="$" /></Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true, message: 'Required' }]}><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
