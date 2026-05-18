import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const AddEmployee = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: 'Engineering',
    skills: '',
    performanceScore: 80,
    experience: 2
  });
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });
    
    // Process skills into array
    const skillsArray = formData.skills
      .split(',')
      .map(s => s.trim())
      .filter(s => s !== '');
      
    if (skillsArray.length === 0) {
      setStatus({ type: 'error', message: 'Please add at least one skill' });
      setLoading(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        skills: skillsArray,
        performanceScore: Number(formData.performanceScore),
        experience: Number(formData.experience)
      };

      const { data } = await API.post('/employees', payload);
      
      setStatus({ type: 'success', message: 'Employee added successfully!' });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        department: 'Engineering',
        skills: '',
        performanceScore: 80,
        experience: 2
      });
      
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/employees');
      }, 2000);
      
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          (error.response?.data?.errors && error.response.data.errors[0]) || 
                          'Failed to add employee';
      setStatus({ type: 'error', message: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div>
      <div className="page-header">
        <h1>Add New Employee</h1>
        <p>Enter details to add a new member to your organization.</p>
      </div>

      <div className="glass-card form-card">
        {status.message && (
          <div className={status.type === 'error' ? 'error-msg' : 'success-msg'}>
            {status.message}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Jane Smith"
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="jane@company.com"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Department</label>
              <select
                name="department"
                className="form-input"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="Engineering">Engineering</option>
                <option value="Development">Development</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="HR">HR</option>
                <option value="Sales">Sales</option>
              </select>
            </div>
            <div className="form-group">
              <label>Years of Experience</label>
              <input
                type="number"
                name="experience"
                className="form-input"
                value={formData.experience}
                onChange={handleChange}
                required
                min="0"
                step="0.5"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Performance Score (0-100)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <input
                type="range"
                name="performanceScore"
                className="form-input"
                style={{ padding: 0 }}
                value={formData.performanceScore}
                onChange={handleChange}
                min="0"
                max="100"
              />
              <span style={{ fontSize: '18px', fontWeight: 'bold', width: '40px' }}>
                {formData.performanceScore}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>Skills (Comma separated)</label>
            <input
              type="text"
              name="skills"
              className="form-input"
              value={formData.skills}
              onChange={handleChange}
              required
              placeholder="e.g. React, Node.js, MongoDB"
            />
            <small style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '4px', display: 'block' }}>
              Separate multiple skills with commas.
            </small>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate('/employees')} style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 2 }}>
              {loading ? 'Adding...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmployee;
