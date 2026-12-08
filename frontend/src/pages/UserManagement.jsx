import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, Alert, Card, Space, Popconfirm, Tag, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

export default function UserManagement() {
  const [data, setData] = useState([]);
  const [roles, setRoles] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    api.get('/users/roles').then((r) => setRoles(Array.isArray(r.data) ? r.data : [])).catch(() => setRoles([]));
    api.get('/vessels').then((r) => setVessels(Array.isArray(r.data) ? r.data : [])).catch(() => setVessels([]));
    api.get('/companies').then((r) => setCompanies(Array.isArray(r.data) ? r.data : [])).catch(() => setCompanies([]));
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await api.get('/users');
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load. Ensure server is running.');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingUser(record);
    form.setFieldsValue({
      name: record.name,
      email: record.email,
      roleId: record.roleId,
      vesselId: record.vesselId || undefined,
      companyIds: (record.companies || []).map(c => c.id),
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        if (!values.password) delete values.password;
        await api.put(`/users/${editingUser.id}`, values);
        message.success('User updated');
      } else {
        await api.post('/users', values);
        message.success('User created');
      }
      setModalOpen(false);
      setEditingUser(null);
      form.resetFields();
      load();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      message.success('User deleted');
      load();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  const handleCancel = () => {
    setModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h1 style={{ margin: 0 }}>User Management</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add User</Button>
        </div>
        {error && (
          <Alert message="Connection Issue" description={error} type="warning" showIcon closable onClose={() => setError(null)} style={{ marginBottom: 16 }} />
        )}
        <Table
        loading={loading}
        dataSource={data}
        rowKey="id"
        columns={[
          { title: 'Name', dataIndex: 'name' },
          { title: 'Email', dataIndex: 'email' },
          { title: 'Role', dataIndex: ['role', 'name'] },
          { title: 'Vessel', dataIndex: ['vessel', 'name'] },
          { title: 'Companies', key: 'companies', render: (text, record) => {
            const comps = record.companies || [];
            return comps.length > 0 ? comps.map(c => <Tag key={c.id} color="blue">{c.name}</Tag>) : '-';
          }},
          { title: 'Status', dataIndex: 'isActive', render: (v) => (
            <Tag color={v !== false ? 'green' : 'red'}>{v !== false ? 'Active' : 'Inactive'}</Tag>
          )},
          {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
              <Space>
                <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                <Popconfirm
                  title="Delete User"
                  description="Are you sure you want to delete this user?"
                  onConfirm={() => handleDelete(record.id)}
                  okText="Yes"
                  cancelText="No"
                  okButtonProps={{ danger: true }}
                >
                  <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
        />
      </Card>
      <Modal title={editingUser ? 'Edit User' : 'Add User'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel}>
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true }]}><Input type="email" /></Form.Item>
          <Form.Item name="password" label="Password">
            <Input.Password placeholder={editingUser ? 'Leave blank to keep current' : 'Default: changeme'} />
          </Form.Item>
          <Form.Item name="roleId" label="Role" rules={[{ required: true }]}>
            <Select options={roles.map((r) => ({ label: r.name, value: r.id }))} placeholder="Select role" />
          </Form.Item>
          <Form.Item name="vesselId" label="Vessel"><Select options={vessels.map((v) => ({ label: v.name, value: v.id }))} placeholder="Optional" allowClear /></Form.Item>
          <Form.Item name="companyIds" label="Companies"><Select mode="multiple" options={companies.map((c) => ({ label: c.name, value: c.id }))} placeholder="Assign to companies" allowClear /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
