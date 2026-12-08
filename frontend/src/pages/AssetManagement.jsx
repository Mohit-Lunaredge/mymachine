import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, InputNumber, DatePicker, Card, Row, Col, Descriptions, Avatar, Divider, Image, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, PictureOutlined, ToolOutlined, SafetyCertificateOutlined, TeamOutlined, MinusCircleOutlined, UploadOutlined } from '@ant-design/icons';
import api from '../api/client';
import dayjs from 'dayjs';

const STATUS_COLORS = { Active: 'green', Inactive: 'default', InMaintenance: 'orange', Decommissioned: 'red' };

export default function AssetManagement() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [users, setUsers] = useState([]);
  const [expandedDetail, setExpandedDetail] = useState({});
  const [formOperators, setFormOperators] = useState([]);

  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);
  const [subtypes, setSubtypes] = useState([]);

  const [filterCategory, setFilterCategory] = useState(null);
  const [filterType, setFilterType] = useState(null);
  const [filterSubtype, setFilterSubtype] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);

  const [formCategory, setFormCategory] = useState(null);
  const [formType, setFormType] = useState(null);

  useEffect(() => { load(); loadClassifications(); loadUsers(); }, []);

  const loadClassifications = async () => {
    try {
      const [catRes, typeRes, subRes] = await Promise.all([
        api.get('/classification/categories').catch(() => ({ data: [] })),
        api.get('/classification/types').catch(() => ({ data: [] })),
        api.get('/classification/subtypes').catch(() => ({ data: [] })),
      ]);
      setCategories(Array.isArray(catRes.data) ? catRes.data : []);
      setTypes(Array.isArray(typeRes.data) ? typeRes.data : []);
      setSubtypes(Array.isArray(subRes.data) ? subRes.data : []);
    } catch (e) { /* ignore */ }
  };

  const loadUsers = async () => {
    try {
      const res = await api.get('/users/list');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (e) { /* ignore */ }
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assets');
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { message.error('Failed to load assets'); }
    finally { setLoading(false); }
  };

  const loadAssetDetail = async (assetId) => {
    if (expandedDetail[assetId]) return;
    try {
      const res = await api.get(`/assets/${assetId}`);
      setExpandedDetail(prev => ({ ...prev, [assetId]: res.data }));
    } catch (e) { /* ignore */ }
  };

  const openAdd = () => {
    setEditing(null);
    setFormCategory(null);
    setFormType(null);
    setFormOperators([]);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = async (record) => {
    setEditing(record);
    const subtype = subtypes.find(s => s.id === record.equipmentSubTypeId);
    const type = subtype ? types.find(t => t.id === subtype.equipmentTypeId) : null;
    const category = type ? categories.find(c => c.id === type.categoryId) : null;
    setFormCategory(category?.id || null);
    setFormType(type?.id || null);
    form.setFieldsValue({
      ...record,
      purchaseDate: record.purchaseDate ? dayjs(record.purchaseDate) : undefined,
      metadata: record.metadata ? JSON.stringify(record.metadata, null, 2) : '',
    });
    // Load existing operator assignments
    try {
      const detail = expandedDetail[record.id] || (await api.get(`/assets/${record.id}`)).data;
      const ops = (detail.OperatorAssignments || []).map(o => ({ userId: o.userId, shiftType: o.shiftType || 'day' }));
      setFormOperators(ops.length > 0 ? ops : []);
    } catch { setFormOperators([]); }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = { ...values };
    if (payload.purchaseDate) payload.purchaseDate = payload.purchaseDate.format('YYYY-MM-DD');
    if (payload.metadata) {
      try { payload.metadata = JSON.parse(payload.metadata); } catch { message.error('Invalid JSON in metadata'); return; }
    }
    try {
      let assetId;
      if (editing) {
        await api.put(`/assets/${editing.id}`, payload);
        assetId = editing.id;
      } else {
        const res = await api.post('/assets', payload);
        assetId = res.data.id;
      }
      // Save operator assignments
      if (formOperators.length > 0 && assetId) {
        await api.put(`/assets/${assetId}/operators`, { operators: formOperators.filter(o => o.userId) });
      }
      message.success(editing ? 'Asset updated' : 'Asset created');
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      setFormOperators([]);
      setExpandedDetail({});
      load();
    } catch (e) { message.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/assets/${id}`);
      message.success('Asset deleted');
      load();
    } catch (e) { message.error('Failed to delete'); }
  };

  const filteredTypes = filterCategory ? types.filter(t => t.categoryId === filterCategory) : types;
  const filteredSubtypes = filterType ? subtypes.filter(s => s.equipmentTypeId === filterType) : subtypes;

  const formFilteredTypes = formCategory ? types.filter(t => t.categoryId === formCategory) : types;
  const formFilteredSubtypes = formType ? subtypes.filter(s => s.equipmentTypeId === formType) : subtypes;

  let filtered = data;
  if (filterCategory) {
    const typeIds = types.filter(t => t.categoryId === filterCategory).map(t => t.id);
    const subIds = subtypes.filter(s => typeIds.includes(s.equipmentTypeId)).map(s => s.id);
    filtered = filtered.filter(a => subIds.includes(a.equipmentSubTypeId));
  }
  if (filterType) {
    const subIds = subtypes.filter(s => s.equipmentTypeId === filterType).map(s => s.id);
    filtered = filtered.filter(a => subIds.includes(a.equipmentSubTypeId));
  }
  if (filterSubtype) filtered = filtered.filter(a => a.equipmentSubTypeId === filterSubtype);
  if (filterStatus) filtered = filtered.filter(a => a.status === filterStatus);

  const expandedRowRender = (record) => {
    const detail = expandedDetail[record.id] || record;
    const rp = detail.responsiblePerson;
    const operators = detail.OperatorAssignments || [];
    const components = detail.components || [];
    const certificates = detail.certificates || [];

    return (
      <div style={{ padding: '16px 8px' }}>
        <Row gutter={24}>
          <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
            {detail.image ? (
              <Image src={detail.image} alt={detail.name} style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8 }} />
            ) : (
              <div style={{ width: 200, height: 150, background: '#f5f5f5', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                <PictureOutlined style={{ fontSize: 48, color: '#ccc' }} />
              </div>
            )}
            <div style={{ marginTop: 12 }}>
              <Tag color={STATUS_COLORS[detail.status] || 'default'} style={{ fontSize: 14, padding: '4px 12px' }}>{detail.status || 'Active'}</Tag>
            </div>
          </Col>

          <Col xs={24} sm={10}>
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="Asset Code">{detail.assetCode}</Descriptions.Item>
              <Descriptions.Item label="Serial Number">{detail.serialNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="Manufacturer">{detail.manufacturer || '-'}</Descriptions.Item>
              <Descriptions.Item label="Model">{detail.model || '-'}</Descriptions.Item>
              <Descriptions.Item label="Build Year">{detail.buildYear || '-'}</Descriptions.Item>
              <Descriptions.Item label="Capacity">{detail.capacity || '-'}</Descriptions.Item>
              <Descriptions.Item label="Purchase Price">{detail.purchasePrice ? `$${Number(detail.purchasePrice).toLocaleString()}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="Current Value">{detail.currentValue ? `$${Number(detail.currentValue).toLocaleString()}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="Purchase Date">{detail.purchaseDate ? dayjs(detail.purchaseDate).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
              <Descriptions.Item label="Warranty Expiry">{detail.warrantyExpiry ? dayjs(detail.warrantyExpiry).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
              <Descriptions.Item label="IMO Number">{detail.imoNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="Gross Tonnage">{detail.grossTonnage || '-'}</Descriptions.Item>
            </Descriptions>

            {components.length > 0 && (
              <>
                <Divider orientation="left" style={{ margin: '12px 0 8px' }}><ToolOutlined /> Components ({components.length})</Divider>
                <Space wrap>
                  {components.slice(0, 8).map(c => <Tag key={c.id}>{c.name}</Tag>)}
                  {components.length > 8 && <Tag>+{components.length - 8} more</Tag>}
                </Space>
              </>
            )}

            {certificates.length > 0 && (
              <>
                <Divider orientation="left" style={{ margin: '12px 0 8px' }}><SafetyCertificateOutlined /> Certificates ({certificates.length})</Divider>
                <Space wrap>
                  {certificates.map(c => <Tag key={c.id} color="blue">{c.name}</Tag>)}
                </Space>
              </>
            )}
          </Col>

          <Col xs={24} sm={8}>
            <div style={{ background: '#fafafa', borderRadius: 8, padding: 16 }}>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}><UserOutlined /> Responsible Person</div>
                {rp ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} />
                    <div>
                      <div style={{ fontWeight: 500 }}>{rp.name}</div>
                      <div style={{ color: '#888', fontSize: 12 }}>{rp.email}</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: '#999' }}>Not assigned</div>
                )}
              </div>

              <Divider style={{ margin: '12px 0' }} />

              <div>
                <div style={{ fontWeight: 600, marginBottom: 8 }}><TeamOutlined /> Operator Assignments ({operators.length})</div>
                {operators.length > 0 ? operators.map(op => (
                  <div key={op.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <Avatar size="small" style={{ backgroundColor: '#52c41a' }} icon={<UserOutlined />} />
                    <div>
                      <div style={{ fontSize: 13 }}>{op.user?.name || 'Unknown'}</div>
                      <div style={{ color: '#888', fontSize: 11 }}>{op.shiftType ? `${op.shiftType.charAt(0).toUpperCase() + op.shiftType.slice(1)} Shift` : 'Operator'}</div>
                    </div>
                  </div>
                )) : (
                  <div style={{ color: '#999' }}>No operators assigned</div>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </div>
    );
  };

  const columns = [
    { title: 'Asset Code', dataIndex: 'assetCode', sorter: (a, b) => (a.assetCode || '').localeCompare(b.assetCode || ''), width: 120 },
    { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
    { title: 'Category', key: 'category', render: (_, r) => {
      const sub = subtypes.find(s => s.id === r.equipmentSubTypeId);
      const tp = sub ? types.find(t => t.id === sub.equipmentTypeId) : null;
      const cat = tp ? categories.find(c => c.id === tp.categoryId) : null;
      return cat?.name || '-';
    }, width: 120 },
    { title: 'Type', key: 'type', render: (_, r) => {
      const sub = subtypes.find(s => s.id === r.equipmentSubTypeId);
      const tp = sub ? types.find(t => t.id === sub.equipmentTypeId) : null;
      return tp?.name || '-';
    }, width: 120 },
    { title: 'Sub-Type', key: 'subtype', render: (_, r) => {
      const sub = subtypes.find(s => s.id === r.equipmentSubTypeId);
      return sub?.name || '-';
    }, width: 120 },
    { title: 'Manufacturer', dataIndex: 'manufacturer', width: 130 },
    { title: 'Model', dataIndex: 'model', width: 120 },
    { title: 'Responsible', key: 'responsible', render: (_, r) => r.responsiblePerson?.name || '-', width: 130 },
    { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || 'Active'}</Tag>, width: 100 },
    { title: 'Build Year', dataIndex: 'buildYear', width: 90 },
    {
      title: 'Actions', key: 'actions', width: 160,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); openEdit(record); }}>Edit</Button>
          <Popconfirm title="Delete asset?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
            <Button type="link" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()}>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ margin: 0, fontSize: 20 }}>Asset Management</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Asset</Button>
        </div>
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={6}>
            <Select placeholder="Filter Category" allowClear style={{ width: '100%' }} value={filterCategory} onChange={(v) => { setFilterCategory(v); setFilterType(null); setFilterSubtype(null); }}
              options={categories.map(c => ({ label: c.name, value: c.id }))} />
          </Col>
          <Col xs={24} sm={6}>
            <Select placeholder="Filter Type" allowClear style={{ width: '100%' }} value={filterType} onChange={(v) => { setFilterType(v); setFilterSubtype(null); }}
              options={filteredTypes.map(t => ({ label: t.name, value: t.id }))} />
          </Col>
          <Col xs={24} sm={6}>
            <Select placeholder="Filter Sub-Type" allowClear style={{ width: '100%' }} value={filterSubtype} onChange={setFilterSubtype}
              options={filteredSubtypes.map(s => ({ label: s.name, value: s.id }))} />
          </Col>
          <Col xs={24} sm={6}>
            <Select placeholder="Filter Status" allowClear style={{ width: '100%' }} value={filterStatus} onChange={setFilterStatus}
              options={['Active', 'Inactive', 'InMaintenance', 'Decommissioned'].map(s => ({ label: s, value: s }))} />
          </Col>
        </Row>
        <Table loading={loading} dataSource={filtered} rowKey="id" scroll={{ x: 1400 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Total ${t} assets` }}
          columns={columns}
          expandable={{
            expandedRowRender,
            expandRowByClick: true,
            onExpand: (expanded, record) => { if (expanded) loadAssetDetail(record.id); },
          }}
        />
      </Card>

      <Modal title={editing ? 'Edit Asset' : 'Add Asset'} open={modalOpen} onOk={handleSubmit} onCancel={() => { setModalOpen(false); setEditing(null); form.resetFields(); }} width={700} destroyOnClose>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="assetCode" label="Asset Code" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Category">
                <Select placeholder="Select category" allowClear value={formCategory}
                  onChange={(v) => { setFormCategory(v); setFormType(null); form.setFieldValue('equipmentSubTypeId', undefined); }}
                  options={categories.map(c => ({ label: c.name, value: c.id }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Type">
                <Select placeholder="Select type" allowClear value={formType}
                  onChange={(v) => { setFormType(v); form.setFieldValue('equipmentSubTypeId', undefined); }}
                  options={formFilteredTypes.map(t => ({ label: t.name, value: t.id }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="equipmentSubTypeId" label="Sub-Type" rules={[{ required: true, message: 'Required' }]}>
                <Select placeholder="Select sub-type" allowClear
                  options={formFilteredSubtypes.map(s => ({ label: s.name, value: s.id }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="manufacturer" label="Manufacturer"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="model" label="Model"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="serialNumber" label="Serial Number"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={6}><Form.Item name="buildYear" label="Build Year"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="capacity" label="Capacity"><Input /></Form.Item></Col>
            <Col span={6}>
              <Form.Item name="status" label="Status">
                <Select options={['Active', 'Inactive', 'InMaintenance', 'Decommissioned'].map(s => ({ label: s, value: s }))} />
              </Form.Item>
            </Col>
            <Col span={6}><Form.Item name="purchasePrice" label="Purchase Price"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="image" label="Asset Image">
                <Input placeholder="https://example.com/image.jpg or upload below" />
              </Form.Item>
              <Upload
                accept="image/*"
                showUploadList={false}
                customRequest={async ({ file, onSuccess, onError }) => {
                  const formData = new FormData();
                  formData.append('image', file);
                  try {
                    const res = await api.post('/assets/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                    const baseUrl = api.defaults.baseURL.replace('/api', '');
                    form.setFieldValue('image', baseUrl + res.data.url);
                    message.success('Image uploaded');
                    onSuccess();
                  } catch (e) { message.error('Upload failed'); onError(e); }
                }}
              >
                <Button icon={<UploadOutlined />} size="small" style={{ marginTop: -8 }}>Upload Image</Button>
              </Upload>
              {form.getFieldValue('image') && (
                <Image src={form.getFieldValue('image')} alt="preview" style={{ maxHeight: 80, marginTop: 8, borderRadius: 4 }} />
              )}
            </Col>
            <Col span={12}>
              <Form.Item name="responsiblePersonId" label="Responsible Person">
                <Select placeholder="Select person" allowClear showSearch optionFilterProp="label"
                  options={users.map(u => ({ label: u.name, value: u.id }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="imoNumber" label="IMO Number"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="callSign" label="Call Sign"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="flag" label="Flag"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="grossTonnage" label="Gross Tonnage"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="purchaseDate" label="Purchase Date"><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Form.Item name="metadata" label="Metadata (JSON)"><Input.TextArea rows={3} placeholder='{"key": "value"}' /></Form.Item>

          <Divider orientation="left"><TeamOutlined /> Operator Assignments</Divider>
          {formOperators.map((op, idx) => (
            <Row gutter={12} key={idx} style={{ marginBottom: 8 }}>
              <Col span={12}>
                <Select placeholder="Select operator" showSearch optionFilterProp="label" value={op.userId}
                  onChange={(v) => { const ops = [...formOperators]; ops[idx].userId = v; setFormOperators(ops); }}
                  options={users.map(u => ({ label: u.name, value: u.id }))} style={{ width: '100%' }} />
              </Col>
              <Col span={8}>
                <Select value={op.shiftType}
                  onChange={(v) => { const ops = [...formOperators]; ops[idx].shiftType = v; setFormOperators(ops); }}
                  options={[{ label: 'Day', value: 'day' }, { label: 'Night', value: 'night' }, { label: 'Rotating', value: 'rotating' }]} style={{ width: '100%' }} />
              </Col>
              <Col span={4}>
                <Button type="text" danger icon={<MinusCircleOutlined />} onClick={() => setFormOperators(formOperators.filter((_, i) => i !== idx))} />
              </Col>
            </Row>
          ))}
          <Button type="dashed" block icon={<PlusOutlined />} onClick={() => setFormOperators([...formOperators, { userId: null, shiftType: 'day' }])}>
            Add Operator
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
