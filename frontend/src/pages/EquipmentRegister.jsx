import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, Tree, message, Alert, Card, Space, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/client';

export default function EquipmentRegister() {
  const [data, setData] = useState([]);
  const [treeData, setTreeData] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [departments, setDepartments] = useState([]);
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
    load();
  }, [vesselFilter]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = vesselFilter ? { vesselId: vesselFilter } : {};
      const [listRes, treeRes] = await Promise.all([
        api.get('/components', { params }),
        vesselFilter ? api.get('/components/tree', { params: { vesselId: vesselFilter } }) : Promise.resolve({ data: [] }),
      ]);
      setData(Array.isArray(listRes.data) ? listRes.data : []);
      const mapTree = (items) =>
        (items || []).map((item) => ({
          key: item.id,
          title: `${item.name} (${item.code})`,
          children: item.children?.length ? mapTree(item.children) : undefined,
        }));
      setTreeData(mapTree(treeRes.data || []));
      if (vesselFilter) {
        const deptRes = await api.get('/departments', { params: { vesselId: vesselFilter } });
        setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
      } else {
        setDepartments([]);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load equipment.');
      setData([]);
      setTreeData([]);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    if (vesselFilter) {
      form.setFieldsValue({ vesselId: parseInt(vesselFilter) });
    }
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    if (record.vesselId) {
      api.get('/departments', { params: { vesselId: record.vesselId } }).then((r) => setDepartments(Array.isArray(r.data) ? r.data : [])).catch(() => setDepartments([]));
    }
    form.setFieldsValue({
      vesselId: record.vesselId,
      departmentId: record.departmentId || undefined,
      parentId: record.parentId || undefined,
      name: record.name,
      code: record.code,
      componentType: record.componentType,
      manufacturer: record.manufacturer,
      model: record.model,
      runningHours: record.runningHours ? parseFloat(record.runningHours) : undefined,
      status: record.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await api.put(`/components/${editingRecord.id}`, values);
        message.success('Component updated');
      } else {
        await api.post('/components', values);
        message.success('Component created');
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
      await api.delete(`/components/${id}`);
      message.success('Component deleted');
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
          <h1 style={{ margin: 0 }}>Equipment Register</h1>
          <div style={{ display: 'flex', gap: 8 }}>
            <Select placeholder="Filter by Vessel" allowClear style={{ width: 200 }} value={vesselFilter || undefined} onChange={setVesselFilter} options={vessels.map((v) => ({ label: v.name, value: String(v.id) }))} />
            <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Component</Button>
          </div>
        </div>
        {error && (
          <Alert message="Connection Issue" description={error} type="warning" showIcon closable onClose={() => setError(null)} style={{ marginBottom: 16 }} />
        )}
        {vesselFilter && treeData.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <h3>Hierarchy</h3>
            <Tree showLine treeData={treeData} defaultExpandAll />
          </div>
        )}
        <Table
        loading={loading}
        dataSource={data}
        rowKey="id"
          columns={[
            { title: 'Name', dataIndex: 'name' },
            { title: 'Code', dataIndex: 'code' },
            { title: 'Type', dataIndex: 'componentType' },
            { title: 'Vessel', dataIndex: ['vessel', 'name'], render: (_, r) => r.vessel?.name || '-' },
            { title: 'Department', dataIndex: ['department', 'name'], render: (_, r) => r.department?.name || '-' },
            { title: 'Running Hrs', dataIndex: 'runningHours' },
            { title: 'Status', dataIndex: 'status' },
            {
              title: 'Actions', key: 'actions',
              render: (_, record) => (
                <Space>
                  <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
                  <Popconfirm title="Delete Component" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                    <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Component' : 'Add Component'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel} width={500}>
        <Form form={form} layout="vertical">
          <Form.Item name="vesselId" label="Vessel" rules={[{ required: true }]}>
            <Select options={vessels.map((v) => ({ label: v.name, value: v.id }))} placeholder="Select vessel" onChange={(id) => { form.setFieldsValue({ departmentId: undefined }); if (id) api.get('/departments', { params: { vesselId: id } }).then((r) => setDepartments(Array.isArray(r.data) ? r.data : [])).catch(() => setDepartments([])); else setDepartments([]); }} />
          </Form.Item>
          <Form.Item name="departmentId" label="Department"><Select options={departments.map((d) => ({ label: d.name, value: d.id }))} placeholder="Optional" allowClear /></Form.Item>
          <Form.Item name="parentId" label="Parent Component"><Select options={data.map((c) => ({ label: c.name, value: c.id }))} placeholder="Optional (for hierarchy)" allowClear /></Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="code" label="Code" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="componentType" label="Type"><Input /></Form.Item>
          <Form.Item name="manufacturer" label="Manufacturer"><Input /></Form.Item>
          <Form.Item name="model" label="Model"><Input /></Form.Item>
          <Form.Item name="runningHours" label="Running Hours"><InputNumber style={{ width: '100%' }} /></Form.Item>
          {editingRecord && (
            <Form.Item name="status" label="Status">
              <Select options={[{ value: 'Active' }, { value: 'Inactive' }, { value: 'Under Repair' }].map((s) => ({ label: s.value, value: s.value }))} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
