import { useState } from 'react';
import { Card, message, Modal, Input } from 'antd';
import AssetTable from '../components/AssetTable';
import DashboardCharts from '../components/DashboardCharts';
import {
  approveHireInAssets,
  approveOutAssets,
  approveAssets
} from '../data/mockData';
import './Dashboard.css';

const Dashboard = () => {
  const [outAssetsData, setOutAssetsData] = useState(approveOutAssets);
  const [assetsData, setAssetsData] = useState(approveAssets);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [remark, setRemark] = useState('');

  const handleApprove = (record) => {
    Modal.confirm({
      title: 'Approve Record',
      content: `Are you sure you want to approve ${record.assetName || record.refNo || 'this record'}?`,
      okText: 'Approve',
      cancelText: 'Cancel',
      okButtonProps: {
        style: {
          background: 'linear-gradient(135deg, #dc2626 0%, #000000 100%)',
          border: 'none'
        }
      },
      onOk() {
        // Remove from outAssetsData if it's in that list
        if (outAssetsData.find(item => item.id === record.id)) {
          setOutAssetsData(outAssetsData.filter(item => item.id !== record.id));
          message.success('Asset approved successfully!');
        }
        // Remove from assetsData if it's in that list
        else if (assetsData.find(item => item.id === record.id)) {
          setAssetsData(assetsData.filter(item => item.id !== record.id));
          message.success('Asset approved successfully!');
        }
      }
    });
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setRemark(record.remark || '');
    setEditModalVisible(true);
  };

  const handleEditSave = () => {
    if (!remark.trim()) {
      message.warning('Please enter a remark');
      return;
    }
    
    // Update remark in the appropriate data array
    if (outAssetsData.find(item => item.id === editingRecord.id)) {
      setOutAssetsData(outAssetsData.map(item => 
        item.id === editingRecord.id ? { ...item, remark } : item
      ));
    } else if (assetsData.find(item => item.id === editingRecord.id)) {
      setAssetsData(assetsData.map(item => 
        item.id === editingRecord.id ? { ...item, remark } : item
      ));
    }
    
    message.success('Remark updated successfully!');
    setEditModalVisible(false);
    setEditingRecord(null);
    setRemark('');
  };

  const handleEditCancel = () => {
    setEditModalVisible(false);
    setEditingRecord(null);
    setRemark('');
  };

  // Columns for Approve Hire & In Assets
  const hireInColumns = [
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName', width: 180 },
    { title: 'Ref. No.', dataIndex: 'refNo', key: 'refNo', width: 120 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 110 },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate', width: 110 },
    { title: 'Vendor', dataIndex: 'vendor', key: 'vendor', width: 150 },
    { title: 'Qty', dataIndex: 'qty', key: 'qty', align: 'right', width: 80 },
    { 
      title: 'Rate ₹', 
      dataIndex: 'rate', 
      key: 'rate', 
      align: 'right',
      width: 120,
      render: (value) => `₹${(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    { 
      title: 'Amount ₹', 
      dataIndex: 'amount', 
      key: 'amount', 
      align: 'right',
      width: 140,
      render: (value) => `₹${(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
  ];

  // Columns for Approve Out Assets
  const outAssetsColumns = [
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName', width: 180 },
    { title: 'Invoice', dataIndex: 'invoice', key: 'invoice', width: 120 },
    { title: 'Date', dataIndex: 'date', key: 'date', width: 110 },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate', width: 110 },
    { title: 'Customer', dataIndex: 'customer', key: 'customer', width: 150 },
    { title: 'Qty', dataIndex: 'qty', key: 'qty', align: 'right', width: 80 },
    { 
      title: 'Rate ₹', 
      dataIndex: 'rate', 
      key: 'rate', 
      align: 'right',
      width: 120,
      render: (value) => `₹${(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
    { 
      title: 'Amount ₹', 
      dataIndex: 'amount', 
      key: 'amount', 
      align: 'right',
      width: 140,
      render: (value) => `₹${(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
  ];

  // Columns for Approve Assets
  const assetsColumns = [
    { 
      title: 'Assets Name', 
      dataIndex: 'assetName', 
      key: 'assetName',
      render: (text, record) => `${text} (${record.assetCode})`
    },
    { title: 'Serial No.', dataIndex: 'serialNo', key: 'serialNo' },
    { title: 'Location', dataIndex: 'location', key: 'location' },
    { title: 'Status', dataIndex: 'status', key: 'status' },
    { title: 'Brand', dataIndex: 'brand', key: 'brand' },
    { title: 'Model', dataIndex: 'model', key: 'model' },
    { title: 'Vendor', dataIndex: 'vendor', key: 'vendor' },
    { title: 'Purchase Date', dataIndex: 'purchaseDate', key: 'purchaseDate' },
    { title: 'Purchase Invoice', dataIndex: 'purchaseInvoice', key: 'purchaseInvoice' },
    { 
      title: 'Purchase Value', 
      dataIndex: 'purchaseValue', 
      key: 'purchaseValue',
      align: 'right',
      width: 140,
      render: (value) => `₹${(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    },
  ];

  return (
    <div className="page-container">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Overview of asset management and approvals</p>
        </div>
      </div>
      <div className="dashboard-content">
        {/* Charts Section */}
        <DashboardCharts />

        {/* Section 1: Approve Hire & In Assets */}
        <Card
          title="Approve Hire & In Assets"
          className="dashboard-card"
          bordered={false}
        >
          <AssetTable
            columns={hireInColumns}
            data={approveHireInAssets}
            summaryColumns={[
              { key: 'qty', colSpan: 5 },
              { key: 'amount' }
            ]}
          />
        </Card>

        {/* Section 2: Approve Out Assets */}
        <Card
          title="Approve Out Assets"
          className="dashboard-card"
          bordered={false}
        >
          <AssetTable
            columns={outAssetsColumns}
            data={outAssetsData}
            summaryColumns={[
              { key: 'qty', colSpan: 5 },
              { key: 'amount' }
            ]}
            showActions={true}
            onApprove={handleApprove}
            onEdit={handleEdit}
          />
        </Card>

        {/* Section 3: Approve Assets */}
        <Card
          title="Approve Assets"
          className="dashboard-card"
          bordered={false}
        >
          <AssetTable
            columns={assetsColumns}
            data={assetsData}
            summaryColumns={[
              { key: 'purchaseValue', colSpan: 9 }
            ]}
            showActions={true}
            onApprove={handleApprove}
            onEdit={handleEdit}
          />
        </Card>
      </div>

      {/* Edit Remark Modal */}
      <Modal
        title="Add/Edit Remark"
        open={editModalVisible}
        onOk={handleEditSave}
        onCancel={handleEditCancel}
        okText="Save"
        cancelText="Cancel"
        width={500}
      >
        <div style={{ marginBottom: 16 }}>
          <strong>Record:</strong> {editingRecord?.assetName || editingRecord?.refNo || 'N/A'}
        </div>
        <Input.TextArea
          rows={4}
          placeholder="Enter remark..."
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          maxLength={500}
          showCount
        />
      </Modal>
    </div>
  );
};

export default Dashboard;

