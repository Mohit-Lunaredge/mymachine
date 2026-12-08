import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [activeCompanyId, setActiveCompanyId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('pms_token');
    const saved = localStorage.getItem('pms_user');
    if (token && saved) {
      try {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        setCompanies(parsed.companies || []);
        const savedCompanyId = localStorage.getItem('pms_active_company');
        setActiveCompanyId(savedCompanyId ? parseInt(savedCompanyId) : parsed.companyId || null);
      } catch (e) {
        localStorage.removeItem('pms_token');
        localStorage.removeItem('pms_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('pms_token', token);
    localStorage.setItem('pms_user', JSON.stringify(userData));
    setUser(userData);
    setCompanies(userData.companies || []);
    const defaultCompany = (userData.companies || []).find(c => c.isDefault) || userData.companies?.[0];
    const cid = defaultCompany?.id || userData.companyId || null;
    setActiveCompanyId(cid);
    if (cid) localStorage.setItem('pms_active_company', cid);
  };

  const logout = () => {
    localStorage.removeItem('pms_token');
    localStorage.removeItem('pms_user');
    localStorage.removeItem('pms_active_company');
    setUser(null);
    setCompanies([]);
    setActiveCompanyId(null);
  };

  const switchCompany = async (companyId) => {
    try {
      const res = await api.post('/auth/switch-company', { companyId });
      if (res.data.token) localStorage.setItem('pms_token', res.data.token);
      setActiveCompanyId(companyId);
      localStorage.setItem('pms_active_company', companyId);
      window.location.reload();
    } catch (err) {
      console.error('Company switch failed', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, companies, activeCompanyId, switchCompany }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
