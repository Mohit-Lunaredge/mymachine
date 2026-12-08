import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, InputNumber, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { hireAssetReturnApi } from '../../api/client';

const HireAssetReturn = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await hireAssetReturnApi.getAll();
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
    { title: 'Returned By', dataIndex: 'returnedBy', key: 'returnedBy', width: 150 },
    { title: 'Return Date', dataIndex: 'returnDate', key: 'returnDate', width: 120 },
    { title: 'Condition', dataIndex: 'condition', key: 'condition', width: 120 },
    {
      title: 'Charges (₹)',
      dataIndex: 'charges',
      key: 'charges',
      width: 130,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const colorMap = { Returned: 'green', Pending: 'orange', Overdue: 'red' };
        return <Tag color={colorMap[status] || 'default'}>{status || 'Pending'}</Tag>;
      },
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
            title="Delete return"
            description={`Are you sure you want to delete "${record.refNo}"?`}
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
      await hireAssetReturnApi.delete(id);
      message.success('Return record deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete return record');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      refNo: record.refNo,
      assetName: record.assetName,
      returnedBy: record.returnedBy,
      returnDate: record.returnDate ? dayjs(record.returnDate) : null,
      condition: record.condition,
      charges: record.charges,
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
      const payload = {
        refNo: values.refNo,
        assetName: values.assetName,
        returnedBy: values.returnedBy,
        returnDate: values.returnDate ? dayjs(values.returnDate).format('YYYY-MM-DD') : null,
        condition: values.condition,
        charges: values.charges ?? 0,
        status: values.status || 'Pending',
      };
      if (editingId) {
        await hireAssetReturnApi.update(editingId, payload);
        message.success('Return record updated successfully!');
      } else {
        await hireAssetReturnApi.create(payload);
        message.success('Return record added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update return record' : 'Failed to add return record'));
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
          <h1 className="page-title">Hire Asset Return</h1>
          <p className="page-subtitle">Manage return of hired assets</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Return
        </Button>
      </div>

      <Card className="inner-card" title="Hire Asset Returns">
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
                  description="No returns yet. Click 'Add Return' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Return' : 'Add Return'}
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
            <Input placeholder="Enter reference number" />
          </Form.Item>
          <Form.Item
            name="assetName"
            label="Asset Name"
            rules={[{ required: true, message: 'Please enter asset name' }]}
          >
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item
            name="returnedBy"
            label="Returned By"
            rules={[{ required: true, message: 'Please enter returned by' }]}
          >
            <Input placeholder="Enter person name" />
          </Form.Item>
          <Form.Item
            name="returnDate"
            label="Return Date"
            rules={[{ required: true, message: 'Please select return date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="condition" label="Condition">
            <Input placeholder="e.g. Good, Damaged" />
          </Form.Item>
          <Form.Item name="charges" label="Charges (₹)">
            <InputNumber style={{ width: '100%' }} placeholder="Enter charges" min={0} step={0.01} />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Input placeholder="e.g. Returned, Pending" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HireAssetReturn;
