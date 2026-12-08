import { useState, useEffect } from 'react';
import { Card, message, Modal, Input, Spin } from 'antd';
import AssetTable from '../../components/AssetTable';
import { assetInApi, assetOutApi, assetApi } from '../../api/client';
import './AssetAudit.css';

const AssetAudit = () => {
  const [hireInData, setHireInData] = useState([]);
  const [outAssetsData, setOutAssetsData] = useState([]);
  const [assetsData, setAssetsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [remark, setRemark] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [inData, outData, aData] = await Promise.all([
          assetInApi.getAll(),
          assetOutApi.getAll(),
          assetApi.getAll(),
        ]);
        setHireInData(Array.isArray(inData) ? inData.map((r) => ({ ...r, date: r.date, dueDate: r.date })) : []);
        setOutAssetsData(Array.isArray(outData) ? outData : []);
        setAssetsData(Array.isArray(aData) ? aData.map((r) => ({ ...r, assetName: r.name, assetCode: r.code, serialNo: r.serialNo, purchaseDate: r.purchaseDate, purchaseInvoice: r.purchaseInvoice, purchaseValue: r.purchaseValue })) : []);
      } catch {
        setHireInData([]);
        setOutAssetsData([]);
        setAssetsData([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleApprove = (record) => {
    Modal.confirm({
      title: 'Approve Record',
      content: `Are you sure you want to approve ${record.assetName || record.refNo || record.name || 'this record'}?`,
      okText: 'Approve',
      cancelText: 'Cancel',
      okButtonProps: {
        style: {
          background: 'linear-gradient(135deg, #dc2626 0%, #000000 100%)',
          border: 'none'
        }
      },
      onOk() {
        if (outAssetsData.find(item => item.id === record.id)) {
          setOutAssetsData(outAssetsData.filter(item => item.id !== record.id));
          message.success('Asset approved successfully!');
        } else if (assetsData.find(item => item.id === record.id)) {
          setAssetsData(assetsData.filter(item => item.id !== record.id));
          message.success('Asset approved successfully!');
        } else if (hireInData.find(item => item.id === record.id)) {
          setHireInData(hireInData.filter(item => item.id !== record.id));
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
    
    if (outAssetsData.find(item => item.id === editingRecord.id)) {
      setOutAssetsData(outAssetsData.map(item =>
        item.id === editingRecord.id ? { ...item, remark } : item
      ));
    } else if (assetsData.find(item => item.id === editingRecord.id)) {
      setAssetsData(assetsData.map(item =>
        item.id === editingRecord.id ? { ...item, remark } : item
      ));
    } else if (hireInData.find(item => item.id === editingRecord.id)) {
      setHireInData(hireInData.map(item =>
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
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Ref. No.', dataIndex: 'refNo', key: 'refNo' },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate' },
    { title: 'Vendor', dataIndex: 'vendor', key: 'vendor' },
    { title: 'Qty', dataIndex: 'qty', key: 'qty', align: 'right' },
    { 
      title: 'Rate ₹', 
      dataIndex: 'rate', 
      key: 'rate', 
      align: 'right',
      render: (value) => value?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'
    },
    { 
      title: 'Amount ₹', 
      dataIndex: 'amount', 
      key: 'amount', 
      align: 'right',
      render: (value) => value?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'
    },
  ];

  // Columns for Approve Out Assets
  const outAssetsColumns = [
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName' },
    { title: 'Invoice', dataIndex: 'invoice', key: 'invoice' },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Due Date', dataIndex: 'dueDate', key: 'dueDate' },
    { title: 'Customer', dataIndex: 'customer', key: 'customer' },
    { title: 'Qty', dataIndex: 'qty', key: 'qty', align: 'right' },
    { 
      title: 'Rate ₹', 
      dataIndex: 'rate', 
      key: 'rate', 
      align: 'right',
      render: (value) => value?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'
    },
    { 
      title: 'Amount ₹', 
      dataIndex: 'amount', 
      key: 'amount', 
      align: 'right',
      render: (value) => value?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'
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
      render: (value) => value?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'
    },
  ];

  return (
    <div className="page-container">
      <Spin spinning={loading}>
      <div className="asset-audit-content">
        {/* Section 1: Asset In */}
        <Card
          title="Asset In (Pending Approval)"
          className="dashboard-card"
          bordered={false}
        >
          <AssetTable
            columns={hireInColumns}
            data={hireInData}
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
      </Spin>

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

export default AssetAudit;

