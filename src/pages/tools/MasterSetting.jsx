import { useState } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Switch, Space, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { masterSettingData } from '../../data/mockData';

const MasterSetting = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [data, setData] = useState(masterSettingData);

  const columns = [
    { title: 'Module', dataIndex: 'module', key: 'module', width: 150 },
    { title: 'Setting', dataIndex: 'setting', key: 'setting' },
    { title: 'Value', dataIndex: 'value', key: 'value' },
    { title: 'Description', dataIndex: 'description', key: 'description' },
    { 
      title: 'Editable', 
      dataIndex: 'editable', 
      key: 'editable', 
      width: 100,
      render: (editable) => (
        <Tag color={editable ? 'green' : 'default'}>{editable ? 'Yes' : 'No'}</Tag>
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
        ...values
      };
      setData([...data, newRecord]);
      message.success('Master setting added successfully!');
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
          <h1 className="page-title">Master Setting</h1>
          <p className="page-subtitle">Configure master data settings for different modules</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Master Setting
        </Button>
      </div>
      
      <Card className="inner-card" title="Master Settings">
        <Table
          className="inner-table"
          columns={columns}
          dataSource={data}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title="Add Master Setting"
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="module"
            label="Module"
            rules={[{ required: true, message: 'Please enter module' }]}
          >
            <Input placeholder="Enter module name" />
          </Form.Item>
          <Form.Item
            name="setting"
            label="Setting"
            rules={[{ required: true, message: 'Please enter setting' }]}
          >
            <Input placeholder="Enter setting name" />
          </Form.Item>
          <Form.Item
            name="value"
            label="Value"
            rules={[{ required: true, message: 'Please enter value' }]}
          >
            <Input placeholder="Enter setting value" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
          >
            <Input.TextArea placeholder="Enter description" rows={3} />
          </Form.Item>
          <Form.Item
            name="editable"
            label="Editable"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MasterSetting;


