import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Popconfirm, Card, Tabs } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

function CrudSection({ title, endpoint, columns, formFields, loadDeps }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoint);
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { message.error(`Failed to load ${title.toLowerCase()}`); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => { setEditing(record); form.setFieldsValue(record); setModalOpen(true); };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (editing) await api.put(`${endpoint}/${editing.id}`, values);
      else await api.post(endpoint, values);
      message.success(editing ? 'Updated' : 'Created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      load();
      if (loadDeps) loadDeps();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${endpoint}/${id}`);
      message.success('Deleted');
      load();
      if (loadDeps) loadDeps();
    } catch (e) { message.error('Failed to delete'); }
  };

  const allColumns = [
    ...columns,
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
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add {title}</Button>
      </div>
      <Table loading={loading} dataSource={data} rowKey="id" columns={allColumns}
        pagination={{ pageSize: 10, showTotal: (t) => `Total ${t}` }} />
      <Modal title={editing ? `Edit ${title}` : `Add ${title}`} open={modalOpen} onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} destroyOnClose>
        <Form form={form} layout="vertical">
          {formFields}
        </Form>
      </Modal>
    </div>
  );
}

export default function EquipmentClassification() {
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);

  const loadCategories = async () => {
    try {
      const res = await api.get('/classification/categories');
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (e) { /* ignore */ }
  };

  const loadTypes = async () => {
    try {
      const res = await api.get('/classification/types');
      setTypes(Array.isArray(res.data) ? res.data : []);
    } catch (e) { /* ignore */ }
  };

  useEffect(() => { loadCategories(); loadTypes(); }, []);

  const items = [
    {
      key: 'categories',
      label: 'Categories',
      children: (
        <CrudSection
          title="Category"
          endpoint="/classification/categories"
          columns={[
            { title: 'Code', dataIndex: 'code', sorter: (a, b) => (a.code || '').localeCompare(b.code || ''), width: 120 },
            { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
            { title: 'Description', dataIndex: 'description', ellipsis: true },
            { title: 'Icon', dataIndex: 'icon', width: 80 },
          ]}
          formFields={
            <>
              <Form.Item name="code" label="Code" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
              <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
              <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
              <Form.Item name="icon" label="Icon"><Input placeholder="e.g. car, ship, tool" /></Form.Item>
            </>
          }
          loadDeps={loadCategories}
        />
      ),
    },
    {
      key: 'types',
      label: 'Types',
      children: (
        <CrudSection
          title="Type"
          endpoint="/classification/types"
          columns={[
            { title: 'Code', dataIndex: 'code', sorter: (a, b) => (a.code || '').localeCompare(b.code || ''), width: 120 },
            { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
            { title: 'Category', key: 'category', render: (_, r) => categories.find(c => c.id === r.categoryId)?.name || '-', width: 150 },
            { title: 'Description', dataIndex: 'description', ellipsis: true },
          ]}
          formFields={
            <>
              <Form.Item name="code" label="Code" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
              <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
              <Form.Item name="categoryId" label="Category" rules={[{ required: true, message: 'Required' }]}>
                <Select placeholder="Select category" options={categories.map(c => ({ label: c.name, value: c.id }))} />
              </Form.Item>
              <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
            </>
          }
          loadDeps={loadTypes}
        />
      ),
    },
    {
      key: 'subtypes',
      label: 'Sub-Types',
      children: (
        <CrudSection
          title="Sub-Type"
          endpoint="/classification/subtypes"
          columns={[
            { title: 'Code', dataIndex: 'code', sorter: (a, b) => (a.code || '').localeCompare(b.code || ''), width: 120 },
            { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
            { title: 'Type', key: 'type', render: (_, r) => types.find(t => t.id === r.equipmentTypeId)?.name || '-', width: 150 },
            { title: 'Description', dataIndex: 'description', ellipsis: true },
          ]}
          formFields={
            <>
              <Form.Item name="code" label="Code" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
              <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
              <Form.Item name="equipmentTypeId" label="Equipment Type" rules={[{ required: true, message: 'Required' }]}>
                <Select placeholder="Select type" options={types.map(t => ({ label: t.name, value: t.id }))} />
              </Form.Item>
              <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
            </>
          }
        />
      ),
    },
  ];

  return (
    <div>
      <Card>
        <h1 style={{ margin: '0 0 16px 0', fontSize: 20 }}>Equipment Classification</h1>
        <Tabs items={items} />
      </Card>
    </div>
  );
}
