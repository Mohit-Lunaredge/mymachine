import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { assetApi, assetMasterApi, locationApi } from '../../api/client';

const AssetList = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [assetMasters, setAssetMasters] = useState([]);
  const [locations, setLocations] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await assetApi.getAll();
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
        const [m, l] = await Promise.all([assetMasterApi.getAll(), locationApi.getAll()]);
        setAssetMasters(Array.isArray(m) ? m : []);
        setLocations(Array.isArray(l) ? l : []);
      } catch {
        setAssetMasters([]);
        setLocations([]);
      }
    };
    loadOptions();
  }, []);

  const columns = [
    { title: 'Asset Code', dataIndex: 'code', key: 'code', width: 120 },
    { title: 'Asset Name', dataIndex: 'name', key: 'name' },
    { title: 'Category', dataIndex: 'category', key: 'category', width: 150 },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 120 },
    {
      title: 'Purchase Value (₹)',
      dataIndex: 'purchaseValue',
      key: 'purchaseValue',
      width: 150,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'),
    },
    {
      title: 'Current Value (₹)',
      dataIndex: 'currentValue',
      key: 'currentValue',
      width: 150,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'),
    },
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
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete asset"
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
      await assetApi.delete(id);
      message.success('Asset deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete asset');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      location: record.location,
      purchaseValue: record.purchaseValue,
      currentValue: record.currentValue,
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
      const purchaseValue = values.purchaseValue ?? 0;
      const currentValue = values.currentValue ?? purchaseValue;
      const payload = {
        code: values.code,
        location: values.location,
        purchaseValue,
        currentValue,
        status: values.status || 'Active',
      };
      if (editingId) {
        await assetApi.update(editingId, payload);
        message.success('Asset updated successfully!');
      } else {
        await assetApi.create(payload);
        message.success('Asset added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update asset' : 'Failed to add asset'));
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
          <h1 className="page-title">Asset List</h1>
          <p className="page-subtitle">View all assets and their details</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Asset
        </Button>
      </div>

      <Card className="inner-card" title="Asset List">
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
                  description="No assets yet. Click 'Add Asset' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Asset' : 'Add Asset'}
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
            label="Asset Code (from Asset Master)"
            rules={[{ required: true, message: 'Please enter asset code' }]}
          >
            <Select
              placeholder="Select asset master"
              showSearch
              optionFilterProp="label"
              disabled={!!editingId}
              options={assetMasters.map((m) => ({ label: `${m.code} - ${m.name}`, value: m.code }))}
            />
          </Form.Item>
          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please enter location' }]}
          >
            <Select
              placeholder="Select location"
              showSearch
              optionFilterProp="label"
              options={locations.map((l) => ({ label: l.name, value: l.name }))}
            />
          </Form.Item>
          <Form.Item
            name="purchaseValue"
            label="Purchase Value (₹)"
            rules={[{ required: true, message: 'Please enter purchase value' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="Enter purchase value" min={0} step={0.01} />
          </Form.Item>
          <Form.Item name="currentValue" label="Current Value (₹)">
            <InputNumber style={{ width: '100%' }} placeholder="Enter current value" min={0} step={0.01} />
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

export default AssetList;
