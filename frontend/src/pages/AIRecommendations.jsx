import { useState } from 'react';
import API from '../api/axios';

const AIRecommendations = () => {
  const [activeType, setActiveType] = useState('promotion');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const types = [
    { id: 'promotion', label: 'Promotion Readiness', icon: '🚀' },
    { id: 'training', label: 'Training Needs', icon: '📚' },
    { id: 'ranking', label: 'Performance Ranking', icon: '🏆' },
    { id: 'feedback', label: 'Generate Feedback', icon: '💬' }
  ];

  const handleGenerate = async (typeId) => {
    setActiveType(typeId);
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const { data } = await API.post('/ai/recommend', { type: typeId });
      
      if (data.data.isError) {
        // Handle graceful degradation as requested in requirements
        setResult(data.data.recommendation);
        // Highlight that this is a fallback message
      } else {
        setResult(data.data.recommendation);
      }
    } catch (err) {
      console.error('AI Error:', err);
      setError(err.response?.data?.message || 'Failed to connect to AI service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>AI Intelligence Hub</h1>
        <p>Leverage advanced AI to analyze performance and generate actionable HR insights.</p>
      </div>

      <div className="glass-card">
        <h2>Select Analysis Type</h2>
        <div className="ai-controls">
          {types.map(type => (
            <button
              key={type.id}
              className={`ai-type-btn ${activeType === type.id ? 'active' : ''}`}
              onClick={() => handleGenerate(type.id)}
              disabled={loading}
            >
              <span style={{ marginRight: '8px' }}>{type.icon}</span>
              {type.label}
            </button>
          ))}
        </div>
        
        {loading && (
          <div className="ai-loading">
            <div className="spinner"></div>
            <p>Analyzing employee data with AI... This might take a moment.</p>
          </div>
        )}

        {error && (
          <div className="error-msg" style={{ marginTop: '20px' }}>
            {error}
          </div>
        )}

        {result && !loading && (
          <div style={{ marginTop: '24px' }}>
            <h3 style={{ marginBottom: '16px', color: 'var(--primary-light)' }}>
              Analysis Results
            </h3>
            <div className="ai-result">
              {result}
            </div>
          </div>
        )}
        
        {!result && !loading && !error && (
          <div className="empty-state">
            <div className="icon">🧠</div>
            <h3>Ready to analyze</h3>
            <p>Select an analysis type above to generate AI-powered insights for your team.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIRecommendations;
