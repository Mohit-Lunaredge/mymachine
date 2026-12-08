import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, DatePicker, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { assetTransferApi, assetMasterApi, locationApi } from '../../api/client';

const AssetTransfer = () => {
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
      const result = await assetTransferApi.getAll();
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
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'From Location', dataIndex: 'fromLocation', key: 'fromLocation', width: 150 },
    { title: 'To Location', dataIndex: 'toLocation', key: 'toLocation', width: 150 },
    { title: 'From Person', dataIndex: 'fromPerson', key: 'fromPerson', width: 150 },
    { title: 'To Person', dataIndex: 'toPerson', key: 'toPerson', width: 150 },
    { title: 'Transfer Date', dataIndex: 'transferDate', key: 'transferDate', width: 120 },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => {
        const colorMap = {
          'Transferred': 'green',
          'Pending': 'orange',
          'Cancelled': 'red'
        };
        return <Tag color={colorMap[status] || 'default'}>{status || 'Pending'}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm title="Delete transfer" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
            <Button type="link" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const showModal = () => { setEditingId(null); form.resetFields(); setIsModalVisible(true); };
  const handleDelete = async (id) => {
    try {
      await assetTransferApi.delete(id);
      message.success('Transfer deleted!');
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
      fromLocation: record.fromLocation,
      toLocation: record.toLocation,
      fromPerson: record.fromPerson,
      toPerson: record.toPerson,
      transferDate: record.transferDate ? dayjs(record.transferDate) : null,
      status: record.status || 'Pending',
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
        fromLocation: values.fromLocation,
        toLocation: values.toLocation,
        fromPerson: values.fromPerson,
        toPerson: values.toPerson,
        transferDate: values.transferDate ? dayjs(values.transferDate).format('YYYY-MM-DD') : null,
        status: values.status || 'Pending',
      };
      if (editingId) {
        await assetTransferApi.update(editingId, payload);
        message.success('Transfer updated!');
      } else {
        await assetTransferApi.create(payload);
        message.success('Transfer added!');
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
          <h1 className="page-title">Asset Transfer</h1>
          <p className="page-subtitle">Transfer assets between locations or persons</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>Add Transfer</Button>
      </div>
      <Card className="inner-card" title="Asset Transfers">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="No transfers yet. Click Add Transfer to add one." image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
          />
        </Spin>
      </Card>
      <Modal title={editingId ? 'Edit Transfer' : 'Add Transfer'} open={isModalVisible} onOk={() => form.submit()} onCancel={handleCancel} confirmLoading={submitting} width={600} maskClosable={false} destroyOnClose okText={editingId ? 'Update' : 'Add'} okButtonProps={{ type: 'button', htmlType: 'button' }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="assetCode" label="Asset Code" rules={[{ required: true }]}>
            <Select placeholder="Select asset" showSearch optionFilterProp="label" disabled={!!editingId} options={assetMasters.map((m) => ({ label: `${m.code} - ${m.name}`, value: m.code }))} />
          </Form.Item>
          <Form.Item name="assetName" label="Asset Name" rules={[{ required: true }]}>
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item name="fromLocation" label="From Location" rules={[{ required: true }]}>
            <Select placeholder="Select" showSearch optionFilterProp="label" options={locations.map((l) => ({ label: l.name, value: l.name }))} />
          </Form.Item>
          <Form.Item name="toLocation" label="To Location" rules={[{ required: true }]}>
            <Select placeholder="Select" showSearch optionFilterProp="label" options={locations.map((l) => ({ label: l.name, value: l.name }))} />
          </Form.Item>
          <Form.Item name="fromPerson" label="From Person">
            <Input placeholder="Enter from person" />
          </Form.Item>
          <Form.Item name="toPerson" label="To Person">
            <Input placeholder="Enter to person" />
          </Form.Item>
          <Form.Item name="transferDate" label="Transfer Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select options={[{ label: 'Pending', value: 'Pending' }, { label: 'Transferred', value: 'Transferred' }, { label: 'Cancelled', value: 'Cancelled' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AssetTransfer;

