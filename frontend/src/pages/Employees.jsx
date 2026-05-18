import { useState, useEffect } from 'react';
import API from '../api/axios';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      let url = '/employees';
      
      if (search || department) {
        url = `/employees/search?`;
        if (search) url += `name=${search}&`;
        if (department) url += `department=${department}`;
      }
      
      const { data } = await API.get(url);
      setEmployees(data.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEmployees();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search, department]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await API.delete(`/employees/${id}`);
        setEmployees(employees.filter(emp => emp._id !== id));
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Failed to delete employee');
      }
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Employee Directory</h1>
        <p>Manage and track your team's performance and skills.</p>
      </div>

      <div className="search-bar glass-card">
        <input
          type="text"
          className="form-input"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select 
          className="form-input" 
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          style={{ maxWidth: '200px' }}
        >
          <option value="">All Departments</option>
          <option value="Engineering">Engineering</option>
          <option value="Development">Development</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
          <option value="HR">HR</option>
          <option value="Sales">Sales</option>
        </select>
      </div>

      {loading ? (
        <div className="ai-loading">
          <div className="spinner"></div>
          <p>Loading employees...</p>
        </div>
      ) : employees.length === 0 ? (
        <div className="glass-card empty-state">
          <div className="icon">🔍</div>
          <h3>No employees found</h3>
          <p>Try adjusting your search filters or add a new employee.</p>
        </div>
      ) : (
        <div className="employee-grid">
          {employees.map(emp => (
            <div key={emp._id} className="employee-card">
              <div className="emp-header">
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div className="emp-avatar">{emp.name.charAt(0)}</div>
                  <div>
                    <div className="emp-name">{emp.name}</div>
                    <div className="emp-email">{emp.email}</div>
                  </div>
                </div>
                <div className="emp-dept">{emp.department}</div>
              </div>
              
              <div className="emp-details">
                <div className="emp-detail-item">
                  <span className="emp-detail-label">Performance</span>
                  <span className="emp-detail-value">{emp.performanceScore}/100</span>
                </div>
                <div className="emp-detail-item">
                  <span className="emp-detail-label">Experience</span>
                  <span className="emp-detail-value">{emp.experience} Years</span>
                </div>
              </div>

              <div className="score-bar">
                <div 
                  className={`score-fill ${emp.performanceScore >= 80 ? 'score-high' : emp.performanceScore >= 60 ? 'score-mid' : 'score-low'}`}
                  style={{ width: `${emp.performanceScore}%` }}
                ></div>
              </div>

              <div className="emp-skills">
                {emp.skills.map((skill, index) => (
                  <span key={index} className="skill-tag">{skill}</span>
                ))}
              </div>

              <div className="emp-actions">
                <button className="btn-danger" onClick={() => handleDelete(emp._id)} style={{ width: '100%' }}>
                  Remove Employee
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Employees;
