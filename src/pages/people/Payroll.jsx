import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { payrollApi, employeeApi } from '../../api/client';

const Payroll = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const result = await payrollApi.getAll();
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
    fetchPayroll();
    fetchEmployees();
  }, []);

  const columns = [
    { title: 'Employee Code', dataIndex: 'employeeCode', key: 'employeeCode', width: 120 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Month', dataIndex: 'month', key: 'month', width: 150 },
    {
      title: 'Basic (₹)',
      dataIndex: 'basic',
      key: 'basic',
      width: 120,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN') : '-'),
    },
    {
      title: 'Allowances (₹)',
      dataIndex: 'allowances',
      key: 'allowances',
      width: 130,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN') : '-'),
    },
    {
      title: 'Deductions (₹)',
      dataIndex: 'deductions',
      key: 'deductions',
      width: 130,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN') : '-'),
    },
    {
      title: 'Net Salary (₹)',
      dataIndex: 'netSalary',
      key: 'netSalary',
      width: 130,
      align: 'right',
      render: (v) => (v != null ? Number(v).toLocaleString('en-IN') : '-'),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => <Tag color={status === 'Paid' ? 'green' : 'orange'}>{status || 'Pending'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm title="Delete payroll record?" description={`Delete record for ${record.name} - ${record.month}?`} onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No">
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
      month: record.month,
      basic: record.basic ?? 0,
      allowances: record.allowances ?? 0,
      deductions: record.deductions ?? 0,
      status: record.status || 'Pending',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await payrollApi.delete(id);
      message.success('Payroll record deleted!');
      fetchPayroll();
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
      const basic = values.basic ?? 0;
      const allowances = values.allowances ?? 0;
      const deductions = values.deductions ?? 0;
      const netSalary = basic + allowances - deductions;
      const payload = {
        employeeCode: values.employeeCode || values.employee,
        name: values.name,
        month: values.month,
        basic,
        allowances,
        deductions,
        netSalary,
        status: values.status || 'Pending',
      };
      if (editingId) {
        await payrollApi.update(editingId, payload);
        message.success('Payroll updated!');
      } else {
        await payrollApi.create(payload);
        message.success('Payroll added!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchPayroll();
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
          <h1 className="page-title">Payroll</h1>
          <p className="page-subtitle">Manage employee payroll and salary</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>Add Payroll</Button>
      </div>
      <Card className="inner-card" title="Payroll Records">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="No payroll records. Click Add Payroll." image={Empty.PRESENTED_IMAGE_SIMPLE} /> }}
          />
        </Spin>
      </Card>
      <Modal
        title={editingId ? 'Edit Payroll' : 'Add Payroll'}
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
          <Form.Item name="employeeCode" label="Employee" rules={[{ required: true, message: 'Select employee' }]}>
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
          <Form.Item name="month" label="Month" rules={[{ required: true }]}>
            <Input placeholder="e.g. January 2024" />
          </Form.Item>
          <Form.Item name="basic" label="Basic (₹)">
            <InputNumber style={{ width: '100%' }} min={0} step={1000} />
          </Form.Item>
          <Form.Item name="allowances" label="Allowances (₹)">
            <InputNumber style={{ width: '100%' }} min={0} step={1000} />
          </Form.Item>
          <Form.Item name="deductions" label="Deductions (₹)">
            <InputNumber style={{ width: '100%' }} min={0} step={1000} />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select options={[{ label: 'Pending', value: 'Pending' }, { label: 'Paid', value: 'Paid' }]} />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default Payroll;
