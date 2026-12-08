import React, { useState, useEffect, useRef } from 'react';
import { Table, Card, Row, Col, Statistic, message, Tag } from 'antd';
import { EnvironmentOutlined, CarOutlined, DashboardOutlined } from '@ant-design/icons';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/client';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const getStatusColor = (timestamp) => {
  if (!timestamp) return '#999';
  const mins = (Date.now() - new Date(timestamp).getTime()) / 60000;
  if (mins < 30) return '#52c41a';
  if (mins < 120) return '#faad14';
  return '#ff4d4f';
};

const createMarkerIcon = (color) => L.divIcon({
  className: '',
  html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 010-5 2.5 2.5 0 010 5z"/></svg>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
});

function LeafletMap({ gpsData }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    mapInstanceRef.current = L.map(mapRef.current).setView([25.2048, 55.2708], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapInstanceRef.current);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const validData = gpsData.filter(d => d.latitude && d.longitude);
    if (validData.length === 0) return;

    validData.forEach(d => {
      const lat = parseFloat(d.latitude);
      const lng = parseFloat(d.longitude);
      const color = getStatusColor(d.timestamp);
      const marker = L.marker([lat, lng], { icon: createMarkerIcon(color) }).addTo(map);
      marker.bindPopup(`
        <div style="min-width:180px">
          <div style="font-weight:600;font-size:14px;margin-bottom:6px">${d.assetName || d.asset?.name || 'Unknown'}</div>
          <div style="font-size:12px;line-height:1.8">
            <div><b>Lat:</b> ${lat.toFixed(6)}</div>
            <div><b>Lng:</b> ${lng.toFixed(6)}</div>
            <div><b>Speed:</b> ${d.speed ? parseFloat(d.speed).toFixed(1) + ' kn' : '-'}</div>
            <div><b>Heading:</b> ${d.heading ? parseFloat(d.heading).toFixed(0) + '°' : '-'}</div>
            <div><b>Updated:</b> ${d.timestamp ? new Date(d.timestamp).toLocaleString() : '-'}</div>
          </div>
        </div>
      `);
      markersRef.current.push(marker);
    });

    const bounds = L.latLngBounds(validData.map(d => [parseFloat(d.latitude), parseFloat(d.longitude)]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
  }, [gpsData]);

  return <div ref={mapRef} style={{ height: '100%', width: '100%' }} />;
}

export default function FleetMap() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/gps/latest');
      setData(Array.isArray(res.data) ? res.data : []);
    } catch (e) { message.error('Failed to load GPS data'); }
    finally { setLoading(false); }
  };

  const totalAssets = data.length;
  const assetsWithGps = data.filter(d => d.latitude && d.longitude).length;
  const avgSpeed = totalAssets > 0
    ? (data.reduce((sum, d) => sum + (parseFloat(d.speed) || 0), 0) / totalAssets).toFixed(1)
    : 0;

  const columns = [
    { title: 'Asset Name', dataIndex: 'assetName', key: 'assetName', render: (v, r) => v || r.asset?.name || '-', sorter: (a, b) => ((a.assetName || a.asset?.name || '').localeCompare(b.assetName || b.asset?.name || '')) },
    { title: 'Latitude', dataIndex: 'latitude', render: (v) => v ? parseFloat(v).toFixed(6) : '-', width: 130 },
    { title: 'Longitude', dataIndex: 'longitude', render: (v) => v ? parseFloat(v).toFixed(6) : '-', width: 130 },
    { title: 'Speed (kn)', dataIndex: 'speed', render: (v) => v ? parseFloat(v).toFixed(1) : '-', width: 100 },
    { title: 'Heading', dataIndex: 'heading', render: (v) => v ? `${parseFloat(v).toFixed(0)}\u00B0` : '-', width: 100 },
    { title: 'Last Updated', dataIndex: 'timestamp', render: (v) => v ? new Date(v).toLocaleString() : '-', width: 180,
      sorter: (a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0) },
    { title: 'Status', key: 'status', render: (_, r) => {
      if (!r.latitude || !r.longitude) return <Tag color="default">No GPS</Tag>;
      const mins = (Date.now() - new Date(r.timestamp).getTime()) / 60000;
      if (mins < 30) return <Tag color="green">Live</Tag>;
      if (mins < 120) return <Tag color="orange">Stale</Tag>;
      return <Tag color="red">Offline</Tag>;
    }, width: 100 },
  ];

  return (
    <div>
      <Card>
        <h1 style={{ margin: '0 0 16px 0', fontSize: 20 }}>Fleet Map</h1>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Total Assets" value={totalAssets} prefix={<CarOutlined />} /></Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Assets with GPS" value={assetsWithGps} prefix={<EnvironmentOutlined />} /></Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card><Statistic title="Average Speed (kn)" value={avgSpeed} prefix={<DashboardOutlined />} /></Card>
          </Col>
        </Row>

        <div style={{ height: 450, borderRadius: 8, overflow: 'hidden', marginBottom: 24, border: '1px solid #e8e8e8' }}>
          <LeafletMap gpsData={data} />
        </div>

        <Table loading={loading} dataSource={data} rowKey={(r) => r.id || r.assetId || Math.random()}
          columns={columns} pagination={{ pageSize: 10, showTotal: (t) => `Total ${t} positions` }} />
      </Card>
    </div>
  );
}
