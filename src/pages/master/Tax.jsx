import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { taxApi } from '../../api/client';

const TAX_TYPE_OPTIONS = [
  { label: 'GST', value: 'GST' },
  { label: 'IGST', value: 'IGST' },
  { label: 'CGST', value: 'CGST' },
  { label: 'SGST', value: 'SGST' },
  { label: 'VAT', value: 'VAT' },
  { label: 'Service Tax', value: 'Service Tax' },
];

const Tax = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchTaxes = async () => {
    setLoading(true);
    try {
      const result = await taxApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaxes();
  }, []);

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Name', dataIndex: 'name', key: 'name', width: 150 },
    {
      title: 'Rate (%)',
      dataIndex: 'rate',
      key: 'rate',
      width: 100,
      align: 'right',
      render: (value) => (value != null ? `${value}%` : '-'),
    },
    { title: 'Type', dataIndex: 'type', key: 'type', width: 100 },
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
            title="Delete tax"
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
      await taxApi.delete(id);
      message.success('Tax deleted successfully!');
      fetchTaxes();
    } catch (err) {
      message.error(err?.message || 'Failed to delete tax');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      rate: record.rate,
      type: record.type,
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
        await taxApi.update(editingId, payload);
        message.success('Tax updated successfully!');
      } else {
        await taxApi.create(payload);
        message.success('Tax added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchTaxes();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update tax' : 'Failed to add tax'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tax</h1>
          <p className="page-subtitle">Manage tax rates and types</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Tax
        </Button>
      </div>

      <Card className="inner-card" title="Tax List">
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
                  description="No taxes yet. Click 'Add Tax' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Tax' : 'Add Tax'}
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
            name="code"
            label="Code"
            rules={[{ required: true, message: 'Please enter tax code' }]}
          >
            <Input placeholder="Enter tax code" />
          </Form.Item>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter tax name' }]}
          >
            <Input placeholder="Enter tax name" />
          </Form.Item>
          <Form.Item
            name="rate"
            label="Rate (%)"
            rules={[{ required: true, message: 'Please enter tax rate' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter tax rate"
              min={0}
              max={100}
              step={0.01}
            />
          </Form.Item>
          <Form.Item
            name="type"
            label="Type"
            rules={[{ required: true, message: 'Please select tax type' }]}
          >
            <Select placeholder="Select tax type" options={TAX_TYPE_OPTIONS} />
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

export default Tax;
