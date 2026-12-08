import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { assetMasterApi, categoryApi, unitApi, hsnCodeApi } from '../../api/client';

const AssetMaster = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [hsnCodes, setHsnCodes] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await assetMasterApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [c, u, h] = await Promise.all([
          categoryApi.getAll(),
          unitApi.getAll(),
          hsnCodeApi.getAll(),
        ]);
        setCategories(Array.isArray(c) ? c : []);
        setUnits(Array.isArray(u) ? u : []);
        setHsnCodes(Array.isArray(h) ? h : []);
      } catch {
        setCategories([]);
        setUnits([]);
        setHsnCodes([]);
      }
    };
    loadOptions();
  }, []);

  const columns = [
    { title: 'Asset Code', dataIndex: 'code', key: 'code', width: 120 },
    { title: 'Asset Name', dataIndex: 'name', key: 'name' },
    { title: 'Category', dataIndex: 'category', key: 'category', width: 150 },
    { title: 'Brand', dataIndex: 'brand', key: 'brand', width: 120 },
    { title: 'Model', dataIndex: 'model', key: 'model', width: 120 },
    { title: 'Unit', dataIndex: 'unit', key: 'unit', width: 80 },
    { title: 'HSN Code', dataIndex: 'hsnCode', key: 'hsnCode', width: 100 },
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
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Delete asset master"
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
      await assetMasterApi.delete(id);
      message.success('Asset master deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete asset master');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      category: record.category,
      brand: record.brand,
      model: record.model,
      unit: record.unit,
      hsnCode: record.hsnCode,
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
        category: values.category,
        brand: values.brand || '',
        model: values.model || '',
        unit: values.unit || '',
        hsnCode: values.hsnCode || '',
        status: values.status || 'Active',
      };
      if (editingId) {
        await assetMasterApi.update(editingId, payload);
        message.success('Asset master updated successfully!');
      } else {
        await assetMasterApi.create(payload);
        message.success('Asset master added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update asset master' : 'Failed to add asset master'));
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
          <h1 className="page-title">Asset Master</h1>
          <p className="page-subtitle">Manage asset master data and specifications</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Asset Master
        </Button>
      </div>

      <Card className="inner-card" title="Asset Master List">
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
                  description="No asset masters yet. Click 'Add Asset Master' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Asset Master' : 'Add Asset Master'}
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
            label="Asset Code"
            rules={[{ required: true, message: 'Please enter asset code' }]}
          >
            <Input placeholder="Enter asset code" disabled={!!editingId} />
          </Form.Item>
          <Form.Item
            name="name"
            label="Asset Name"
            rules={[{ required: true, message: 'Please enter asset name' }]}
          >
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: 'Please select category' }]}
          >
            <Select
              placeholder="Select category"
              showSearch
              optionFilterProp="label"
              options={categories.map((c) => ({ label: c.name, value: c.name }))}
            />
          </Form.Item>
          <Form.Item name="brand" label="Brand">
            <Input placeholder="Enter brand" />
          </Form.Item>
          <Form.Item name="model" label="Model">
            <Input placeholder="Enter model" />
          </Form.Item>
          <Form.Item name="unit" label="Unit">
            <Select
              placeholder="Select unit"
              showSearch
              optionFilterProp="label"
              options={units.map((u) => ({ label: u.symbol || u.name, value: u.symbol || u.name }))}
            />
          </Form.Item>
          <Form.Item name="hsnCode" label="HSN Code">
            <Select
              placeholder="Select HSN code"
              showSearch
              optionFilterProp="label"
              options={hsnCodes.map((h) => ({ label: h.code, value: h.code }))}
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

export default AssetMaster;
