import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, DatePicker, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { assetAssignApi, assetMasterApi, departmentApi, locationApi } from '../../api/client';

const AssetAssign = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [assetMasters, setAssetMasters] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await assetAssignApi.getAll();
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
        const [m, d, l] = await Promise.all([
          assetMasterApi.getAll(),
          departmentApi.getAll(),
          locationApi.getAll(),
        ]);
        setAssetMasters(Array.isArray(m) ? m : []);
        setDepartments(Array.isArray(d) ? d : []);
        setLocations(Array.isArray(l) ? l : []);
      } catch {
        setAssetMasters([]);
        setDepartments([]);
        setLocations([]);
      }
    };
    loadOptions();
  }, []);

  const columns = [
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Assigned To', dataIndex: 'assignedTo', key: 'assignedTo', width: 150 },
    { title: 'Department', dataIndex: 'department', key: 'department', width: 150 },
    { title: 'Location', dataIndex: 'location', key: 'location', width: 120 },
    { title: 'Assign Date', dataIndex: 'assignDate', key: 'assignDate', width: 120 },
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
            description={`Are you sure you want to delete this assignment?`}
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
      await assetAssignApi.delete(id);
      message.success('Assignment deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete assignment');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      assetCode: record.assetCode,
      assetName: record.assetName,
      assignedTo: record.assignedTo,
      department: record.department,
      location: record.location,
      assignDate: record.assignDate ? dayjs(record.assignDate) : null,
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
        assetCode: values.assetCode,
        assetName: values.assetName,
        assignedTo: values.assignedTo,
        department: values.department,
        location: values.location,
        assignDate: values.assignDate ? dayjs(values.assignDate).format('YYYY-MM-DD') : null,
        status: values.status || 'Assigned',
      };
      if (editingId) {
        await assetAssignApi.update(editingId, payload);
        message.success('Assignment updated successfully!');
      } else {
        await assetAssignApi.create(payload);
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
          <h1 className="page-title">Asset Assign</h1>
          <p className="page-subtitle">Assign assets to employees or departments</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Assign Asset
        </Button>
      </div>

      <Card className="inner-card" title="Asset Assignments">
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
                  description="No assignments yet. Click 'Assign Asset' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Asset Assignment' : 'Assign Asset'}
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
            name="assignedTo"
            label="Assigned To"
            rules={[{ required: true, message: 'Please enter assigned to' }]}
          >
            <Input placeholder="Enter employee name" />
          </Form.Item>
          <Form.Item
            name="department"
            label="Department"
            rules={[{ required: true, message: 'Please select department' }]}
          >
            <Select
              placeholder="Select department"
              showSearch
              optionFilterProp="label"
              options={departments.map((d) => ({ label: d.name, value: d.name }))}
            />
          </Form.Item>
          <Form.Item
            name="location"
            label="Location"
            rules={[{ required: true, message: 'Please select location' }]}
          >
            <Select
              placeholder="Select location"
              showSearch
              optionFilterProp="label"
              options={locations.map((l) => ({ label: l.name, value: l.name }))}
            />
          </Form.Item>
          <Form.Item
            name="assignDate"
            label="Assign Date"
            rules={[{ required: true, message: 'Please select assign date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { label: 'Assigned', value: 'Assigned' },
                { label: 'Returned', value: 'Returned' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AssetAssign;
