import React, { useEffect, useState } from 'react';
import { Card, Table, Select, Button, DatePicker, Space, message } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function Reports() {
  const [vessels, setVessels] = useState([]);
  const [vesselId, setVesselId] = useState('');
  const [dateRange, setDateRange] = useState([dayjs().subtract(6, 'month'), dayjs()]);
  const [maintenance, setMaintenance] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/vessels').then((r) => setVessels(r.data));
  }, []);

  useEffect(() => {
    if (vesselId) loadReports();
  }, [vesselId]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const params = vesselId ? { vesselId } : {};
      const [m, wo] = await Promise.all([
        api.get('/reports/maintenance-summary', { params: { ...params, startDate: dateRange[0]?.toISOString(), endDate: dateRange[1]?.toISOString() } }),
        api.get('/reports/work-order-summary', { params }),
      ]);
      setMaintenance(m.data);
      setWorkOrders(wo.data);
    } catch (err) {
      message.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = async () => {
    try {
      const params = vesselId ? { vesselId } : {};
      const { data } = await api.get('/reports/export/maintenance', { params: { ...params, format: 'csv' } });
      const blob = new Blob([data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'maintenance-report.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      message.error('Export failed');
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Reports</h1>
      <Card style={{ marginBottom: 24 }}>
        <Space wrap>
          <Select placeholder="Vessel" allowClear style={{ width: 200 }} value={vesselId || undefined} onChange={setVesselId} options={vessels.map((v) => ({ label: v.name, value: String(v.id) }))} />
          <RangePicker value={dateRange} onChange={setDateRange} />
          <Button type="primary" onClick={loadReports} loading={loading}>Load Reports</Button>
          <Button icon={<DownloadOutlined />} onClick={exportCsv}>Export CSV</Button>
        </Space>
      </Card>
      <Card title="Maintenance Summary" style={{ marginBottom: 24 }}>
        <Table
          loading={loading}
          dataSource={maintenance}
          rowKey="id"
          size="small"
          columns={[
            { title: 'Component', dataIndex: ['component', 'name'] },
            { title: 'WO#', dataIndex: ['workOrder', 'woNumber'] },
            { title: 'Performed By', dataIndex: ['performedBy', 'name'] },
            { title: 'Date', dataIndex: 'performedAt', render: (v) => (v ? new Date(v).toLocaleDateString() : '-') },
            { title: 'Running Hrs', dataIndex: 'runningHours' },
            { title: 'Outcome', dataIndex: 'jobOutcome' },
          ]}
        />
      </Card>
      <Card title="Work Order Summary">
        <Table
          loading={loading}
          dataSource={workOrders}
          rowKey="id"
          size="small"
          columns={[
            { title: 'WO#', dataIndex: 'woNumber' },
            { title: 'Vessel', dataIndex: ['vessel', 'name'] },
            { title: 'Component', dataIndex: ['component', 'name'] },
            { title: 'Job', dataIndex: ['maintenanceJob', 'name'] },
            { title: 'Status', dataIndex: 'status' },
            { title: 'Assigned', dataIndex: ['assignedTo', 'name'] },
          ]}
        />
      </Card>
    </div>
  );
}
