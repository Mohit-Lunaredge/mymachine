import { useState } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, DatePicker, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { todayRateData } from '../../data/mockData';

const TodayRate = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [data, setData] = useState(todayRateData);

  const columns = [
    { title: 'Item Name', dataIndex: 'itemName', key: 'itemName' },
    { title: 'Unit', dataIndex: 'unit', key: 'unit', width: 150 },
    { 
      title: 'Rate (₹)', 
      dataIndex: 'rate', 
      key: 'rate', 
      width: 150,
      align: 'right',
      render: (value) => value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    { title: 'Effective Date', dataIndex: 'effectiveDate', key: 'effectiveDate', width: 130 },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 100,
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>{status}</Tag>
      )
    }
  ];

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      const newRecord = {
        id: Date.now(),
        itemName: values.itemName,
        unit: values.unit,
        rate: values.rate,
        effectiveDate: values.effectiveDate ? dayjs(values.effectiveDate).format('YYYY-MM-DD') : '',
        status: 'Active'
      };
      setData([...data, newRecord]);
      message.success('Today rate added successfully!');
      setIsModalVisible(false);
      form.resetFields();
    }).catch(() => {
      message.error('Please fill all required fields');
    });
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Today Rate</h1>
          <p className="page-subtitle">Manage today's rates for various items</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Today Rate
        </Button>
      </div>
      
      <Card className="inner-card" title="Today Rate List">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={data}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="Add Today Rate"
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="itemName"
            label="Item Name"
            rules={[{ required: true, message: 'Please enter item name' }]}
          >
            <Input placeholder="Enter item name" />
          </Form.Item>
          <Form.Item
            name="unit"
            label="Unit"
            rules={[{ required: true, message: 'Please enter unit' }]}
          >
            <Input placeholder="Enter unit" />
          </Form.Item>
          <Form.Item
            name="rate"
            label="Rate (₹)"
            rules={[{ required: true, message: 'Please enter rate' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter rate"
              min={0}
              step={0.01}
            />
          </Form.Item>
          <Form.Item
            name="effectiveDate"
            label="Effective Date"
            rules={[{ required: true, message: 'Please select effective date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TodayRate;


