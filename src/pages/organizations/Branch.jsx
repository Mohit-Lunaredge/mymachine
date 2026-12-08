import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { branchApi, companyApi, locationApi } from '../../api/client';

const Branch = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const result = await branchApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const result = await companyApi.getAll();
      setCompanies(Array.isArray(result) ? result : []);
    } catch {
      setCompanies([]);
    }
  };

  const fetchLocations = async () => {
    try {
      const result = await locationApi.getAll();
      setLocations(Array.isArray(result) ? result : []);
    } catch {
      setLocations([]);
    }
  };

  useEffect(() => {
    fetchBranches();
    fetchCompanies();
    fetchLocations();
  }, []);

  const columns = [
    { title: 'Branch Name', dataIndex: 'name', key: 'name' },
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Company', dataIndex: 'company', key: 'company' },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    { title: 'Manager', dataIndex: 'manager', key: 'manager', width: 150 },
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
            title="Delete branch"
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
      await branchApi.delete(id);
      message.success('Branch deleted successfully!');
      fetchBranches();
    } catch (err) {
      message.error(err?.message || 'Failed to delete branch');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      company: record.company,
      location: record.location,
      manager: record.manager,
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
        await branchApi.update(editingId, payload);
        message.success('Branch updated successfully!');
      } else {
        await branchApi.create(payload);
        message.success('Branch added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchBranches();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update branch' : 'Failed to add branch'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const FALLBACK_COMPANIES = ['MEKA Industries Ltd', 'MEKA Construction Pvt Ltd', 'MEKA Infrastructure Ltd'];
  const FALLBACK_LOCATIONS = ['Head Office', 'Branch Office - Delhi', 'Warehouse - Pune', 'Regional Office - Bangalore', 'Distribution Center - Hyderabad'];
  const companyOptions = companies.length > 0
    ? companies.map((c) => ({ label: c.name, value: c.name }))
    : FALLBACK_COMPANIES.map((n) => ({ label: n, value: n }));
  const locationOptions = locations.length > 0
    ? locations.map((l) => ({ label: l.name, value: l.name }))
    : FALLBACK_LOCATIONS.map((n) => ({ label: n, value: n }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Branch</h1>
          <p className="page-subtitle">Manage branch offices and locations</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Branch
        </Button>
      </div>

      <Card className="inner-card" title="Branch List">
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
                  description="No branches yet. Click 'Add Branch' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Branch' : 'Add Branch'}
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
            label="Branch Name"
            rules={[{ required: true, message: 'Please enter branch name' }]}
          >
            <Input placeholder="e.g. Mumbai Branch" />
          </Form.Item>
          <Form.Item
            name="code"
            label="Code"
            rules={[{ required: true, message: 'Please enter branch code' }]}
          >
            <Input placeholder="e.g. BR001" />
          </Form.Item>
          <Form.Item
            name="company"
            label="Company"
            rules={[{ required: true, message: 'Please select company' }]}
          >
            <Select
              placeholder="Select company"
              showSearch
              optionFilterProp="label"
              allowClear={false}
              options={companyOptions}
            />
          </Form.Item>
          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please select location' }]}
          >
            <Select
              placeholder="Select location"
              showSearch
              optionFilterProp="label"
              allowClear={false}
              options={locationOptions}
            />
          </Form.Item>
          <Form.Item name="manager" label="Manager">
            <Input placeholder="Enter manager name" />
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

export default Branch;
