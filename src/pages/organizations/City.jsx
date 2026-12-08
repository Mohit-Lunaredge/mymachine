import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { cityApi, stateApi } from '../../api/client';

// Fallback states when API returns empty - ensures Add City always works
const FALLBACK_STATES = [
  'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Telangana',
  'West Bengal', 'Rajasthan', 'Uttar Pradesh', 'Madhya Pradesh', 'Punjab', 'Haryana', 'Bihar', 'Jharkhand', 'Andhra Pradesh',
];

const City = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCities = async () => {
    setLoading(true);
    try {
      const result = await cityApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStates = async () => {
    try {
      const result = await stateApi.getAll();
      setStates(Array.isArray(result) ? result : []);
    } catch {
      setStates([]);
    }
  };

  useEffect(() => {
    fetchCities();
    fetchStates();
  }, []);

  const columns = [
    { title: 'City Name', dataIndex: 'name', key: 'name' },
    { title: 'State', dataIndex: 'state', key: 'state' },
    { title: 'Country', dataIndex: 'country', key: 'country', width: 120 },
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
            title="Delete city"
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
      await cityApi.delete(id);
      message.success('City deleted successfully!');
      fetchCities();
    } catch (err) {
      message.error(err?.message || 'Failed to delete city');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      name: record.name,
      state: record.state,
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
        await cityApi.update(editingId, payload);
        message.success('City updated successfully!');
      } else {
        await cityApi.create(payload);
        message.success('City added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchCities();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update city' : 'Failed to add city'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const stateOptions = states.length > 0
    ? states.map((s) => ({ label: `${s.name} (${s.country || 'India'})`, value: s.name }))
    : FALLBACK_STATES.map((name) => ({ label: `${name} (India)`, value: name }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">City</h1>
          <p className="page-subtitle">Manage city information</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add City
        </Button>
      </div>

      <Card className="inner-card" title="City List">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t, r) => `${r[0]}-${r[1]} of ${t} items`, pageSizeOptions: ['10', '20', '50', '100'] }}
            locale={{
              emptyText: (
                <Empty
                  description="No cities yet. Click 'Add City' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit City' : 'Add City'}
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
            label="City Name"
            rules={[{ required: true, message: 'Please enter city name' }]}
          >
            <Input placeholder="e.g. Mumbai, Delhi, Bangalore" />
          </Form.Item>
          <Form.Item
            name="state"
            label="State"
            rules={[{ required: true, message: 'Please select state' }]}
          >
            <Select
              placeholder="Select state"
              showSearch
              optionFilterProp="label"
              allowClear={false}
              options={stateOptions}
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

export default City;
