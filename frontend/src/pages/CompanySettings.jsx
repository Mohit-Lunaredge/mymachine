import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message, Space, Popconfirm, Card, Descriptions, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CompanySettings() {
  const { user } = useAuth();
  const roleCode = user?.role?.code || '';
  const isSuperAdmin = roleCode === 'SUPER_ADMIN';

  const [companies, setCompanies] = useState([]);
  const [myCompany, setMyCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      if (isSuperAdmin) {
        const res = await api.get('/companies');
        setCompanies(Array.isArray(res.data) ? res.data : []);
      } else {
        const res = await api.get('/companies/me');
        setMyCompany(res.data || null);
      }
    } catch (e) { message.error('Failed to load company info'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        const endpoint = isSuperAdmin ? `/companies/${editing.id}` : '/companies/me';
        await api.put(endpoint, values);
        message.success('Company updated');
      } else {
        await api.post('/companies', values);
        message.success('Company created');
      }
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/companies/${id}`);
      message.success('Company deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const columns = [
    { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
    { title: 'Code', dataIndex: 'code', width: 120 },
    { title: 'Contact Email', dataIndex: 'contactEmail', width: 200 },
    { title: 'Contact Phone', dataIndex: 'contactPhone', width: 150 },
    { title: 'Subscription', dataIndex: 'subscription', render: (v) => <Tag color="blue">{v || 'Basic'}</Tag>, width: 120 },
    {
      title: 'Actions', key: 'actions', width: 180,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          <Popconfirm title="Delete company?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
            <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const formContent = (
    <Form form={form} layout="vertical">
      <Form.Item name="name" label="Company Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
      <Form.Item name="code" label="Code" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
      <Form.Item name="contactEmail" label="Contact Email"><Input type="email" /></Form.Item>
      <Form.Item name="contactPhone" label="Contact Phone"><Input /></Form.Item>
      <Form.Item name="address" label="Address"><Input.TextArea rows={2} /></Form.Item>
      {isSuperAdmin && <Form.Item name="subscription" label="Subscription"><Input placeholder="e.g. Basic, Pro, Enterprise" /></Form.Item>}
    </Form>
  );

  if (isSuperAdmin) {
    return (
      <div>
        <Card>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <h1 style={{ margin: 0, fontSize: 20 }}>Company Management</h1>
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Company</Button>
          </div>
          <Table loading={loading} dataSource={companies} rowKey="id" columns={columns}
            pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} companies` }} />
        </Card>
        <Modal title={editing ? 'Edit Company' : 'Add Company'} open={modalOpen} onOk={handleSubmit}
          onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
          {formContent}
        </Modal>
      </div>
    );
  }

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ margin: 0, fontSize: 20 }}>Company Settings</h1>
          {myCompany && <Button type="primary" icon={<EditOutlined />} onClick={() => openEdit(myCompany)}>Edit</Button>}
        </div>
        {myCompany ? (
          <Descriptions bordered column={{ xs: 1, sm: 2 }}>
            <Descriptions.Item label="Company Name">{myCompany.name}</Descriptions.Item>
            <Descriptions.Item label="Code">{myCompany.code}</Descriptions.Item>
            <Descriptions.Item label="Contact Email">{myCompany.contactEmail || '-'}</Descriptions.Item>
            <Descriptions.Item label="Contact Phone">{myCompany.contactPhone || '-'}</Descriptions.Item>
            <Descriptions.Item label="Address" span={2}>{myCompany.address || '-'}</Descriptions.Item>
            <Descriptions.Item label="Subscription"><Tag color="blue">{myCompany.subscription || 'Basic'}</Tag></Descriptions.Item>
          </Descriptions>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>No company information available.</div>
        )}
      </Card>
      <Modal title="Edit Company" open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        {formContent}
      </Modal>
    </div>
  );
}
