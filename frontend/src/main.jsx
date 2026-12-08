import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, App as AntApp } from 'antd';
import App from './App';
import './index.css';

const theme = {
  token: {
    colorPrimary: '#0d47a1',
    borderRadius: 4,
  },
  components: {
    Menu: {
      darkItemBg: '#0a1929',
      darkSubMenuItemBg: '#0d2137',
    },
  },
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider theme={theme}>
      <AntApp>
        <App />
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>
);
