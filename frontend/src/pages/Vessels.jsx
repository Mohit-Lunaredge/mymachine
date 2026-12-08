import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Select, message, Alert, Empty, Card, Space, Popconfirm, Row, Col, Tag, Descriptions, Avatar, Divider, Image, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, PictureOutlined, ToolOutlined, SafetyCertificateOutlined, UploadOutlined } from '@ant-design/icons';
import api from '../api/client';

const STATUS_COLORS = { Active: 'green', 'Under Maintenance': 'orange', Inactive: 'default' };

export default function Vessels() {
  const [data, setData] = useState([]);
  const [vesselTypes, setVesselTypes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [expandedDetail, setExpandedDetail] = useState({});
  const [form] = Form.useForm();

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [vesselsRes, typesRes, usersRes] = await Promise.all([
        api.get('/vessels'),
        api.get('/vessel-types').catch(() => ({ data: [] })),
        api.get('/users/list').catch(() => ({ data: [] })),
      ]);
      setData(Array.isArray(vesselsRes.data) ? vesselsRes.data : []);
      setVesselTypes(Array.isArray(typesRes.data) ? typesRes.data : []);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Backend not running.');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const loadVesselDetail = async (vesselId) => {
    if (expandedDetail[vesselId]) return;
    try {
      const res = await api.get(`/vessels/${vesselId}`);
      setExpandedDetail(prev => ({ ...prev, [vesselId]: res.data }));
    } catch (e) { /* ignore */ }
  };

  const openAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue({
      name: record.name,
      imoNumber: record.imoNumber,
      callSign: record.callSign,
      flag: record.flag,
      vesselTypeId: record.vesselTypeId || undefined,
      buildYear: record.buildYear,
      grossTonnage: record.grossTonnage ? parseFloat(record.grossTonnage) : undefined,
      status: record.status,
      image: record.image,
      responsiblePersonId: record.responsiblePersonId,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = { ...values };
      if (payload.vesselTypeId === undefined) delete payload.vesselTypeId;
      if (editingRecord) {
        await api.put(`/vessels/${editingRecord.id}`, payload);
        message.success('Vessel updated');
      } else {
        await api.post('/vessels', payload);
        message.success('Vessel created');
      }
      setModalOpen(false);
      setEditingRecord(null);
      setExpandedDetail({});
      form.resetFields();
      load();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/vessels/${id}`);
      message.success('Vessel deleted');
      load();
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  const handleCancel = () => {
    setModalOpen(false);
    setEditingRecord(null);
    form.resetFields();
  };

  const expandedRowRender = (record) => {
    const detail = expandedDetail[record.id] || record;
    const rp = detail.responsiblePerson;
    const departments = detail.departments || [];
    const certificates = detail.vesselCertificates || [];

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
              <Descriptions.Item label="IMO Number">{detail.imoNumber || '-'}</Descriptions.Item>
              <Descriptions.Item label="Call Sign">{detail.callSign || '-'}</Descriptions.Item>
              <Descriptions.Item label="Flag">{detail.flag || '-'}</Descriptions.Item>
              <Descriptions.Item label="Type">{detail.vesselType?.name || '-'}</Descriptions.Item>
              <Descriptions.Item label="Build Year">{detail.buildYear || '-'}</Descriptions.Item>
              <Descriptions.Item label="Gross Tonnage">{detail.grossTonnage || '-'}</Descriptions.Item>
              <Descriptions.Item label="Components">{detail._count?.components || 0}</Descriptions.Item>
              <Descriptions.Item label="Departments">{departments.length}</Descriptions.Item>
            </Descriptions>

            {departments.length > 0 && (
              <>
                <Divider orientation="left" style={{ margin: '12px 0 8px' }}><ToolOutlined /> Departments ({departments.length})</Divider>
                <Space wrap>
                  {departments.map(d => <Tag key={d.id}>{d.name}</Tag>)}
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
          </Col>
        </Row>
      </div>
    );
  };

  return (
    <div style={{ minHeight: 400 }}>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ margin: 0, fontSize: 20 }}>Vessels</h1>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add Vessel</Button>
        </div>
        {error && (
          <Alert message="Connection Issue" description={error} type="warning" showIcon closable onClose={() => setError(null)} style={{ marginBottom: 16 }} />
        )}
        <Table
          loading={loading}
          dataSource={data}
          rowKey="id"
          scroll={{ x: 1200 }}
          pagination={{ pageSize: 10, showSizeChanger: false, showTotal: (t) => `Total ${t} vessels` }}
          locale={{ emptyText: <Empty description="No vessels." /> }}
          expandable={{
            expandedRowRender,
            expandRowByClick: true,
            onExpand: (expanded, record) => { if (expanded) loadVesselDetail(record.id); },
          }}
          columns={[
            { title: 'Name', dataIndex: 'name', sorter: (a, b) => (a.name || '').localeCompare(b.name || '') },
            { title: 'IMO', dataIndex: 'imoNumber', width: 120 },
            { title: 'Call Sign', dataIndex: 'callSign', width: 100 },
            { title: 'Flag', dataIndex: 'flag', width: 140 },
            { title: 'Type', render: (_, r) => r.vesselType?.name || '-', width: 140 },
            { title: 'Responsible', render: (_, r) => r.responsiblePerson?.name || '-', width: 130 },
            { title: 'Build Year', dataIndex: 'buildYear', width: 100 },
            { title: 'Status', dataIndex: 'status', render: (v) => <Tag color={STATUS_COLORS[v] || 'default'}>{v || 'Active'}</Tag>, width: 120 },
            {
              title: 'Actions', key: 'actions', width: 160,
              render: (_, record) => (
                <Space>
                  <Button type="link" icon={<EditOutlined />} onClick={(e) => { e.stopPropagation(); openEdit(record); }}>Edit</Button>
                  <Popconfirm title="Delete Vessel" description="Are you sure?" onConfirm={() => handleDelete(record.id)} okText="Yes" cancelText="No" okButtonProps={{ danger: true }}>
                    <Button type="link" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()}>Delete</Button>
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Card>
      <Modal title={editingRecord ? 'Edit Vessel' : 'Add Vessel'} open={modalOpen} onOk={handleSubmit} onCancel={handleCancel} width={650} destroyOnClose>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}><Form.Item name="name" label="Name" rules={[{ required: true, message: 'Required' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="imoNumber" label="IMO Number"><Input /></Form.Item></Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="callSign" label="Call Sign"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="flag" label="Flag"><Input /></Form.Item></Col>
            <Col span={8}>
              <Form.Item name="vesselTypeId" label="Vessel Type">
                <Select placeholder="Select type" allowClear options={vesselTypes.map((t) => ({ label: t.name, value: t.id }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="buildYear" label="Build Year"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="grossTonnage" label="Gross Tonnage"><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}>
              {editingRecord && (
                <Form.Item name="status" label="Status">
                  <Select options={['Active', 'Under Maintenance', 'Inactive'].map((s) => ({ label: s, value: s }))} />
                </Form.Item>
              )}
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="image" label="Vessel Image">
                <Input placeholder="https://example.com/image.jpg" />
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
            </Col>
            <Col span={12}>
              <Form.Item name="responsiblePersonId" label="Responsible Person">
                <Select placeholder="Select person" allowClear showSearch optionFilterProp="label"
                  options={users.map(u => ({ label: u.name, value: u.id }))} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}
