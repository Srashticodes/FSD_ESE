import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    avgScore: 0,
    topPerformers: 0,
    departments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/employees');
        const employees = data.data;
        
        const total = employees.length;
        const avg = total > 0 ? Math.round(employees.reduce((acc, emp) => acc + emp.performanceScore, 0) / total) : 0;
        const top = employees.filter(emp => emp.performanceScore >= 85).length;
        const depts = new Set(employees.map(emp => emp.department)).size;

        setStats({ totalEmployees: total, avgScore: avg, topPerformers: top, departments: depts });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening with your team today.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div className="stat-value">{loading ? '-' : stats.totalEmployees}</div>
          <div className="stat-label">Total Employees</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon teal">📈</div>
          <div className="stat-value">{loading ? '-' : `${stats.avgScore}%`}</div>
          <div className="stat-label">Average Performance</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon gold">⭐</div>
          <div className="stat-value">{loading ? '-' : stats.topPerformers}</div>
          <div className="stat-label">Top Performers (85%+)</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon pink">🏢</div>
          <div className="stat-value">{loading ? '-' : stats.departments}</div>
          <div className="stat-label">Active Departments</div>
        </div>
      </div>

      <div className="glass-card">
        <h2>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <Link to="/add-employee" className="btn-primary" style={{ width: 'auto', textDecoration: 'none' }}>
            + Add New Employee
          </Link>
          <Link to="/ai-recommendations" className="btn-accent" style={{ textDecoration: 'none' }}>
            Get AI Insights
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
