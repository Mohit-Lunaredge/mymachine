import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, InputNumber, Spin, Empty, App } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { currencyApi } from '../../api/client';

// Common currencies with exchange rates (vs INR as base = 1)
const CURRENCY_LOOKUP = {
  INR: { name: 'Indian Rupee', symbol: '₹', rate: 1 },
  USD: { name: 'US Dollar', symbol: '$', rate: 83.25 },
  EUR: { name: 'Euro', symbol: '€', rate: 90.5 },
  GBP: { name: 'British Pound', symbol: '£', rate: 105.75 },
  JPY: { name: 'Japanese Yen', symbol: '¥', rate: 0.58 },
  AED: { name: 'UAE Dirham', symbol: 'د.إ', rate: 22.67 },
  SAR: { name: 'Saudi Riyal', symbol: '﷼', rate: 22.2 },
  CHF: { name: 'Swiss Franc', symbol: 'CHF', rate: 94.5 },
  CAD: { name: 'Canadian Dollar', symbol: 'C$', rate: 61.5 },
  AUD: { name: 'Australian Dollar', symbol: 'A$', rate: 54.2 },
  CNY: { name: 'Chinese Yuan', symbol: '¥', rate: 11.5 },
  SGD: { name: 'Singapore Dollar', symbol: 'S$', rate: 62.0 },
};

const Currency = () => {
  const { message } = App.useApp();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshingRates, setRefreshingRates] = useState(false);
  const [liveRates, setLiveRates] = useState(null);

  const fetchCurrencies = async () => {
    setLoading(true);
    try {
      const result = await currencyApi.getAll();
      setData(Array.isArray(result) ? result : []);
    } catch (err) {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLiveRates = async () => {
    try {
      const result = await currencyApi.getLiveRates();
      setLiveRates(result.rates || {});
      return result.rates;
    } catch {
      setLiveRates(null);
      return null;
    }
  };

  useEffect(() => {
    fetchCurrencies();
    fetchLiveRates();
  }, []);

  const columns = [
    { title: 'Code', dataIndex: 'code', key: 'code', width: 100 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Symbol', dataIndex: 'symbol', key: 'symbol', width: 100, align: 'center' },
    {
      title: 'Exchange Rate',
      dataIndex: 'rate',
      key: 'rate',
      width: 150,
      align: 'right',
      render: (value) => (value != null ? Number(value).toFixed(2) : '-'),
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
  ];

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const findCurrencyMatch = (code, name, symbol) => {
    const codeUpper = (code || '').trim().toUpperCase();
    const nameLower = (name || '').trim().toLowerCase();
    const symbolTrim = (symbol || '').trim();
    if (codeUpper && CURRENCY_LOOKUP[codeUpper]) return { key: codeUpper, ...CURRENCY_LOOKUP[codeUpper] };
    const byName = Object.entries(CURRENCY_LOOKUP).find(
      ([k, v]) =>
        v.name.toLowerCase() === nameLower ||
        (nameLower.includes('rupee') && k === 'INR') ||
        (nameLower === 'rupees' && k === 'INR')
    );
    if (byName) return { key: byName[0], ...byName[1] };
    const bySymbol = Object.entries(CURRENCY_LOOKUP).find(([k, v]) => v.symbol === symbolTrim);
    if (bySymbol) return { key: bySymbol[0], ...bySymbol[1] };
    return null;
  };

  const handleFormValuesChange = async (changedValues, allValues) => {
    const { code, name, symbol } = { ...allValues, ...changedValues };
    const match = findCurrencyMatch(code, name, symbol);
    if (match) {
      let rate = match.rate;
      if (liveRates && liveRates[match.key] != null) {
        rate = liveRates[match.key];
      } else {
        const freshRates = await fetchLiveRates();
        if (freshRates && freshRates[match.key] != null) {
          rate = freshRates[match.key];
        }
      }
      const updates = { rate };
      if (changedValues.code) {
        updates.name = match.name;
        updates.symbol = match.symbol;
      }
      if (changedValues.name) {
        updates.code = match.key;
        updates.symbol = match.symbol;
      }
      if (changedValues.symbol) {
        updates.code = match.key;
        updates.name = match.name;
      }
      form.setFieldsValue(updates);
    }
  };

  const handleRefreshRates = async () => {
    setRefreshingRates(true);
    try {
      const result = await currencyApi.refreshRates();
      if (result.updated > 0) {
        message.success(`Updated ${result.updated} currency rate(s) with latest market values.`);
        fetchCurrencies();
      } else {
        message.info('All rates are already up to date.');
      }
    } catch (err) {
      message.error(err.message || 'Failed to refresh rates');
    } finally {
      setRefreshingRates(false);
    }
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      await currencyApi.create({
        ...values,
        status: 'Active',
      });
      message.success('Currency added successfully!');
      setIsModalVisible(false);
      form.resetFields();
      fetchCurrencies();
    } catch (err) {
      if (err.errorFields) {
        message.error('Please fill all required fields');
      } else {
        message.error(err.message || 'Failed to add currency');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Currency</h1>
          <p className="page-subtitle">
            Manage currency settings and exchange rates. Rates update automatically when adding currencies.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRefreshRates}
            loading={refreshingRates}
          >
            Refresh Rates
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
            Add Currency
          </Button>
        </div>
      </div>

      <Card className="inner-card" title="Currency List">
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
                  description="No currencies yet. Click 'Add Currency' to add your first currency."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ),
            }}
          />
        </Spin>
      </Card>

      <Modal
        title="Add Currency"
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={submitting}
        width={600}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onValuesChange={handleFormValuesChange}>
          <Form.Item
            name="code"
            label="Code"
            rules={[{ required: true, message: 'Please enter currency code' }]}
          >
            <Input placeholder="Enter currency code (e.g. INR, USD)" />
          </Form.Item>
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter currency name' }]}
          >
            <Input placeholder="Enter currency name" />
          </Form.Item>
          <Form.Item
            name="symbol"
            label="Symbol"
            rules={[{ required: true, message: 'Please enter currency symbol' }]}
          >
            <Input placeholder="Enter currency symbol (e.g. ₹, $)" />
          </Form.Item>
          <Form.Item
            name="rate"
            label="Exchange Rate"
            rules={[{ required: true, message: 'Please enter exchange rate' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Enter exchange rate"
              min={0}
              step={0.01}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Currency;
