import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { hireAssetAssignApi } from '../../api/client';

const HireAssetAssign = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await hireAssetAssignApi.getAll();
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
    { title: 'Assigned To', dataIndex: 'assignedTo', key: 'assignedTo', width: 150 },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 150 },
    { title: 'Assign Date', dataIndex: 'assignDate', key: 'assignDate', width: 120 },
    { title: 'Expected Return', dataIndex: 'expectedReturn', key: 'expectedReturn', width: 130 },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => <Tag color={status === 'Assigned' ? 'green' : 'orange'}>{status || 'Assigned'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete assignment"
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
      await hireAssetAssignApi.delete(id);
      message.success('Assignment deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete assignment');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      refNo: record.refNo,
      assetName: record.assetName,
      assignedTo: record.assignedTo,
      location: record.location,
      assignDate: record.assignDate ? dayjs(record.assignDate) : null,
      expectedReturn: record.expectedReturn ? dayjs(record.expectedReturn) : null,
      status: record.status || 'Assigned',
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
        assignedTo: values.assignedTo,
        location: values.location,
        assignDate: values.assignDate ? dayjs(values.assignDate).format('YYYY-MM-DD') : null,
        expectedReturn: values.expectedReturn ? dayjs(values.expectedReturn).format('YYYY-MM-DD') : null,
        status: values.status || 'Assigned',
      };
      if (editingId) {
        await hireAssetAssignApi.update(editingId, payload);
        message.success('Assignment updated successfully!');
      } else {
        await hireAssetAssignApi.create(payload);
        message.success('Assignment added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update assignment' : 'Failed to add assignment'));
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
          <h1 className="page-title">Hire Asset Assign</h1>
          <p className="page-subtitle">Assign hired assets to employees or locations</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Assignment
        </Button>
      </div>

      <Card className="inner-card" title="Hire Asset Assignments">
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
                  description="No assignments yet. Click 'Add Assignment' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Assignment' : 'Add Assignment'}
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
            name="assignedTo"
            label="Assigned To"
            rules={[{ required: true, message: 'Please enter assigned to' }]}
          >
            <Input placeholder="Enter person name" />
          </Form.Item>
          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please enter location' }]}
          >
            <Input placeholder="Enter location" />
          </Form.Item>
          <Form.Item
            name="assignDate"
            label="Assign Date"
            rules={[{ required: true, message: 'Please select assign date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="expectedReturn" label="Expected Return">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Input placeholder="e.g. Assigned" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HireAssetAssign;

