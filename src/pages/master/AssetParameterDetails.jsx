import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { assetParameterDetailsApi, assetParameterApi } from '../../api/client';

const AssetParameterDetails = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [parameters, setParameters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const result = await assetParameterDetailsApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchParameters = async () => {
    try {
      const result = await assetParameterApi.getAll();
      setParameters(Array.isArray(result) ? result : []);
    } catch {
      setParameters([]);
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchParameters();
  }, []);

  const getParamName = (param) => {
    if (!param) return '-';
    return typeof param === 'object' ? (param.name || param.code || param.id) : param;
  };

  const columns = [
    {
      title: 'Parameter',
      dataIndex: 'parameter',
      key: 'parameter',
      render: (_, record) => getParamName(record.parameter ?? record.parameterId),
    },
    {
      title: 'Asset Type',
      dataIndex: 'asset_type',
      key: 'asset_type',
      width: 150,
      render: (_, r) => r.asset_type ?? r.assetType ?? '-',
    },
    { title: 'Value', dataIndex: 'value', key: 'value', width: 120 },
    { title: 'Unit', dataIndex: 'unit', key: 'unit', width: 100 },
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
      width: 120,
      render: (_, record) => (
        <>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>Edit</Button>
          <Popconfirm
            title="Delete asset parameter detail"
            description={`Are you sure you want to delete this record?`}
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
      await assetParameterDetailsApi.delete(id);
      message.success('Asset parameter detail deleted successfully!');
      fetchDetails();
    } catch (err) {
      message.error(err?.message || 'Failed to delete asset parameter detail');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    const paramId = record.parameter?.id ?? record.parameterId;
    form.setFieldsValue({
      parameter: paramId ?? undefined,
      asset_type: record.asset_type ?? record.assetType ?? '',
      value: record.value,
      unit: record.unit,
      status: record.status || 'Active',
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
        parameterId: values.parameter,
        asset_type: values.asset_type,
        value: values.value,
        unit: values.unit,
        status: values.status || 'Active',
      };
      if (editingId) {
        await assetParameterDetailsApi.update(editingId, payload);
        message.success('Asset parameter detail updated successfully!');
      } else {
        await assetParameterDetailsApi.create(payload);
        message.success('Asset parameter detail added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchDetails();
    } catch (err) {
      message.error(
        err?.message || (editingId ? 'Failed to update asset parameter detail' : 'Failed to add asset parameter detail')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleOk = () => {
    form.submit();
  };

  const parameterOptions = parameters.map((p) => ({ label: p.name || p.code, value: p.id }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Asset Parameter Details</h1>
          <p className="page-subtitle">Manage detailed asset parameter configurations</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Asset Parameter Detail
        </Button>
      </div>

      <Card className="inner-card" title="Asset Parameter Details">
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
                  description="No asset parameter details yet. Click 'Add Asset Parameter Detail' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Asset Parameter Detail' : 'Add Asset Parameter Detail'}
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
            name="parameter"
            label="Parameter"
            rules={[{ required: true, message: 'Please select parameter' }]}
          >
            <Select placeholder="Select parameter" options={parameterOptions} />
          </Form.Item>
          <Form.Item
            name="asset_type"
            label="Asset Type"
            rules={[{ required: true, message: 'Please enter asset type' }]}
          >
            <Input placeholder="Enter asset type" />
          </Form.Item>
          <Form.Item
            name="value"
            label="Value"
            rules={[{ required: true, message: 'Please enter value' }]}
          >
            <Input placeholder="Enter value" />
          </Form.Item>
          <Form.Item name="unit" label="Unit">
            <Input placeholder="Enter unit" />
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

export default AssetParameterDetails;
