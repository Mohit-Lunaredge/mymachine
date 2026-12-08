import React, { useState } from 'react';
import { Form, Input, Button, Card, App } from 'antd';
import { useNavigate, Link } from 'react-router-dom';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { message } = App.useApp();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', values);
      login(data.token, data.user);
      message.success('Login successful');
      navigate('/dashboard');
    } catch (err) {
      const errMsg = err.response?.data?.error || err.message || 'Login failed.';
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0a1929 0%, #0d2137 50%, #0d47a1 100%)',
        padding: 24,
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 8, width: '100%', maxWidth: 348 }}>
        <img
          src={new URL('../assets/logo.png', import.meta.url).href}
          alt="MyMachine.in"
          style={{ width: '100%', maxWidth: 348, height: 'auto', maxHeight: 180, objectFit: 'contain' }}
        />
      </div>

      <Card
        style={{
          width: '100%',
          maxWidth: 420,
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
        styles={{ body: { padding: '24px 32px' } }}
      >
        <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 600, color: '#1f2937' }}>Sign In</h2>
        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: 'Please enter your email' }, { type: 'email', message: 'Please enter a valid email' }]}
          >
            <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="Enter your email" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="Enter your password" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 8 }}>
            <Button type="primary" htmlType="submit" loading={loading} block size="large" style={{ height: 44, fontSize: 16 }}>
              Sign In
            </Button>
          </Form.Item>
        </Form>
        <p style={{ textAlign: 'center', marginTop: 16, marginBottom: 0 }}>
          Don't have an account? <Link to="/signup">Create Account</Link>
        </p>
      </Card>

      <p style={{ marginTop: 32, color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
        © MyMachine.in - Heavy Equipment Marketplace
      </p>
    </div>
  );
}
