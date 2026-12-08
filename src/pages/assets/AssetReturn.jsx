import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, DatePicker, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { assetReturnApi, assetMasterApi } from '../../api/client';

const AssetReturn = () => {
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
      const result = await assetReturnApi.getAll();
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
    { title: 'Returned By', dataIndex: 'returnedBy', key: 'returnedBy', width: 150 },
    { title: 'Return Date', dataIndex: 'returnDate', key: 'returnDate', width: 120 },
    { title: 'Condition', dataIndex: 'condition', key: 'condition', width: 120 },
    { title: 'Reason', dataIndex: 'reason', key: 'reason' },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => (
        <Tag color={status === 'Returned' ? 'green' : 'orange'}>{status || 'Returned'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm title="Delete return" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
            <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const showModal = () => { setEditingId(null); form.resetFields(); setIsModalVisible(true); };
  const handleDelete = async (id) => {
    try {
      await assetReturnApi.delete(id);
      message.success('Return deleted!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete');
    }
  };
  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      assetCode: record.assetCode,
      assetName: record.assetName,
      returnedBy: record.returnedBy,
      returnDate: record.returnDate ? dayjs(record.returnDate) : null,
      condition: record.condition,
      reason: record.reason,
      status: record.status || 'Returned',
    });
    setIsModalVisible(true);
  };
  const handleCancel = () => { setIsModalVisible(false); setEditingId(null); form.resetFields(); };
  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        assetCode: values.assetCode,
        assetName: values.assetName,
        returnedBy: values.returnedBy,
        returnDate: values.returnDate ? dayjs(values.returnDate).format('YYYY-MM-DD') : null,
        condition: values.condition,
        reason: values.reason,
        status: values.status || 'Returned',
      };
      if (editingId) {
        await assetReturnApi.update(editingId, payload);
        message.success('Return updated!');
      } else {
        await assetReturnApi.create(payload);
        message.success('Return added!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Asset Return</h1>
          <p className="page-subtitle">Manage asset returns from employees</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>Add Return</Button>
      </div>
      <Card className="inner-card" title="Asset Returns">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="No returns yet. Click Add Return to add one." image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
          />
        </Spin>
      </Card>
      <Modal title={editingId ? 'Edit Return' : 'Add Return'} open={isModalVisible} onOk={() => form.submit()} onCancel={handleCancel} confirmLoading={submitting} width={600} maskClosable={false} destroyOnClose okText={editingId ? 'Update' : 'Add'} okButtonProps={{ type: 'button', htmlType: 'button' }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="assetCode" label="Asset Code" rules={[{ required: true }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label" disabled={!!editingId} options={assetMasters.map((m) => ({ label: `${m.code} - ${m.name}`, value: m.code }))} />
          </Form.Item>
          <Form.Item name="assetName" label="Asset Name" rules={[{ required: true }]}>
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item name="returnedBy" label="Returned By" rules={[{ required: true }]}>
            <Input placeholder="Enter employee name" />
          </Form.Item>
          <Form.Item name="returnDate" label="Return Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="condition" label="Condition">
            <Input placeholder="e.g. Good, Damaged" />
          </Form.Item>
          <Form.Item name="reason" label="Reason">
            <Input.TextArea placeholder="Enter reason" rows={3} />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={[{ label: 'Returned', value: 'Returned' }, { label: 'Pending', value: 'Pending' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AssetReturn;

