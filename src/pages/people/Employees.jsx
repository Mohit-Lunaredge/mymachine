import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { employeeApi, designationApi, departmentApi, branchApi } from '../../api/client';

const Employees = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const result = await employeeApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [d1, d2, b] = await Promise.all([designationApi.getAll(), departmentApi.getAll(), branchApi.getAll()]);
      setDesignations(Array.isArray(d1) ? d1 : []);
      setDepartments(Array.isArray(d2) ? d2 : []);
      setBranches(Array.isArray(b) ? b : []);
    } catch {
      setDesignations([]);
      setDepartments([]);
      setBranches([]);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchOptions();
  }, []);

  const columns = [
    { title: 'Employee Code', dataIndex: 'code', key: 'code', width: 120 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Designation', dataIndex: 'designation', key: 'designation', width: 150 },
    { title: 'Department', dataIndex: 'department', key: 'department', width: 150 },
    { title: 'Branch', dataIndex: 'branch', key: 'branch', width: 150 },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Phone', dataIndex: 'phone', key: 'phone', width: 130 },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => <Tag color={status === 'Active' ? 'green' : 'red'}>{status || 'Active'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm title="Delete employee?" description={`Delete ${record.name}?`} onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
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

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      designation: record.designation,
      department: record.department,
      branch: record.branch,
      email: record.email,
      phone: record.phone,
      status: record.status || 'Active',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await employeeApi.delete(id);
      message.success('Employee deleted!');
      fetchEmployees();
    } catch (err) {
      message.error(err?.message || 'Failed to delete');
    }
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
        await employeeApi.update(editingId, payload);
        message.success('Employee updated!');
      } else {
        await employeeApi.create(payload);
        message.success('Employee added!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchEmployees();
    } catch (err) {
      message.error(err?.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => form.submit();

  const desigOpts = designations.map((d) => ({ label: d.name, value: d.name }));
  const deptOpts = departments.map((d) => ({ label: d.name, value: d.name }));
  const branchOpts = branches.map((b) => ({ label: b.name, value: b.name }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Manage employee information</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>Add Employee</Button>
      </div>
      <Card className="inner-card" title="Employee List">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="No employees. Click Add Employee." image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
          />
        </Spin>
      </Card>
      <Modal
        title={editingId ? 'Edit Employee' : 'Add Employee'}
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
          <Form.Item name="code" label="Employee Code" rules={[{ required: true }]}>
            <Input placeholder="e.g. EMP001" />
          </Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Employee name" />
          </Form.Item>
          <Form.Item name="designation" label="Designation" rules={[{ required: true }]}>
            <Select placeholder="Select designation" options={desigOpts} showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item name="department" label="Department" rules={[{ required: true }]}>
            <Select placeholder="Select department" options={deptOpts} showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item name="branch" label="Branch" rules={[{ required: true }]}>
            <Select placeholder="Select branch" options={branchOpts} showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ type: 'email' }]}>
            <Input placeholder="Email" />
          </Form.Item>
          <Form.Item name="phone" label="Phone">
            <Input placeholder="Phone" />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select options={[{ label: 'Active', value: 'Active' }, { label: 'Inactive', value: 'Inactive' }]} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default Employees;
