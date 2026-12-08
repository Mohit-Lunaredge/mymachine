import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, InputNumber, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { assetOutApi } from '../../api/client';
import './AssetOut.css';

const AssetOut = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await assetOutApi.getAll();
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
    { title: 'Invoice', dataIndex: 'invoice', key: 'invoice', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Customer', dataIndex: 'customer', key: 'customer', width: 150 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate', width: 120 },
    { title: 'Qty', dataIndex: 'qty', key: 'qty', width: 80, align: 'right' },
    {
      title: 'Rate (₹)',
      dataIndex: 'rate',
      key: 'rate',
      width: 120,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'),
    },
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
      render: (status) => <Tag color={status === 'Approved' ? 'green' : 'orange'}>{status || 'Pending'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete asset out"
            description={`Are you sure you want to delete "${record.invoice || record.assetName}"?`}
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
      await assetOutApi.delete(id);
      message.success('Asset Out deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete asset out');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      invoice: record.invoice,
      assetName: record.assetName,
      customer: record.customer,
      date: record.date ? dayjs(record.date) : null,
      dueDate: record.dueDate ? dayjs(record.dueDate) : null,
      qty: record.qty,
      rate: record.rate,
      remark: record.remark,
      status: record.status || 'Pending',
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
        invoice: values.invoice,
        assetName: values.assetName,
        customer: values.customer,
        date: values.date ? dayjs(values.date).format('YYYY-MM-DD') : null,
        dueDate: values.dueDate ? dayjs(values.dueDate).format('YYYY-MM-DD') : null,
        qty,
        rate,
        amount,
        remark: values.remark || '',
        status: values.status || 'Pending',
      };
      if (editingId) {
        await assetOutApi.update(editingId, payload);
        message.success('Asset Out updated successfully!');
      } else {
        await assetOutApi.create(payload);
        message.success('Asset Out added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update asset out' : 'Failed to add asset out'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  return (
    <div className="page-container">
      <div className="asset-out-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Asset Out</h1>
            <p className="page-subtitle">Manage outgoing assets</p>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
            Add Asset Out
          </Button>
        </div>

        <Card className="inner-card dashboard-card" title="Asset Out List" bordered={false}>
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
                    description="No asset out records yet. Click 'Add Asset Out' to add one."
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                ),
              }}
            />
          </Spin>
        </Card>
      </div>

      <Modal
        title={editingId ? 'Edit Asset Out' : 'Add Asset Out'}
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
          <Form.Item name="invoice" label="Invoice">
            <Input placeholder="Enter invoice number" />
          </Form.Item>
          <Form.Item
            name="assetName"
            label="Asset Name"
            rules={[{ required: true, message: 'Please enter asset name' }]}
          >
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item
            name="customer"
            label="Customer"
            rules={[{ required: true, message: 'Please enter customer' }]}
          >
            <Input placeholder="Enter customer name" />
          </Form.Item>
          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Please select date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="dueDate" label="Due Date">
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
            <InputNumber style={{ width: '100%' }} placeholder="Enter rate" min={0} step={0.01} />
          </Form.Item>
          <Form.Item name="remark" label="Remark">
            <Input.TextArea placeholder="Enter remark" rows={3} />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { label: 'Pending', value: 'Pending' },
                  { label: 'Approved', value: 'Approved' },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default AssetOut;
