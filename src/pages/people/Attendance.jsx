import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, Select, InputNumber, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { attendanceApi, employeeApi } from '../../api/client';

const Attendance = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const result = await attendanceApi.getAll();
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
    fetchAttendance();
    fetchEmployees();
  }, []);

  const columns = [
    { title: 'Employee Code', dataIndex: 'employeeCode', key: 'employeeCode', width: 120 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 120 },
    { title: 'Check In', dataIndex: 'checkIn', key: 'checkIn', width: 100, render: (v, r) => v || r.check_in || '-' },
    { title: 'Check Out', dataIndex: 'checkOut', key: 'checkOut', width: 100, render: (v, r) => v || r.check_out || '-' },
    { title: 'Hours', dataIndex: 'hours', key: 'hours', width: 80, align: 'right' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => <Tag color={status === 'Present' ? 'green' : 'red'}>{status || 'Present'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm title="Delete attendance record?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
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
      date: record.date ? dayjs(record.date) : undefined,
      checkIn: record.checkIn || record.check_in,
      checkOut: record.checkOut || record.check_out,
      hours: record.hours ?? 0,
      status: record.status || 'Present',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await attendanceApi.delete(id);
      message.success('Attendance record deleted!');
      fetchAttendance();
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
        date: values.date ? dayjs(values.date).format('YYYY-MM-DD') : null,
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        hours: values.hours ?? 0,
        status: values.status || 'Present',
      };
      if (editingId) {
        await attendanceApi.update(editingId, payload);
        message.success('Attendance updated!');
      } else {
        await attendanceApi.create(payload);
        message.success('Attendance added!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchAttendance();
    } catch (err) {
      message.error(err?.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => form.submit();

  const empOptions = employees.map((e) => ({ label: `${e.code} - ${e.name}`, value: e.code }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">Manage employee attendance records</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Attendance
        </Button>
      </div>
      
      <Card className="inner-card" title="Attendance Records">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="No attendance records. Click Add Attendance." image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Attendance' : 'Add Attendance'}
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
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item name="checkIn" label="Check In">
            <Input placeholder="e.g. 09:00:00" />
          </Form.Item>
          <Form.Item name="checkOut" label="Check Out">
            <Input placeholder="e.g. 18:00:00" />
          </Form.Item>
          <Form.Item name="hours" label="Hours">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select options={[{ label: 'Present', value: 'Present' }, { label: 'Absent', value: 'Absent' }]} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default Attendance;

