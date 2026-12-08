import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, Spin, Empty, App, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { dailyEquipmentLogApi } from '../../api/client';
import { useTablePagination } from '../../constants/tableConfig';

const DailyEquipmentLog = () => {
  const { message } = App.useApp();
  const pagination = useTablePagination(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await dailyEquipmentLogApi.getAll();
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
    { title: 'Date', dataIndex: 'logDate', key: 'logDate', width: 110 },
    { title: 'Company', dataIndex: 'company', key: 'company', ellipsis: true },
    { title: 'Project', dataIndex: 'project', key: 'project', ellipsis: true },
    { title: 'Equipment Type', dataIndex: 'equipmentType', key: 'equipmentType', width: 130 },
    { title: 'Equipment ID', dataIndex: 'equipmentIdNo', key: 'equipmentIdNo', width: 110 },
    { title: 'Vendor', dataIndex: 'vendorName', key: 'vendorName', ellipsis: true },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      render: (s) => <Tag color={s === 'Active' ? 'green' : 'red'}>{s || 'Active'}</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      align: 'center',
      render: (_, record) => (
        <div className="table-actions">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} className="action-btn-edit">
            Edit
          </Button>
          <Popconfirm
            title="Delete log"
            description="Are you sure you want to delete this log?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
            okButtonProps={{ type: 'primary', danger: true }}
          >
            <Button type="link" danger size="small" icon={<DeleteOutlined />} className="action-btn-delete">
              Delete
            </Button>
          </Popconfirm>
        </div>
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
      company: record.company,
      mobDate: record.mobDate,
      project: record.project,
      location: record.location,
      logDate: record.logDate,
      vendorName: record.vendorName,
      equipmentType: record.equipmentType,
      equipmentIdNo: record.equipmentIdNo,
      runningHrsAgreement: record.runningHrsAgreement,
      totalManpower: record.totalManpower,
      operatorName: record.operatorName,
      fieldEngineerName: record.fieldEngineerName,
      clientName: record.clientName,
      remarks: record.remarks,
      status: record.status || 'Active',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await dailyEquipmentLogApi.delete(id);
      message.success('Log deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete log');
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
        company: values.company,
        mobDate: values.mobDate,
        project: values.project,
        location: values.location,
        logDate: values.logDate,
        vendorName: values.vendorName,
        equipmentType: values.equipmentType,
        equipmentIdNo: values.equipmentIdNo,
        runningHrsAgreement: values.runningHrsAgreement ?? 0,
        totalManpower: values.totalManpower ?? 0,
        operatorName: values.operatorName,
        fieldEngineerName: values.fieldEngineerName,
        clientName: values.clientName,
        remarks: values.remarks,
        status: values.status || 'Active',
      };
      if (editingId) {
        await dailyEquipmentLogApi.update(editingId, payload);
        message.success('Log updated successfully!');
      } else {
        await dailyEquipmentLogApi.create(payload);
        message.success('Log added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update log' : 'Failed to add log'));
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
          <h1 className="page-title">Daily Equipment Log</h1>
          <p className="page-subtitle">Record equipment usage, fuel, and manpower</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Log
        </Button>
      </div>

      <Card className="inner-card" title="Daily Equipment Log Sheet">
        <Spin spinning={loading}>
          <Table
            className="inner-table"
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={pagination}
            locale={{
              emptyText: (
                <Empty
                  description="No logs yet. Click Add Log to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Daily Equipment Log' : 'Add Daily Equipment Log'}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={submitting}
        width={640}
        maskClosable={false}
        destroyOnClose
        okText={editingId ? 'Update' : 'Add'}
        okButtonProps={{ type: 'button', htmlType: 'button' }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="company" label="Company">
              <Input placeholder="Company" />
            </Form.Item>
            <Form.Item name="mobDate" label="MOB Date">
              <Input type="date" placeholder="MOB Date" />
            </Form.Item>
            <Form.Item name="project" label="Project">
              <Input placeholder="Project" />
            </Form.Item>
            <Form.Item name="location" label="Location">
              <Input placeholder="Location" />
            </Form.Item>
            <Form.Item name="logDate" label="Date" rules={[{ required: true, message: 'Required' }]}>
              <Input type="date" placeholder="Date" />
            </Form.Item>
            <Form.Item name="vendorName" label="Vendor Name">
              <Input placeholder="Vendor Name" />
            </Form.Item>
            <Form.Item name="equipmentType" label="Equipment Type">
              <Input placeholder="Equipment Type" />
            </Form.Item>
            <Form.Item name="equipmentIdNo" label="Equipment ID No.">
              <Input placeholder="Equipment ID No." />
            </Form.Item>
            <Form.Item name="runningHrsAgreement" label="Running Hrs. (Agreement)">
              <InputNumber min={0} step={0.5} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="totalManpower" label="Total Manpower">
              <InputNumber min={0} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="operatorName" label="Operator Name">
              <Input placeholder="Operator Name" />
            </Form.Item>
            <Form.Item name="fieldEngineerName" label="Field Engineer Name">
              <Input placeholder="Field Engineer Name" />
            </Form.Item>
            <Form.Item name="clientName" label="Client Name">
              <Input placeholder="Client Name" />
            </Form.Item>
          </div>
          <Form.Item name="remarks" label="Remarks / Job Description">
            <Input.TextArea rows={3} placeholder="Remarks or job description" />
          </Form.Item>
          {editingId && (
            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default DailyEquipmentLog;
