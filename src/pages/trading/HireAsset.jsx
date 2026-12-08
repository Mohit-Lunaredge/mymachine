import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, InputNumber, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { hireAssetApi } from '../../api/client';

const HireAsset = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await hireAssetApi.getAll();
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

  const columns = [
    { title: 'Ref. No.', dataIndex: 'refNo', key: 'refNo', width: 150 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Vendor', dataIndex: 'vendor', key: 'vendor' },
    { title: 'Hire Date', dataIndex: 'hireDate', key: 'hireDate', width: 120 },
    { title: 'Return Date', dataIndex: 'returnDate', key: 'returnDate', width: 120 },
    {
      title: 'Rate (₹)',
      dataIndex: 'rate',
      key: 'rate',
      width: 120,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'),
    },
    { title: 'Qty', dataIndex: 'qty', key: 'qty', width: 80, align: 'right' },
    {
      title: 'Amount (₹)',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => <Tag color={status === 'Active' ? 'green' : 'orange'}>{status || 'Active'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete hire asset"
            description={`Are you sure you want to delete "${record.refNo}"?`}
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
      await hireAssetApi.delete(id);
      message.success('Hire asset deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete hire asset');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      refNo: record.refNo,
      assetName: record.assetName,
      vendor: record.vendor,
      hireDate: record.hireDate ? dayjs(record.hireDate) : null,
      returnDate: record.returnDate ? dayjs(record.returnDate) : null,
      qty: record.qty,
      rate: record.rate,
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
      const qty = values.qty ?? 0;
      const rate = values.rate ?? 0;
      const amount = qty * rate;
      const payload = {
        refNo: values.refNo,
        assetName: values.assetName,
        vendor: values.vendor,
        hireDate: values.hireDate ? dayjs(values.hireDate).format('YYYY-MM-DD') : null,
        returnDate: values.returnDate ? dayjs(values.returnDate).format('YYYY-MM-DD') : null,
        qty,
        rate,
        amount,
        status: values.status || 'Active',
      };
      if (editingId) {
        await hireAssetApi.update(editingId, payload);
        message.success('Hire asset updated successfully!');
      } else {
        await hireAssetApi.create(payload);
        message.success('Hire asset added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update hire asset' : 'Failed to add hire asset'));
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
          <h1 className="page-title">Hire Asset</h1>
          <p className="page-subtitle">Manage asset hiring transactions</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Hire Asset
        </Button>
      </div>
      
      <Card className="inner-card" title="Hire Asset List">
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
                  description="No hire assets yet. Click 'Add Hire Asset' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Hire Asset' : 'Add Hire Asset'}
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
            name="refNo"
            label="Reference Number"
            rules={[{ required: true, message: 'Please enter reference number' }]}
          >
            <Input placeholder="Enter reference number" disabled={!!editingId} />
          </Form.Item>
          <Form.Item
            name="assetName"
            label="Asset Name"
            rules={[{ required: true, message: 'Please enter asset name' }]}
          >
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item
            name="vendor"
            label="Vendor"
            rules={[{ required: true, message: 'Please enter vendor' }]}
          >
            <Input placeholder="Enter vendor name" />
          </Form.Item>
          <Form.Item
            name="hireDate"
            label="Hire Date"
            rules={[{ required: true, message: 'Please select hire date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item
            name="returnDate"
            label="Return Date"
            rules={[{ required: true, message: 'Please select return date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item
            name="qty"
            label="Quantity"
            rules={[{ required: true, message: 'Please enter quantity' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="Enter quantity" min={0} />
          </Form.Item>
          <Form.Item
            name="rate"
            label="Rate (₹)"
            rules={[{ required: true, message: 'Please enter rate' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter rate"
              min={0}
              step={0.01}
            />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { label: 'Active', value: 'Active' },
                { label: 'Completed', value: 'Completed' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HireAsset;

