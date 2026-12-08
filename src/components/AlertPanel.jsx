import { Card, Input, Badge } from 'antd';
import { useState } from 'react';
import './AlertPanel.css';

const { Search } = Input;

const AlertPanel = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const servicesAlerts = [];
  const inventoryAlerts = [];
  const contacts = [];

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="alert-panel">
      {/* Services Alert */}
      <Card
        title={
          <span>
            Services Alert <Badge count={servicesAlerts.length} showZero />
          </span>
        }
        className="alert-card"
        size="small"
      >
        <div className="alert-list">
          {servicesAlerts.length === 0 ? (
            <div className="alert-empty">No service alerts</div>
          ) : (
            servicesAlerts.map((alert) => (
              <div key={alert.id} className="alert-item">
                <div className="alert-content">
                  <div className="alert-title">
                    {alert.assetCode} - {alert.assetName}
                  </div>
                  <div className="alert-detail">
                    {alert.serviceType} (Due Date: {alert.dueDate})
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Inventory Alert */}
      <Card
        title={
          <span>
            Inventory Alert <Badge count={inventoryAlerts.length} showZero />
          </span>
        }
        className="alert-card"
        size="small"
      >
        <div className="alert-list">
          {inventoryAlerts.length === 0 ? (
            <div className="alert-empty">No inventory alerts</div>
          ) : (
            inventoryAlerts.map((alert) => (
              <div key={alert.id} className="alert-item">
                <div className="alert-content">
                  <div className="alert-title">{alert.itemName}</div>
                  <div className="alert-detail">Balance Qty. {alert.balanceQty}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Contacts Search */}
      <Card title="Contacts Search" className="alert-card" size="small">
        <Search
          placeholder="Search contacts..."
          allowClear
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="contacts-search"
        />
        <div className="contacts-list">
          {filteredContacts.length === 0 ? (
            <div className="alert-empty">No contacts</div>
          ) : (
            filteredContacts.map((contact) => (
              <div key={contact.id} className="contact-item">
                <div className="contact-info">
                  <div className="contact-name">{contact.name}</div>
                  <span className="contact-type">{contact.type || ''}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};

export default AlertPanel;
