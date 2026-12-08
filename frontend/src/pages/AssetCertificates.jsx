import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Card, DatePicker, InputNumber, Row, Col, Switch } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const STATUS_COLORS = { Active: 'green', Expired: 'red', Pending: 'orange', Revoked: 'default' };
const CERT_TYPES = ['Classification', 'Statutory', 'Insurance', 'Operational', 'Environmental', 'Safety', 'Trade', 'Other'];

export default function AssetCertificates() {
  const [data, setData] = useState([]);
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const [filterAsset, setFilterAsset] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const [filterExpiringSoon, setFilterExpiringSoon] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const [certRes, assetRes] = await Promise.all([
        api.get('/asset-certificates'),
        api.get('/assets').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(certRes.data) ? certRes.data : []);
      setAssets(Array.isArray(assetRes.data) ? assetRes.data : []);
    } catch (e) { message.error('Failed to load certificates'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      issueDate: record.issueDate ? dayjs(record.issueDate) : undefined,
      expiryDate: record.expiryDate ? dayjs(record.expiryDate) : undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.issueDate) payload.issueDate = payload.issueDate.format('YYYY-MM-DD');
    if (payload.expiryDate) payload.expiryDate = payload.expiryDate.format('YYYY-MM-DD');
    try {
      if (editing) await api.put(`/asset-certificates/${editing.id}`, payload);
      else await api.post('/asset-certificates', payload);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/asset-certificates/${id}`);
      message.success('Deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  let filtered = data;
  if (filterAsset) filtered = filtered.filter(r => r.assetId === filterAsset);
  if (filterStatus) filtered = filtered.filter(r => r.status === filterStatus);
  if (filterExpiringSoon) {
    const thirtyDays = dayjs().add(30, 'day');
    filtered = filtered.filter(r => r.expiryDate && dayjs(r.expiryDate).isBefore(thirtyDays) && dayjs(r.expiryDate).isAfter(dayjs()));
  }

  const columns = [
    { title: 'Asset Name', key: 'asset', render: (_, r) => r.asset?.name || assets.find(a => a.id === r.assetId)?.name || '-', width: 150 },
    { title: 'Certificate Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
    { title: 'Cert Number', dataIndex: 'certNumber', width: 130 },
    { title: 'Type', dataIndex: 'certType', width: 120 },
    { title: 'Issuing Authority', dataIndex: 'issuingAuthority', width: 150 },
    { title: 'Issue Date', dataIndex: 'issueDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110 },
    { title: 'Expiry Date', dataIndex: 'expiryDate', render: (v) => v ? dayjs(v).format('YYYY-MM-DD') : '-', width: 110,
      sorter: (a, b) => new Date(a.expiryDate || 0) - new Date(b.expiryDate || 0) },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || '-'}</Tag>, width: 100 },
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
          <h1 style={{ margin: 0, fontSize: 20 }}>Asset Certificates</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Certificate</Button>
        </div>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={6}>
            <Select placeholder="Filter by Asset" allowClear style={{ width: '100%' }} value={filterAsset}
              onChange={setFilterAsset} showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Col>
          <Col xs={24} sm={6}>
            <Select placeholder="Filter by Status" allowClear style={{ width: '100%' }} value={filterStatus}
              onChange={setFilterStatus} options={Object.keys(STATUS_COLORS).map(s => ({ label: s, value: s }))} />
          </Col>
          <Col xs={24} sm={6}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 32 }}>
              <Switch checked={filterExpiringSoon} onChange={setFilterExpiringSoon} />
              <span>Expiring in 30 days</span>
            </div>
          </Col>
        </Row>
        <Table loading={loading} dataSource={filtered} rowKey="id" columns={columns} scroll={{ x: 1200 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} certificates` }} />
      </Card>
      <Modal title={editing ? 'Edit Certificate' : 'Add Certificate'} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} width={600} destroyOnClose>
        <Form form={form} layout="vertical">
          <Form.Item name="assetId" label="Asset" rules={[{ required: true, message: 'Required' }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label"
              options={assets.map(a => ({ label: a.name, value: a.id }))} />
          </Form.Item>
          <Form.Item name="name" label="Certificate Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
          <Form.Item name="certNumber" label="Certificate Number"><Input /></Form.Item>
          <Form.Item name="certType" label="Certificate Type">
            <Select placeholder="Select type" options={CERT_TYPES.map(t => ({ label: t, value: t }))} />
          </Form.Item>
          <Form.Item name="issuingAuthority" label="Issuing Authority"><Input /></Form.Item>
          <Form.Item name="issueDate" label="Issue Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="expiryDate" label="Expiry Date"><DatePicker style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="reminderDaysBefore" label="Reminder Days Before Expiry"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          <Form.Item name="notes" label="Notes"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
