import { Card, Row, Col } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { assetValueByLocation, assetStatusDistribution, monthlyAssetTrend } from '../data/mockData';
import './DashboardCharts.css';

const DashboardCharts = () => {
  // Custom colors for pie chart
  const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#8b5cf6'];

  return (
    <Row gutter={[20, 20]} className="dashboard-charts-row">
      {/* Bar Chart - Monthly Asset Trends */}
      <Col xs={24} lg={16}>
        <Card className="chart-card" title="Monthly Asset Trends">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyAssetTrend} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(226, 232, 240, 0.8)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(59, 130, 246, 0.15)'
                }}
                formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
              />
              <Legend />
              <Bar dataKey="hireIn" fill="url(#hireInGradient)" name="Hire In" radius={[8, 8, 0, 0]} />
              <Bar dataKey="hireOut" fill="url(#hireOutGradient)" name="Hire Out" radius={[8, 8, 0, 0]} />
              <Bar dataKey="purchase" fill="url(#purchaseGradient)" name="Purchase" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="hireInGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#1e3a8a" stopOpacity={0.8} />
                </linearGradient>
                <linearGradient id="hireOutGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={1} />
                  <stop offset="100%" stopColor="#065f46" stopOpacity={0.8} />
                </linearGradient>
                <linearGradient id="purchaseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#312e81" stopOpacity={0.8} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Col>

      {/* Pie Chart - Asset Status Distribution */}
      <Col xs={24} lg={8}>
        <Card className="chart-card" title="Asset Status Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={assetStatusDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {assetStatusDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e4e7f0',
                  borderRadius: '6px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </Col>

      {/* Bar Chart - Asset Value by Location */}
      <Col xs={24} lg={16}>
        <Card className="chart-card" title="Asset Value by Location">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={assetValueByLocation} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(226, 232, 240, 0.8)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(59, 130, 246, 0.15)'
                }}
                formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
              />
              <Bar dataKey="value" fill="url(#valueGradient2)" name="Asset Value" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="valueGradient2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#1e3a8a" stopOpacity={0.8} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </Col>

      {/* Pie Chart - Asset Value Distribution */}
      <Col xs={24} lg={8}>
        <Card className="chart-card" title="Asset Value Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={assetValueByLocation}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {assetValueByLocation.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.98)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(226, 232, 240, 0.8)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(59, 130, 246, 0.15)'
                }}
                formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </Col>
    </Row>
  );
};

export default DashboardCharts;

