import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, InputNumber, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { departmentApi, branchApi } from '../../api/client';

const Department = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const result = await departmentApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const result = await branchApi.getAll();
      setBranches(Array.isArray(result) ? result : []);
    } catch {
      setBranches([]);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchBranches();
  }, []);

  const columns = [
    { title: 'Department Name', dataIndex: 'name', key: 'name' },
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Branch', dataIndex: 'branch', key: 'branch' },
    { title: 'Head', dataIndex: 'head', key: 'head', width: 150 },
    { title: 'Employees', dataIndex: 'employees', key: 'employees', width: 100, align: 'right' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>{status || 'Active'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete department"
            description={`Are you sure you want to delete "${record.name}"?`}
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const showModal = () => {
    setEditingId(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await departmentApi.delete(id);
      message.success('Department deleted successfully!');
      fetchDepartments();
    } catch (err) {
      message.error(err?.message || 'Failed to delete department');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      branch: record.branch,
      head: record.head,
      employees: record.employees ?? 0,
      status: record.status || 'Active',
    });
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingId(null);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = { ...values, status: values.status || 'Active' };
      if (editingId) {
        await departmentApi.update(editingId, payload);
        message.success('Department updated successfully!');
      } else {
        await departmentApi.create(payload);
        message.success('Department added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchDepartments();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update department' : 'Failed to add department'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const FALLBACK_BRANCHES = ['Mumbai Branch', 'Delhi Branch', 'Pune Branch', 'Bangalore Branch'];
  const branchOptions = branches.length > 0
    ? branches.map((b) => ({ label: b.name, value: b.name }))
    : FALLBACK_BRANCHES.map((n) => ({ label: n, value: n }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Department</h1>
          <p className="page-subtitle">Manage departments and organizational units</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Department
        </Button>
      </div>

      <Card className="inner-card" title="Department List">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{
              emptyText: (
                <Empty
                  description="No departments yet. Click 'Add Department' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Department' : 'Add Department'}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={submitting}
        width={600}
        maskClosable={false}
        destroyOnClose
        okText={editingId ? 'Update' : 'Add'}
        okButtonProps={{ type: 'button', htmlType: 'button' }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Department Name"
            rules={[{ required: true, message: 'Please enter department name' }]}
          >
            <Input placeholder="e.g. Finance, Operations" />
          </Form.Item>
          <Form.Item
            name="code"
            label="Code"
            rules={[{ required: true, message: 'Please enter department code' }]}
          >
            <Input placeholder="e.g. FIN, HR, OPS" />
          </Form.Item>
          <Form.Item
            name="branch"
            label="Branch"
            rules={[{ required: true, message: 'Please select branch' }]}
          >
            <Select
              placeholder="Select branch"
              showSearch
              optionFilterProp="label"
              allowClear={false}
              options={branchOptions}
            />
          </Form.Item>
          <Form.Item name="head" label="Head">
            <Input placeholder="Enter department head name" />
          </Form.Item>
          <Form.Item name="employees" label="Employees">
            <InputNumber style={{ width: '100%' }} placeholder="Number of employees" min={0} />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default Department;
