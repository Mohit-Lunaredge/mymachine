import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { productApi, categoryApi, unitApi, hsnCodeApi } from '../../api/client';

const Products = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [hsnCodes, setHsnCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const result = await productApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const [catRes, unitRes, hsnRes] = await Promise.all([
        categoryApi.getAll(),
        unitApi.getAll(),
        hsnCodeApi.getAll(),
      ]);
      setCategories(Array.isArray(catRes) ? catRes : []);
      setUnits(Array.isArray(unitRes) ? unitRes : []);
      setHsnCodes(Array.isArray(hsnRes) ? hsnRes : []);
    } catch {
      setCategories([]);
      setUnits([]);
      setHsnCodes([]);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOptions();
  }, []);

  const getDisplay = (item, fallback) => {
    if (!item) return fallback ?? '-';
    return typeof item === 'object' ? (item.name || item.code || item.id) : item;
  };

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 150,
      render: (_, record) => getDisplay(record.category ?? record.categoryId, record.categoryId),
    },
    {
      title: 'Unit',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
      render: (_, record) => getDisplay(record.unit ?? record.unitId, record.unitId),
    },
    {
      title: 'HSN Code',
      dataIndex: 'hsnCode',
      key: 'hsnCode',
      width: 100,
      render: (_, record) => getDisplay(record.hsnCode ?? record.hsnCodeId, record.hsnCodeId),
    },
    {
      title: 'Price (₹)',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      align: 'right',
      render: (value) =>
        value != null
          ? Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          : '-',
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
            title="Delete product"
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
      await productApi.delete(id);
      message.success('Product deleted successfully!');
      fetchProducts();
    } catch (err) {
      message.error(err?.message || 'Failed to delete product');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    const catId = record.category?.id ?? record.categoryId;
    const unitId = record.unit?.id ?? record.unitId;
    const hsnId = record.hsnCode?.id ?? record.hsnCodeId;
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      category: catId ?? undefined,
      unit: unitId ?? undefined,
      hsnCode: hsnId ?? undefined,
      price: record.price,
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
        categoryId: values.category,
        unitId: values.unit,
        hsnCodeId: values.hsnCode,
        price: values.price,
        status: values.status || 'Active',
      };
      if (editingId) {
        await productApi.update(editingId, payload);
        message.success('Product updated successfully!');
      } else {
        await productApi.create(payload);
        message.success('Product added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchProducts();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update product' : 'Failed to add product'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const categoryOptions = categories.map((c) => ({ label: c.name || c.code, value: c.id }));
  const unitOptions = units.map((u) => ({ label: u.name || u.code, value: u.id }));
  const hsnCodeOptions = hsnCodes.map((h) => ({ label: `${h.code} - ${h.description || ''}`, value: h.id }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage products and inventory items</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Product
        </Button>
      </div>

      <Card className="inner-card" title="Product List">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <Empty
                  description="No products yet. Click 'Add Product' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Product' : 'Add Product'}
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
            rules={[{ required: true, message: 'Please enter product code' }]}
          >
            <Input placeholder="Enter product code" />
          </Form.Item>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter product name' }]}
          >
            <Input placeholder="Enter product name" />
          </Form.Item>
          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select category' }]}
          >
            <Select placeholder="Select category" options={categoryOptions} />
          </Form.Item>
          <Form.Item
            name="unit"
            label="Unit"
            rules={[{ required: true, message: 'Please select unit' }]}
          >
            <Select placeholder="Select unit" options={unitOptions} />
          </Form.Item>
          <Form.Item name="hsnCode" label="HSN Code">
            <Select placeholder="Select HSN code" allowClear options={hsnCodeOptions} />
          </Form.Item>
          <Form.Item
            name="price"
            label="Price (₹)"
            rules={[{ required: true, message: 'Please enter price' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="Enter price" min={0} step={0.01} />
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

export default Products;
