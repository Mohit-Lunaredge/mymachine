import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Select, Spin, Empty, App, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { fuelConsumptionApi } from '../../api/client';
import { useTablePagination } from '../../constants/tableConfig';

const FuelConsumptionRecord = () => {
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
      const result = await fuelConsumptionApi.getAll();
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
    { title: 'Date', dataIndex: 'recordDate', key: 'recordDate', width: 110 },
    { title: 'Equipment / Vessel', dataIndex: 'equipmentVesselName', key: 'equipmentVesselName', ellipsis: true },
    { title: 'ROB Today (LTR)', dataIndex: 'robTodayLtr', key: 'robTodayLtr', width: 110, render: (v) => v ?? 0 },
    { title: 'Daily Consumption (LTR)', dataIndex: 'dailyConsumptionLtr', key: 'dailyConsumptionLtr', width: 150, render: (v) => v ?? 0 },
    { title: 'Running Hrs/Day', dataIndex: 'runningHrsPerDay', key: 'runningHrsPerDay', width: 110, render: (v) => v ?? 0 },
    { title: 'Qty Received (LTR)', dataIndex: 'qtyReceivedLtr', key: 'qtyReceivedLtr', width: 120, render: (v) => v ?? 0 },
    { title: 'Organization', dataIndex: 'organizationName', key: 'organizationName', ellipsis: true },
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
            title="Delete record"
            description="Are you sure you want to delete this record?"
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
      recordDate: record.recordDate,
      equipmentVesselName: record.equipmentVesselName,
      robTodayLtr: record.robTodayLtr,
      dailyConsumptionLtr: record.dailyConsumptionLtr,
      runningHrsPerDay: record.runningHrsPerDay,
      qtyReceivedLtr: record.qtyReceivedLtr,
      receivedFromVessel: record.receivedFromVessel,
      qtyTransferredLtr: record.qtyTransferredLtr,
      deliveredToVessel: record.deliveredToVessel,
      organizationName: record.organizationName,
      remarks: record.remarks,
      reportMonth: record.reportMonth,
      validatedBy: record.validatedBy,
      status: record.status || 'Active',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await fuelConsumptionApi.delete(id);
      message.success('Record deleted successfully!');
      fetchData();
    } catch (err) {
      message.error(err?.message || 'Failed to delete record');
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
        recordDate: values.recordDate,
        equipmentVesselName: values.equipmentVesselName,
        robTodayLtr: values.robTodayLtr ?? 0,
        dailyConsumptionLtr: values.dailyConsumptionLtr ?? 0,
        runningHrsPerDay: values.runningHrsPerDay ?? 0,
        qtyReceivedLtr: values.qtyReceivedLtr ?? 0,
        receivedFromVessel: values.receivedFromVessel,
        qtyTransferredLtr: values.qtyTransferredLtr ?? 0,
        deliveredToVessel: values.deliveredToVessel,
        organizationName: values.organizationName,
        remarks: values.remarks,
        reportMonth: values.reportMonth,
        validatedBy: values.validatedBy,
        status: values.status || 'Active',
      };
      if (editingId) {
        await fuelConsumptionApi.update(editingId, payload);
        message.success('Record updated successfully!');
      } else {
        await fuelConsumptionApi.create(payload);
        message.success('Record added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchData();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update record' : 'Failed to add record'));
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
          <h1 className="page-title">Fuel Consumption Record</h1>
          <p className="page-subtitle">Track fuel consumption and vessel/equipment usage</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Record
        </Button>
      </div>

      <Card className="inner-card" title="Fuel Consumption Report">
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
                  description="No records yet. Click 'Add Record' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Fuel Consumption Record' : 'Add Fuel Consumption Record'}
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
            <Form.Item name="recordDate" label="Date" rules={[{ required: true, message: 'Required' }]}>
              <Input type="date" placeholder="Date" />
            </Form.Item>
            <Form.Item name="equipmentVesselName" label="Equipment / Vessel Name">
              <Input placeholder="Equipment or Vessel Name" />
            </Form.Item>
            <Form.Item name="robTodayLtr" label="ROB Today (LTR)">
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="dailyConsumptionLtr" label="Daily Consumption (LTR)">
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="runningHrsPerDay" label="Running Hrs Per Day">
              <InputNumber min={0} step={0.5} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="qtyReceivedLtr" label="Quantity Received (LTR)">
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="receivedFromVessel" label="Received From Vessel">
              <Input placeholder="Vessel name" />
            </Form.Item>
            <Form.Item name="qtyTransferredLtr" label="Qty Transferred (LTR)">
              <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="0" />
            </Form.Item>
            <Form.Item name="deliveredToVessel" label="Delivered To Vessel">
              <Input placeholder="Vessel name" />
            </Form.Item>
            <Form.Item name="organizationName" label="Organization Name">
              <Input placeholder="Organization Name" />
            </Form.Item>
            <Form.Item name="reportMonth" label="Report Month">
              <Input placeholder="e.g. 2026-02" />
            </Form.Item>
            <Form.Item name="validatedBy" label="Checked & Validated By">
              <Input placeholder="Validator name" />
            </Form.Item>
          </div>
          <Form.Item name="remarks" label="Remarks / Daily Activities">
            <Input.TextArea rows={3} placeholder="Remarks or daily activities" />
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

export default FuelConsumptionRecord;
