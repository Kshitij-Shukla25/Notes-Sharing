import React, { useState, useEffect } from 'react';
import { FiTrash2, FiUsers, FiBook, FiBarChart2, FiDownload } from 'react-icons/fi';
import axios from 'axios';
import './AdminPanel.css';

const AdminPanel = () => {
  const [resources, setResources] = useState([]);
  const [stats, setStats] = useState({
    totalResources: 0,
    totalUsers: 0,
    resourcesByType: [],
    recentUploads: []
  });
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resourcesRes, statsRes] = await Promise.all([
        axios.get('/api/admin/resources'),
        axios.get('/api/admin/stats')
      ]);
      
      setResources(resourcesRes.data.resources);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteResource = async (resourceId) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) {
      return;
    }

    setDeleteLoading(resourceId);
    try {
      await axios.delete(`/api/admin/resources/${resourceId}`);
      setResources(resources.filter(r => r.id !== resourceId));
      
      // Update stats
      setStats(prev => ({
        ...prev,
        totalResources: prev.totalResources - 1
      }));
    } catch (error) {
      console.error('Failed to delete resource:', error);
      alert('Failed to delete resource');
    } finally {
      setDeleteLoading(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Panel</h1>
          <p>Manage resources and monitor platform activity</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <FiBook />
            </div>
            <div className="stat-content">
              <h3>{stats.totalResources}</h3>
              <p>Total Resources</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FiUsers />
            </div>
            <div className="stat-content">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FiBarChart2 />
            </div>
            <div className="stat-content">
              <h3>{stats.resourcesByType.length}</h3>
              <p>Resource Types</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FiDownload />
            </div>
            <div className="stat-content">
              <h3>{stats.recentUploads.length}</h3>
              <p>Recent Uploads</p>
            </div>
          </div>
        </div>

        {/* Resource Types Breakdown */}
        {stats.resourcesByType.length > 0 && (
          <div className="section">
            <h2>Resources by Type</h2>
            <div className="type-breakdown">
              {stats.resourcesByType.map(type => (
                <div key={type._id} className="type-item">
                  <span className="type-name">{type._id}</span>
                  <span className="type-count">{type.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Resources Table */}
        <div className="section">
          <h2>All Resources ({resources.length})</h2>
          
          {resources.length > 0 ? (
            <div className="resources-table-container">
              <table className="resources-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Semester</th>
                    <th>Size</th>
                    <th>Uploaded By</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map(resource => (
                    <tr key={resource.id}>
                      <td className="title-cell">
                        <div className="resource-title">{resource.title}</div>
                        <div className="resource-filename">{resource.file_name}</div>
                      </td>
                      <td>{resource.subject}</td>
                      <td>
                        <span className="type-badge">{resource.resource_type}</span>
                      </td>
                      <td>{resource.semester}</td>
                      <td>{formatFileSize(resource.file_size)}</td>
                      <td>{resource.users?.email || 'Unknown'}</td>
                      <td>{formatDate(resource.created_at)}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteResource(resource.id)}
                          disabled={deleteLoading === resource.id}
                          className="btn btn-danger delete-btn"
                        >
                          {deleteLoading === resource.id ? (
                            <div className="spinner small"></div>
                          ) : (
                            <FiTrash2 size={14} />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <FiBook size={48} />
              <h3>No resources found</h3>
              <p>No resources have been uploaded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;