import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { assetServiceApi, assetMasterApi } from '../../api/client';

const AssetService = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [assetMasters, setAssetMasters] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await assetServiceApi.getAll();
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
    assetMasterApi.getAll().then((m) => setAssetMasters(Array.isArray(m) ? m : [])).catch(() => setAssetMasters([]));
  }, []);

  const columns = [
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Service Type', dataIndex: 'serviceType', key: 'serviceType', width: 150 },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate', width: 120 },
    { title: 'Last Service Date', dataIndex: 'lastServiceDate', key: 'lastServiceDate', width: 150 },
    { title: 'Vendor', dataIndex: 'vendor', key: 'vendor', width: 180 },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const colorMap = { Active: 'green', Scheduled: 'blue', Overdue: 'red', Completed: 'default' };
        return <Tag color={colorMap[status] || 'default'}>{status || 'Scheduled'}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete service"
            description={`Are you sure you want to delete this service record?`}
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
      await assetServiceApi.delete(id);
      message.success('Service record deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete service record');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      assetCode: record.assetCode,
      assetName: record.assetName,
      serviceType: record.serviceType,
      dueDate: record.dueDate ? dayjs(record.dueDate) : null,
      lastServiceDate: record.lastServiceDate ? dayjs(record.lastServiceDate) : null,
      vendor: record.vendor,
      status: record.status || 'Scheduled',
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
        assetCode: values.assetCode,
        assetName: values.assetName,
        serviceType: values.serviceType,
        dueDate: values.dueDate ? dayjs(values.dueDate).format('YYYY-MM-DD') : null,
        lastServiceDate: values.lastServiceDate ? dayjs(values.lastServiceDate).format('YYYY-MM-DD') : null,
        vendor: values.vendor,
        status: values.status || 'Scheduled',
      };
      if (editingId) {
        await assetServiceApi.update(editingId, payload);
        message.success('Service record updated successfully!');
      } else {
        await assetServiceApi.create(payload);
        message.success('Service record added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update service record' : 'Failed to add service record'));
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
          <h1 className="page-title">Asset Service</h1>
          <p className="page-subtitle">Manage asset services, insurance, and maintenance schedules</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Service
        </Button>
      </div>

      <Card className="inner-card" title="Asset Service Records">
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
                  description="No service records yet. Click 'Add Service' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Asset Service' : 'Add Asset Service'}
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
            name="assetCode"
            label="Asset Code"
            rules={[{ required: true, message: 'Please select asset' }]}
          >
            <Select
              placeholder="Select asset"
              showSearch
              optionFilterProp="label"
              disabled={!!editingId}
              options={assetMasters.map((m) => ({ label: `${m.code} - ${m.name}`, value: m.code }))}
            />
          </Form.Item>
          <Form.Item
            name="assetName"
            label="Asset Name"
            rules={[{ required: true, message: 'Please enter asset name' }]}
          >
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item
            name="serviceType"
            label="Service Type"
            rules={[{ required: true, message: 'Please select service type' }]}
          >
            <Select
              options={[
                { label: 'Maintenance', value: 'Maintenance' },
                { label: 'Repair', value: 'Repair' },
                { label: 'Inspection', value: 'Inspection' },
                { label: 'Insurance', value: 'Insurance' },
                { label: 'Loan', value: 'Loan' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="dueDate"
            label="Due Date"
            rules={[{ required: true, message: 'Please select due date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="lastServiceDate" label="Last Service Date">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item
            name="vendor"
            label="Vendor"
            rules={[{ required: true, message: 'Please enter vendor' }]}
          >
            <Input placeholder="Enter vendor name" />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { label: 'Active', value: 'Active' },
                { label: 'Scheduled', value: 'Scheduled' },
                { label: 'Overdue', value: 'Overdue' },
                { label: 'Completed', value: 'Completed' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AssetService;
