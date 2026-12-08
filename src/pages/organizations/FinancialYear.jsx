import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, DatePicker, Select, Spin, Empty, App } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { financialYearApi } from '../../api/client';

const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 25 }, (_, i) => currentYear - 5 + i);

const FinancialYear = () => {
  const { message } = App.useApp();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchFinancialYears = async () => {
    setLoading(true);
    try {
      const result = await financialYearApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancialYears();
  }, []);

  const columns = [
    { title: 'Financial Year', dataIndex: 'year', key: 'year', width: 150 },
    { title: 'Start Date', dataIndex: 'startDate', key: 'startDate', width: 120 },
    { title: 'End Date', dataIndex: 'endDate', key: 'endDate', width: 120 },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status', 
      width: 120,
      render: (status) => {
        const colorMap = {
          'Active': 'green',
          'Closed': 'default',
          'Future': 'blue'
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      }
    }
  ];

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleYearRangeChange = (fromYear, toYear) => {
    if (fromYear && toYear && toYear > fromYear) {
      form.setFieldsValue({
        year: `${fromYear}-${toYear}`,
        startDate: dayjs(`${fromYear}-04-01`),
        endDate: dayjs(`${toYear}-03-31`),
      });
    }
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const fromYear = values.fromYear;
      const toYear = values.toYear;
      if (!fromYear || !toYear || toYear <= fromYear) {
        message.error('To year must be after from year (e.g. 2024 to 2025 for FY 2024-2025)');
        return;
      }
      setSubmitting(true);
      const year = `${fromYear}-${toYear}`;
      const startDate = dayjs(`${fromYear}-04-01`).format('DD/MM/YYYY');
      const endDate = dayjs(`${toYear}-03-31`).format('DD/MM/YYYY');
      await financialYearApi.create({ year, startDate, endDate, status: 'Active' });
      message.success('Financial Year added successfully!');
      setIsModalVisible(false);
      form.resetFields();
      fetchFinancialYears();
    } catch (err) {
      if (err.errorFields) {
        message.error('Please select from year and to year');
      } else {
        message.error(err.message || 'Failed to add financial year');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Financial Year</h1>
          <p className="page-subtitle">Manage financial year periods</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          Add Financial Year
        </Button>
      </div>
      
      <Card className="inner-card" title="Financial Year List">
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
                  description="No financial years yet. Click 'Add Financial Year' to add one."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title="Add Financial Year"
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={submitting}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Select Year Range" required>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Form.Item
                name="fromYear"
                noStyle
                rules={[{ required: true, message: 'Select from year' }]}
              >
                <Select
                  placeholder="From Year"
                  style={{ width: 120 }}
                  options={YEAR_OPTIONS.map((y) => ({ label: y.toString(), value: y }))}
                  onChange={(val) => handleYearRangeChange(val, form.getFieldValue('toYear'))}
                />
              </Form.Item>
              <span>to</span>
              <Form.Item
                name="toYear"
                noStyle
                rules={[{ required: true, message: 'Select to year' }]}
              >
                <Select
                  placeholder="To Year"
                  style={{ width: 120 }}
                  options={YEAR_OPTIONS.map((y) => ({ label: y.toString(), value: y }))}
                  onChange={(val) => handleYearRangeChange(form.getFieldValue('fromYear'), val)}
                />
              </Form.Item>
            </div>
          </Form.Item>
          <Form.Item name="year" label="Financial Year">
            <Input placeholder="Auto-filled from selection" readOnly />
          </Form.Item>
          <Form.Item name="startDate" label="Start Date (Apr 1)">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabled />
          </Form.Item>
          <Form.Item name="endDate" label="End Date (Mar 31)">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabled />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FinancialYear;

