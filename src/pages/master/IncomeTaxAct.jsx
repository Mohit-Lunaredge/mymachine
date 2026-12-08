import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, Spin, Empty, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { incomeTaxActApi } from '../../api/client';

const IncomeTaxAct = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchSections = async () => {
    setLoading(true);
    try {
      const result = await incomeTaxActApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const getDate = (val) => {
    if (!val) return '-';
    if (dayjs.isDayjs(val)) return val.format('YYYY-MM-DD');
    return val;
  };

  const columns = [
    { title: 'Section', dataIndex: 'section', key: 'section', width: 100 },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    { title: 'Rate', dataIndex: 'rate', key: 'rate', width: 150 },
    {
      title: 'Applicable From',
      dataIndex: 'applicable_from',
      key: 'applicable_from',
      width: 130,
      render: (_, r) => getDate(r.applicable_from ?? r.applicableFrom),
    },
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
            title="Delete income tax act section"
            description={`Are you sure you want to delete "${record.section}"?`}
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
      await incomeTaxActApi.delete(id);
      message.success('Income tax act section deleted successfully!');
      fetchSections();
    } catch (err) {
      message.error(err?.message || 'Failed to delete income tax act section');
    }
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    const applicableFrom = record.applicable_from ?? record.applicableFrom;
    form.setFieldsValue({
      section: record.section,
      description: record.description,
      rate: record.rate,
      applicable_from: applicableFrom ? dayjs(applicableFrom) : undefined,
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
        section: values.section,
        description: values.description,
        rate: values.rate,
        applicable_from: values.applicable_from ? dayjs(values.applicable_from).format('YYYY-MM-DD') : undefined,
        status: values.status || 'Active',
      };
      if (editingId) {
        await incomeTaxActApi.update(editingId, payload);
        message.success('Income Tax Act section updated successfully!');
      } else {
        await incomeTaxActApi.create(payload);
        message.success('Income Tax Act section added successfully!');
      }
      setIsModalVisible(false);
      setEditingId(null);
      form.resetFields();
      fetchSections();
    } catch (err) {
      message.error(
        err?.message || (editingId ? 'Failed to update section' : 'Failed to add section')
      );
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
          <h1 className="page-title">Income Tax Act</h1>
          <p className="page-subtitle">Manage Income Tax Act sections and provisions</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Section
        </Button>
      </div>

      <Card className="inner-card" title="Income Tax Act Sections">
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
                  description="No sections yet. Click 'Add Section' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title={editingId ? 'Edit Income Tax Act Section' : 'Add Income Tax Act Section'}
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
            name="section"
            label="Section"
            rules={[{ required: true, message: 'Please enter section' }]}
          >
            <Input placeholder="Enter section number" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <Input.TextArea placeholder="Enter description" rows={3} />
          </Form.Item>
          <Form.Item name="rate" label="Rate/Amount">
            <Input placeholder="Enter rate or amount" />
          </Form.Item>
          <Form.Item name="applicable_from" label="Applicable From">
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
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

export default IncomeTaxAct;
