import { useState } from 'react';
import { Card, Tabs, Table, Tag, Button, Modal, Form, Input, DatePicker, Select, InputNumber, message, Space } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import GanttChart from '../../components/GanttChart';
import './Maintenance.css';

const Maintenance = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('maintenance');
  
  // Mock maintenance data
  const [maintenanceData, setMaintenanceData] = useState([
    {
      id: 1,
      taskName: 'Server Maintenance',
      assetCode: 'AST-001',
      assetName: 'Main Server Rack',
      startDate: '2024-01-01',
      endDate: '2024-01-05',
      assignee: 'John Doe',
      status: 'In Progress',
      priority: 'High',
      progress: 60
    },
    {
      id: 2,
      taskName: 'Database Backup',
      assetCode: 'AST-002',
      assetName: 'Database Server',
      startDate: '2024-01-03',
      endDate: '2024-01-04',
      assignee: 'Jane Smith',
      status: 'Completed',
      priority: 'High',
      progress: 100
    },
    {
      id: 3,
      taskName: 'Network Equipment Check',
      assetCode: 'AST-003',
      assetName: 'Network Switch',
      startDate: '2024-01-06',
      endDate: '2024-01-08',
      assignee: 'Mike Johnson',
      status: 'Scheduled',
      priority: 'Medium',
      progress: 0
    },
    {
      id: 4,
      taskName: 'HVAC System Service',
      assetCode: 'AST-004',
      assetName: 'HVAC Unit',
      startDate: '2024-01-10',
      endDate: '2024-01-12',
      assignee: 'Sarah Wilson',
      status: 'Scheduled',
      priority: 'Low',
      progress: 0
    },
    {
      id: 5,
      taskName: 'Security Camera Maintenance',
      assetCode: 'AST-005',
      assetName: 'Security Camera System',
      startDate: '2024-01-15',
      endDate: '2024-01-18',
      assignee: 'David Brown',
      status: 'Scheduled',
      priority: 'Medium',
      progress: 0
    }
  ]);

  const columns = [
    { title: 'Task Name', dataIndex: 'taskName', key: 'taskName', width: 200 },
    { title: 'Asset Code', dataIndex: 'assetCode', key: 'assetCode', width: 120 },
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName', width: 200 },
    { title: 'Start Date', dataIndex: 'startDate', key: 'startDate', width: 120 },
    { title: 'End Date', dataIndex: 'endDate', key: 'endDate', width: 120 },
    { title: 'Assignee', dataIndex: 'assignee', key: 'assignee', width: 150 },
    { 
      title: 'Priority', 
      dataIndex: 'priority', 
      key: 'priority', 
      width: 100,
      render: (priority) => {
        const colorMap = {
          'High': 'red',
          'Medium': 'orange',
          'Low': 'green'
        };
        return <Tag color={colorMap[priority]}>{priority}</Tag>;
      }
    },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => {
        const colorMap = {
          'Completed': 'green',
          'In Progress': 'blue',
          'Scheduled': 'default',
          'Overdue': 'red'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      }
    },
    { 
      title: 'Progress (%)', 
      dataIndex: 'progress', 
      key: 'progress', 
      width: 120,
      align: 'right',
      render: (progress) => `${progress}%`
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            style={{ color: '#dc2626' }}
            onClick={() => handleEdit(record)}
            title="Edit"
          />
        </Space>
      )
    }
  ];

  const showModal = () => {
    setIsEditMode(false);
    setEditingRecord(null);
    setIsModalVisible(true);
    form.resetFields();
  };

  const handleEdit = (record) => {
    setIsEditMode(true);
    setEditingRecord(record);
    setIsModalVisible(true);
    form.setFieldsValue({
      taskName: record.taskName,
      assetCode: record.assetCode,
      assetName: record.assetName,
      startDate: record.startDate ? dayjs(record.startDate, 'YYYY-MM-DD') : null,
      endDate: record.endDate ? dayjs(record.endDate, 'YYYY-MM-DD') : null,
      assignee: record.assignee,
      priority: record.priority,
      status: record.status,
      progress: record.progress
    });
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setIsEditMode(false);
    setEditingRecord(null);
    form.resetFields();
  };

  const handleOk = () => {
    form.validateFields().then((values) => {
      if (isEditMode && editingRecord) {
        // Update existing record
        setMaintenanceData(maintenanceData.map(item => 
          item.id === editingRecord.id 
            ? { 
                ...item, 
                ...values,
                startDate: values.startDate ? dayjs(values.startDate).format('YYYY-MM-DD') : '',
                endDate: values.endDate ? dayjs(values.endDate).format('YYYY-MM-DD') : '',
                progress: values.progress || item.progress
              }
            : item
        ));
        message.success('Maintenance task updated successfully!');
      } else {
        // Add new record
        const newRecord = {
          id: Date.now(),
          taskName: values.taskName,
          assetCode: values.assetCode,
          assetName: values.assetName,
          startDate: values.startDate ? dayjs(values.startDate).format('YYYY-MM-DD') : '',
          endDate: values.endDate ? dayjs(values.endDate).format('YYYY-MM-DD') : '',
          assignee: values.assignee,
          status: 'Scheduled',
          priority: values.priority,
          progress: 0
        };
        setMaintenanceData([...maintenanceData, newRecord]);
        message.success('Maintenance task added successfully!');
      }
      setIsModalVisible(false);
      setIsEditMode(false);
      setEditingRecord(null);
      form.resetFields();
    }).catch(() => {
      message.error('Please fill all required fields');
    });
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance</h1>
          <p className="page-subtitle">Manage maintenance tasks and schedules</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Maintenance Task
        </Button>
      </div>

      <Card className="inner-card maintenance-card">
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={[
            {
              key: 'maintenance',
              label: 'Maintenance',
              children: (
                <Table
                  className="inner-table"
                  columns={columns}
                  dataSource={maintenanceData}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                />
              )
            },
            {
              key: 'gantt',
              label: 'Gantt Chart',
              children: (
                <div className="gantt-container">
                  <GanttChart data={maintenanceData} />
                </div>
              )
            }
          ]}
        />
      </Card>

      <Modal
        title={isEditMode ? "Edit Maintenance Task" : "Add Maintenance Task"}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="taskName"
            label="Task Name"
            rules={[{ required: true, message: 'Please enter task name' }]}
          >
            <Input placeholder="Enter task name" />
          </Form.Item>
          <Form.Item
            name="assetCode"
            label="Asset Code"
            rules={[{ required: true, message: 'Please enter asset code' }]}
          >
            <Input placeholder="Enter asset code" disabled={isEditMode} />
          </Form.Item>
          <Form.Item
            name="assetName"
            label="Asset Name"
            rules={[{ required: true, message: 'Please enter asset name' }]}
          >
            <Input placeholder="Enter asset name" />
          </Form.Item>
          <Form.Item
            name="startDate"
            label="Start Date"
            rules={[{ required: true, message: 'Please select start date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item
            name="endDate"
            label="End Date"
            rules={[{ required: true, message: 'Please select end date' }]}
          >
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>
          <Form.Item
            name="assignee"
            label="Assignee"
            rules={[{ required: true, message: 'Please enter assignee' }]}
          >
            <Input placeholder="Enter assignee name" />
          </Form.Item>
          <Form.Item
            name="priority"
            label="Priority"
            rules={[{ required: true, message: 'Please select priority' }]}
          >
            <Select placeholder="Select priority">
              <Select.Option value="High">High</Select.Option>
              <Select.Option value="Medium">Medium</Select.Option>
              <Select.Option value="Low">Low</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="status"
            label="Status"
          >
            <Select placeholder="Select status">
              <Select.Option value="Scheduled">Scheduled</Select.Option>
              <Select.Option value="In Progress">In Progress</Select.Option>
              <Select.Option value="Completed">Completed</Select.Option>
              <Select.Option value="Overdue">Overdue</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="progress"
            label="Progress (%)"
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter progress percentage"
              min={0}
              max={100}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Maintenance;

