import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { hsnCodeApi } from '../../api/client';

const HsnCode = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchHsnCodes = async () => {
    setLoading(true);
    try {
      const result = await hsnCodeApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHsnCodes();
  }, []);

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    {
      title: 'GST Rate (%)',
      dataIndex: 'gstRate',
      key: 'gstRate',
      width: 120,
      align: 'right',
      render: (value) => (value != null ? `${value}%` : '-'),
    },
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
            title="Delete HSN code"
            description={`Are you sure you want to delete "${record.code}"?`}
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
      await hsnCodeApi.delete(id);
      message.success('HSN code deleted successfully!');
      fetchHsnCodes();
    } catch (err) {
      message.error(err?.message || 'Failed to delete HSN code');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      code: record.code,
      description: record.description,
      gstRate: record.gstRate,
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
        await hsnCodeApi.update(editingId, payload);
        message.success('HSN Code updated successfully!');
      } else {
        await hsnCodeApi.create(payload);
        message.success('HSN Code added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchHsnCodes();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update HSN code' : 'Failed to add HSN code'));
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
          <h1 className="page-title">HSN Code</h1>
          <p className="page-subtitle">Manage HSN codes and descriptions</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add HSN Code
        </Button>
      </div>

      <Card className="inner-card" title="HSN Code List">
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
                  description="No HSN codes yet. Click 'Add HSN Code' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit HSN Code' : 'Add HSN Code'}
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
            rules={[{ required: true, message: 'Please enter HSN code' }]}
          >
            <Input placeholder="Enter HSN code" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input.TextArea placeholder="Enter description" rows={3} />
          </Form.Item>
          <Form.Item
            name="gstRate"
            label="GST Rate (%)"
            rules={[{ required: true, message: 'Please enter GST rate' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter GST rate"
              min={0}
              max={100}
              step={0.01}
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

export default HsnCode;
