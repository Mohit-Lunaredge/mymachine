import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, Select, InputNumber, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { leaveRecordApi, employeeApi } from '../../api/client';

const Leaves = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const result = await leaveRecordApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const result = await employeeApi.getAll();
      setEmployees(Array.isArray(result) ? result : []);
    } catch {
      setEmployees([]);
    }
  };

  useEffect(() => {
    fetchLeaves();
    fetchEmployees();
  }, []);

  const columns = [
    { title: 'Employee Code', dataIndex: 'employeeCode', key: 'employeeCode', width: 120 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Leave Type', dataIndex: 'leaveType', key: 'leaveType', width: 150, render: (v) => v || '-' },
    { title: 'From Date', dataIndex: 'fromDate', key: 'fromDate', width: 120, render: (v) => v || '-' },
    { title: 'To Date', dataIndex: 'toDate', key: 'toDate', width: 120, render: (v) => v || '-' },
    { title: 'Days', dataIndex: 'days', key: 'days', width: 80, align: 'right' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const colorMap = { Approved: 'green', Pending: 'orange', Rejected: 'red' };
        return <Tag color={colorMap[status]}>{status || 'Pending'}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm title="Delete leave record?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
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

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.setFieldsValue({
      employeeCode: record.employeeCode,
      name: record.name,
      leaveType: record.leaveType || record.leave_type,
      fromDate: record.fromDate || record.from_date ? dayjs(record.fromDate || record.from_date) : undefined,
      toDate: record.toDate || record.to_date ? dayjs(record.toDate || record.to_date) : undefined,
      days: record.days ?? 0,
      status: record.status || 'Pending',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await leaveRecordApi.delete(id);
      message.success('Leave record deleted!');
      fetchLeaves();
    } catch (err) {
      message.error(err?.message || 'Failed to delete');
    }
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
        employeeCode: values.employeeCode,
        name: values.name,
        leaveType: values.leaveType,
        fromDate: values.fromDate ? dayjs(values.fromDate).format('YYYY-MM-DD') : null,
        toDate: values.toDate ? dayjs(values.toDate).format('YYYY-MM-DD') : null,
        days: values.days ?? 0,
        status: values.status || 'Pending',
      };
      if (editingId) {
        await leaveRecordApi.update(editingId, payload);
        message.success('Leave updated!');
      } else {
        await leaveRecordApi.create(payload);
        message.success('Leave added!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchLeaves();
    } catch (err) {
      message.error(err?.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => form.submit();

  const empOptions = employees.map((e) => ({ label: `${e.code} - ${e.name}`, value: e.code }));
  const leaveTypeOpts = [
    { label: 'Sick Leave', value: 'Sick Leave' },
    { label: 'Casual Leave', value: 'Casual Leave' },
    { label: 'Annual Leave', value: 'Annual Leave' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Leaves</h1>
          <p className="page-subtitle">Manage employee leave requests</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>Add Leave</Button>
      </div>
      <Card className="inner-card" title="Leave Records">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="No leave records." image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
          />
        </Spin>
      </Card>
      <Modal
        title={editingId ? 'Edit Leave' : 'Add Leave'}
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
          <Form.Item name="employeeCode" label="Employee" rules={[{ required: true }]}>
            <Select
              placeholder="Select employee"
              showSearch
              optionFilterProp="label"
              options={empOptions}
              onChange={(code) => {
                const emp = employees.find((e) => e.code === code);
                if (emp) form.setFieldValue('name', emp.name);
              }}
            />
          </Form.Item>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Employee name" />
          </Form.Item>
          <Form.Item name="leaveType" label="Leave Type" rules={[{ required: true }]}>
            <Select placeholder="Select leave type" options={leaveTypeOpts} />
          </Form.Item>
          <Form.Item name="fromDate" label="From Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="toDate" label="To Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="days" label="Days">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select options={[{ label: 'Pending', value: 'Pending' }, { label: 'Approved', value: 'Approved' }, { label: 'Rejected', value: 'Rejected' }]} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default Leaves;
