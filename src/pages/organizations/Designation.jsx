import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { designationApi, departmentApi } from '../../api/client';

const Designation = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchDesignations = async () => {
    setLoading(true);
    try {
      const result = await designationApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const result = await departmentApi.getAll();
      setDepartments(Array.isArray(result) ? result : []);
    } catch {
      setDepartments([]);
    }
  };

  useEffect(() => {
    fetchDesignations();
    fetchDepartments();
  }, []);

  const columns = [
    { title: 'Designation Name', dataIndex: 'name', key: 'name' },
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Level', dataIndex: 'level', key: 'level', width: 120 },
    { title: 'Department', dataIndex: 'department', key: 'department', width: 150 },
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
      width: 150,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Delete designation"
            description={`Are you sure you want to delete "${record.name}"?`}
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Delete
            </Button>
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
      await designationApi.delete(id);
      message.success('Designation deleted successfully!');
      fetchDesignations();
    } catch (err) {
      message.error(err?.message || 'Failed to delete designation');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      code: record.code,
      level: record.level,
      department: record.department,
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
        await designationApi.update(editingId, payload);
        message.success('Designation updated successfully!');
      } else {
        await designationApi.create(payload);
        message.success('Designation added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchDesignations();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update designation' : 'Failed to add designation'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const LEVEL_OPTIONS = [
    { label: 'C-Level', value: 'C-Level' },
    { label: 'Senior', value: 'Senior' },
    { label: 'Middle', value: 'Middle' },
    { label: 'Junior', value: 'Junior' },
    { label: 'Entry', value: 'Entry' },
  ];
  const FALLBACK_DEPTS = ['Executive', 'Finance', 'Operations', 'All', 'IT', 'HR', 'Sales & Marketing'];
  const deptNames = [...new Set([...departments.map((d) => d.name), ...FALLBACK_DEPTS])];
  const departmentOptions = deptNames.map((n) => ({ label: n, value: n }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Designation</h1>
          <p className="page-subtitle">Manage job designations and positions</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Designation
        </Button>
      </div>

      <Card className="inner-card" title="Designation List">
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
                  description="No designations yet. Click 'Add Designation' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Designation' : 'Add Designation'}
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
            label="Designation Name"
            rules={[{ required: true, message: 'Please enter designation name' }]}
          >
            <Input placeholder="e.g. Manager, Executive" />
          </Form.Item>
          <Form.Item
            name="code"
            label="Code"
            rules={[{ required: true, message: 'Please enter designation code' }]}
          >
            <Input placeholder="e.g. MGR, EXE" />
          </Form.Item>
          <Form.Item name="level" label="Level">
            <Select placeholder="Select level" allowClear options={LEVEL_OPTIONS} />
          </Form.Item>
          <Form.Item name="department" label="Department">
            <Select
              placeholder="Select department"
              showSearch
              optionFilterProp="label"
              allowClear
              options={departmentOptions}
            />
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

export default Designation;
