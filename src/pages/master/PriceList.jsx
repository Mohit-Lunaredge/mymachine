import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, InputNumber, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { priceListApi } from '../../api/client';

const PriceList = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPriceLists = async () => {
    setLoading(true);
    try {
      const result = await priceListApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceLists();
  }, []);

  const getDate = (val) => {
    if (!val) return '-';
    if (dayjs.isDayjs(val)) return val.format('YYYY-MM-DD');
    return val;
  };

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    {
      title: 'Valid From',
      dataIndex: 'valid_from',
      key: 'valid_from',
      width: 120,
      render: (_, r) => getDate(r.valid_from ?? r.validFrom),
    },
    {
      title: 'Valid To',
      dataIndex: 'valid_to',
      key: 'valid_to',
      width: 120,
      render: (_, r) => getDate(r.valid_to ?? r.validTo),
    },
    {
      title: 'Products Count',
      dataIndex: 'products_count',
      key: 'products_count',
      width: 120,
      align: 'right',
      render: (_, r) => r.products_count ?? r.productsCount ?? '-',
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
            title="Delete price list"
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
      await priceListApi.delete(id);
      message.success('Price list deleted successfully!');
      fetchPriceLists();
    } catch (err) {
      message.error(err?.message || 'Failed to delete price list');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    const validFrom = record.valid_from ?? record.validFrom;
    const validTo = record.valid_to ?? record.validTo;
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      valid_from: validFrom ? dayjs(validFrom) : undefined,
      valid_to: validTo ? dayjs(validTo) : undefined,
      products_count: record.products_count ?? record.productsCount ?? 0,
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
      const payload = {
        code: values.code,
        name: values.name,
        valid_from: values.valid_from ? dayjs(values.valid_from).format('YYYY-MM-DD') : undefined,
        valid_to: values.valid_to ? dayjs(values.valid_to).format('YYYY-MM-DD') : undefined,
        products_count: values.products_count ?? 0,
        status: values.status || 'Active',
      };
      if (editingId) {
        await priceListApi.update(editingId, payload);
        message.success('Price list updated successfully!');
      } else {
        await priceListApi.create(payload);
        message.success('Price list added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchPriceLists();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update price list' : 'Failed to add price list'));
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
          <h1 className="page-title">Price List</h1>
          <p className="page-subtitle">Manage product price lists</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Price List
        </Button>
      </div>

      <Card className="inner-card" title="Price List">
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
                  description="No price lists yet. Click 'Add Price List' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Price List' : 'Add Price List'}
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
            rules={[{ required: true, message: 'Please enter price list code' }]}
          >
            <Input placeholder="Enter price list code" />
          </Form.Item>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter price list name' }]}
          >
            <Input placeholder="Enter price list name" />
          </Form.Item>
          <Form.Item name="valid_from" label="Valid From">
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="valid_to" label="Valid To">
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="products_count" label="Products Count">
            <InputNumber style={{ width: '100%' }} placeholder="Enter number of products" min={0} />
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

export default PriceList;
