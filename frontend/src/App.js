import React, { useState, useEffect } from 'react';
import axios from 'axios';

// IMPORTANT: Use EC2 public IP for browser access
// Replace 44.220.190.70 with your actual EC2 IP
const EC2_IP = window.location.hostname === 'localhost' ? 'localhost' : '44.220.190.70';
const API_BASE_URL = `http://${EC2_IP}:5000`;

function App() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('Checking...');

  // Test backend connection
  const testConnection = async () => {
    try {
      setConnectionStatus('Testing...');
      const response = await axios.get(`${API_BASE_URL}/`, { timeout: 5000 });
      if (response.data.message) {
        setConnectionStatus(`✅ Connected to Backend`);
        return true;
      }
    } catch (err) {
      setConnectionStatus(`❌ Cannot connect to Backend`);
      console.error('Connection test failed:', err);
      return false;
    }
  };

  // Fetch items from backend
  const fetchItems = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching from:', `${API_BASE_URL}/api/items`);
      const response = await axios.get(`${API_BASE_URL}/api/items`);
      
      console.log('Response:', response.data);
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
      setError(`Failed to fetch items: ${error.message}. Backend URL: ${API_BASE_URL}`);
    } finally {
      setLoading(false);
    }
  };

  // Add new item
  const addItem = async (e) => {
    e.preventDefault();
    try {
      setError('');
      console.log('Posting to:', `${API_BASE_URL}/api/items`);
      
      await axios.post(`${API_BASE_URL}/api/items`, { name, description });
      setName('');
      setDescription('');
      fetchItems(); // Refresh list
    } catch (error) {
      console.error('Error adding item:', error);
      setError(`Failed to add item: ${error.message}`);
    }
  };

  useEffect(() => {
    testConnection().then(isConnected => {
      if (isConnected) {
        fetchItems();
      } else {
        setError('Cannot connect to backend server. Make sure backend is running on port 5000.');
      }
    });
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>MERN Docker App 🐳</h1>
      <p>Running on AWS EC2 with Docker</p>
      
      {/* Connection Status */}
      <div style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        background: connectionStatus.includes('✅') ? '#d4edda' : '#f8d7da',
        border: `1px solid ${connectionStatus.includes('✅') ? '#c3e6cb' : '#f5c6cb'}`,
        borderRadius: '5px'
      }}>
        <h3 style={{ marginTop: 0, color: connectionStatus.includes('✅') ? '#155724' : '#721c24' }}>
          {connectionStatus}
        </h3>
        <p><strong>Frontend URL:</strong> {window.location.origin}</p>
        <p><strong>Backend API URL:</strong> {API_BASE_URL}</p>
        <p><strong>Backend API Endpoint:</strong> {API_BASE_URL}/api/items</p>
        
        <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
          <button 
            onClick={testConnection}
            style={{ padding: '8px 16px', background: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Test Connection
          </button>
          <button 
            onClick={fetchItems}
            style={{ padding: '8px 16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Refresh Data
          </button>
          <button 
            onClick={() => {
              // Open backend URL in new tab
              window.open(`${API_BASE_URL}/api/items`, '_blank');
            }}
            style={{ padding: '8px 16px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Open API
          </button>
        </div>
        
        {error && (
          <div style={{ marginTop: '15px', padding: '10px', background: '#fff3cd', border: '1px solid #ffeaa7' }}>
            <p style={{ margin: 0, color: '#856404' }}><strong>Error:</strong> {error}</p>
          </div>
        )}
      </div>
      
      {/* Add Item Form */}
      <div style={{ marginBottom: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '5px', border: '1px solid #e9ecef' }}>
        <h2 style={{ marginTop: 0 }}>Add New Item</h2>
        <form onSubmit={addItem} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Item Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ 
              padding: '10px', 
              flex: '1 1 200px',
              border: '1px solid #ced4da',
              borderRadius: '4px',
              minWidth: '200px'
            }}
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            style={{ 
              padding: '10px', 
              flex: '1 1 200px',
              border: '1px solid #ced4da',
              borderRadius: '4px',
              minWidth: '200px'
            }}
          />
          <button 
            type="submit"
            style={{ 
              padding: '10px 20px', 
              background: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer',
              flex: '0 0 auto'
            }}
          >
            Add Item
          </button>
        </form>
      </div>

      {/* Items List */}
      <div style={{ padding: '20px', background: 'white', border: '1px solid #dee2e6', borderRadius: '5px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h2 style={{ margin: 0 }}>Items List</h2>
          <span style={{ 
            padding: '5px 10px', 
            background: '#e9ecef', 
            borderRadius: '20px',
            fontSize: '14px'
          }}>
            {loading ? 'Loading...' : `${items.length} items`}
          </span>
        </div>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ 
              display: 'inline-block',
              width: '40px',
              height: '40px',
              border: '3px solid #f3f3f3',
              borderTop: '3px solid #3498db',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <p>Loading items from backend...</p>
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>No items found</p>
            <p>Add your first item using the form above!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f9fa' }}>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>#</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Description</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} style={{ 
                    borderBottom: '1px solid #dee2e6',
                    background: index % 2 === 0 ? '#f8f9fa' : 'white'
                  }}>
                    <td style={{ padding: '12px' }}>{index + 1}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{item.name}</td>
                    <td style={{ padding: '12px' }}>{item.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* System Info */}
      <div style={{ marginTop: '30px', padding: '20px', background: '#e9ecef', borderRadius: '5px' }}>
        <h3 style={{ marginTop: 0 }}>System Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          <div style={{ padding: '15px', background: 'white', borderRadius: '4px' }}>
            <h4 style={{ marginTop: 0, color: '#007bff' }}>Frontend</h4>
            <p><strong>Container:</strong> frontend-dev</p>
            <p><strong>Port:</strong> 3000</p>
            <p><strong>URL:</strong> http://44.220.190.70:3000</p>
          </div>
          <div style={{ padding: '15px', background: 'white', borderRadius: '4px' }}>
            <h4 style={{ marginTop: 0, color: '#28a745' }}>Backend</h4>
            <p><strong>Container:</strong> backend</p>
            <p><strong>Port:</strong> 5000</p>
            <p><strong>API:</strong> http://44.220.190.70:5000</p>
          </div>
          <div style={{ padding: '15px', background: 'white', borderRadius: '4px' }}>
            <h4 style={{ marginTop: 0, color: '#dc3545' }}>Database</h4>
            <p><strong>Container:</strong> mongodb</p>
            <p><strong>Port:</strong> 27017</p>
            <p><strong>Status:</strong> Running</p>
          </div>
          <div style={{ padding: '15px', background: 'white', borderRadius: '4px' }}>
            <h4 style={{ marginTop: 0, color: '#6c757d' }}>Network</h4>
            <p><strong>Name:</strong> mern-network</p>
            <p><strong>Type:</strong> Docker Bridge</p>
            <p><strong>Containers:</strong> 3 Connected</p>
          </div>
        </div>
      </div>

      {/* Test Buttons */}
      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p style={{ fontSize: '14px', color: '#6c757d' }}>
          Need help? Test these direct links:
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <a 
            href={`${API_BASE_URL}/api/items`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '8px 16px',
              background: '#6f42c1',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            Test Backend API
          </a>
          <a 
            href="http://44.220.190.70:5000"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '8px 16px',
              background: '#20c997',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '4px',
              fontSize: '14px'
            }}
          >
            Open Backend
          </a>
          <button 
            onClick={() => {
              // Direct test from browser
              fetch(`${API_BASE_URL}/api/items`)
                .then(res => res.json())
                .then(data => {
                  alert(`Backend returned ${Array.isArray(data) ? data.length : 'unknown'} items`);
                  console.log('Direct fetch result:', data);
                })
                .catch(err => alert(`Error: ${err.message}`));
            }}
            style={{
              padding: '8px 16px',
              background: '#fd7e14',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            Test from Browser
          </button>
        </div>
      </div>

      <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #dee2e6', fontSize: '12px', color: '#6c757d' }}>
        <p>📦 Docker Containers | 🌐 AWS EC2 | 🚀 MERN Stack | 🔗 Manual Networking</p>
      </div>
    </div>
  );
}

export default App;
