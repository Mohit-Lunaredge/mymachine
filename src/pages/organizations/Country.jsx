import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, App, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { countryApi } from '../../api/client';
import { COUNTRY_LOOKUP } from '../../data/countrySuggestions';
import { useTablePagination } from '../../constants/tableConfig';

const Country = () => {
  const { message } = App.useApp();
  const pagination = useTablePagination(10);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCountries = async () => {
    setLoading(true);
    try {
      const result = await countryApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Country Name', dataIndex: 'name', key: 'name' },
    { title: 'ISO Code', dataIndex: 'isoCode', key: 'isoCode', width: 120 },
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
            title="Delete country"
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
      isoCode: record.isoCode,
      status: record.status || 'Active',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await countryApi.delete(id);
      message.success('Country deleted successfully!');
      fetchCountries();
    } catch (err) {
      message.error(err?.message || 'Failed to delete country');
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
        await countryApi.update(editingId, payload);
        message.success('Country updated successfully!');
      } else {
        await countryApi.create(payload);
        message.success('Country added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchCountries();
    } catch (err) {
      message.error(err?.message || (editingId ? 'Failed to update country' : 'Failed to add country'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const findCountryMatch = (code, name, isoCode) => {
    const codeUpper = (code || '').trim().toUpperCase();
    const nameLower = (name || '').trim().toLowerCase();
    const isoUpper = (isoCode || '').trim().toUpperCase();
    if (codeUpper && COUNTRY_LOOKUP[codeUpper]) return { code: codeUpper, ...COUNTRY_LOOKUP[codeUpper] };
    if (codeUpper === 'INR') return { code: 'IN', ...COUNTRY_LOOKUP.IN };
    if (codeUpper === 'UK') return { code: 'GB', ...COUNTRY_LOOKUP.GB };
    const byName = Object.entries(COUNTRY_LOOKUP).find(
      ([, v]) => v.name.toLowerCase() === nameLower
    );
    if (byName) return { code: byName[0], ...byName[1] };
    const byIso = Object.entries(COUNTRY_LOOKUP).find(
      ([k, v]) => v.isoCode === isoUpper
    );
    if (byIso) return { code: byIso[0], ...byIso[1] };
    return null;
  };

  const handleFormValuesChange = (changedValues, allValues) => {
    const { code, name, isoCode } = { ...allValues, ...changedValues };
    const match = findCountryMatch(code, name, isoCode);
    if (match) {
      const updates = {};
      if (changedValues.code) {
        updates.name = match.name;
        updates.isoCode = match.isoCode;
      }
      if (changedValues.name) {
        updates.code = match.code;
        updates.isoCode = match.isoCode;
      }
      if (changedValues.isoCode) {
        updates.code = match.code;
        updates.name = match.name;
      }
      form.setFieldsValue(updates);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Country</h1>
          <p className="page-subtitle">Manage country information</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Country
        </Button>
      </div>

      <Card className="inner-card" title="Country List">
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
                  description="No countries yet. Click 'Add Country' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Country' : 'Add Country'}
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
            rules={[{ required: true, message: 'Please enter country code' }]}
          >
            <Input placeholder="e.g. IN, US, UK" disabled={!!editingId} />
          </Form.Item>
          <Form.Item
            name="name"
            label="Country Name"
            rules={[{ required: true, message: 'Please enter country name' }]}
          >
            <Input placeholder="Enter country name" />
          </Form.Item>
          <Form.Item
            name="isoCode"
            label="ISO Code"
            rules={[{ required: true, message: 'Please enter ISO code' }]}
          >
            <Input placeholder="e.g. IND, USA, GBR" />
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

export default Country;
