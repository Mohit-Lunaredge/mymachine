import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, App, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { stateApi, countryApi } from '../../api/client';
import { COUNTRY_OPTIONS } from '../../data/countrySuggestions';
import { useTablePagination } from '../../constants/tableConfig';

// Indian states - auto-fill when user enters code or name
const STATE_LOOKUP = {
  MH: { name: 'Maharashtra', country: 'India' },
  DL: { name: 'Delhi', country: 'India' },
  KA: { name: 'Karnataka', country: 'India' },
  TN: { name: 'Tamil Nadu', country: 'India' },
  GJ: { name: 'Gujarat', country: 'India' },
  UP: { name: 'Uttar Pradesh', country: 'India' },
  WB: { name: 'West Bengal', country: 'India' },
  RJ: { name: 'Rajasthan', country: 'India' },
  AP: { name: 'Andhra Pradesh', country: 'India' },
  TS: { name: 'Telangana', country: 'India' },
  KL: { name: 'Kerala', country: 'India' },
  MP: { name: 'Madhya Pradesh', country: 'India' },
  PB: { name: 'Punjab', country: 'India' },
  HR: { name: 'Haryana', country: 'India' },
  OR: { name: 'Odisha', country: 'India' },
  CT: { name: 'Chhattisgarh', country: 'India' },
  JH: { name: 'Jharkhand', country: 'India' },
  AS: { name: 'Assam', country: 'India' },
  BR: { name: 'Bihar', country: 'India' },
  UK: { name: 'Uttarakhand', country: 'India' },
  HP: { name: 'Himachal Pradesh', country: 'India' },
  GA: { name: 'Goa', country: 'India' },
  MN: { name: 'Manipur', country: 'India' },
  TR: { name: 'Tripura', country: 'India' },
  NL: { name: 'Nagaland', country: 'India' },
  ML: { name: 'Meghalaya', country: 'India' },
  MZ: { name: 'Mizoram', country: 'India' },
  AR: { name: 'Arunachal Pradesh', country: 'India' },
  SK: { name: 'Sikkim', country: 'India' },
};

const State = () => {
  const { message } = App.useApp();
  const pagination = useTablePagination(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchStates = async () => {
    setLoading(true);
    try {
      const result = await stateApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCountries = async () => {
    try {
      const result = await countryApi.getAll();
      setCountries(Array.isArray(result) ? result : []);
    } catch {
      setCountries([]);
    }
  };

  useEffect(() => {
    fetchStates();
    fetchCountries();
  }, []);

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'State Name', dataIndex: 'name', key: 'name' },
    { title: 'Country', dataIndex: 'country', key: 'country', width: 120 },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>{status || 'Active'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      align: 'center',
      render: (_, record) => (
        <div className="table-actions">
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} className="action-btn-edit">
            Edit
          </Button>
          <Popconfirm
            title="Delete state"
            description={`Are you sure you want to delete "${record.name}"?`}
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
      code: record.code,
      name: record.name,
      country: record.country || 'India',
      status: record.status || 'Active',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await stateApi.delete(id);
      message.success('State deleted successfully!');
      fetchStates();
    } catch (err) {
      message.error(err?.message || 'Failed to delete state');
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
      const payload = { ...values, status: values.status || 'Active' };
      if (editingId) {
        await stateApi.update(editingId, payload);
        message.success('State updated successfully!');
      } else {
        await stateApi.create(payload);
        message.success('State added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchStates();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update state' : 'Failed to add state'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const handleFormValuesChange = (changedValues, allValues) => {
    const { code, name } = { ...allValues, ...changedValues };
    const codeUpper = (code || '').trim().toUpperCase();
    const nameLower = (name || '').trim().toLowerCase();
    if (codeUpper && STATE_LOOKUP[codeUpper]) {
      const match = STATE_LOOKUP[codeUpper];
      form.setFieldsValue({
        name: match.name,
        country: match.country,
      });
    } else if (nameLower) {
      const byName = Object.entries(STATE_LOOKUP).find(
        ([, v]) => v.name.toLowerCase() === nameLower
      );
      if (byName) {
        form.setFieldsValue({
          code: byName[0],
          country: byName[1].country,
        });
      }
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">State</h1>
          <p className="page-subtitle">Manage state information</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add State
        </Button>
      </div>

      <Card className="inner-card" title="State List">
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
                  description="No states yet. Click 'Add State' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit State' : 'Add State'}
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
        <Form form={form} layout="vertical" onFinish={handleSubmit} onValuesChange={!editingId ? handleFormValuesChange : undefined}>
          <Form.Item
            name="code"
            label="Code"
            rules={[{ required: true, message: 'Please enter state code' }]}
          >
            <Input placeholder="e.g. MH, DL, KA" disabled={!!editingId} />
          </Form.Item>
          <Form.Item
            name="name"
            label="State Name"
            rules={[{ required: true, message: 'Please enter state name' }]}
          >
            <Input placeholder="e.g. Maharashtra, Delhi" />
          </Form.Item>
          <Form.Item
            name="country"
            label="Country"
            initialValue="India"
            rules={[{ required: true, message: 'Please select country' }]}
          >
            <Select
              placeholder="Select country"
              showSearch
              optionFilterProp="label"
              allowClear={false}
              options={
                countries.length > 0
                  ? countries.map((c) => ({ label: `${c.name} (${c.code || ''})`, value: c.name }))
                  : COUNTRY_OPTIONS
              }
            />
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

export default State;
