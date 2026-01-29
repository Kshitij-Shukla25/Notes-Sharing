import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ResourceCard from '../components/ResourceCard';
import { FiUpload, FiSearch, FiBook, FiUsers, FiTrendingUp } from 'react-icons/fi';
import axios from 'axios';
import './Home.css';

const Home = () => {
  const { user } = useAuth();
  const [recentResources, setRecentResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentResources();
  }, []);

  const fetchRecentResources = async () => {
    try {
      const response = await axios.get('/api/resources/recent');
      setRecentResources(response.data.resources);
    } catch (error) {
      console.error('Failed to fetch recent resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (resource) => {
    try {
      const response = await axios.get(`/api/resources/download/${resource._id}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resource.file_name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handlePreview = (resource) => {
    if (resource.file_type === '.pdf') {
      const previewUrl = `http://localhost:5000/uploads/${resource.file_path.split('\\').pop()}`;
      window.open(previewUrl, '_blank');
    }
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Share & Access Academic Resources
              <span className="hero-subtitle">Effortlessly</span>
            </h1>
            <p className="hero-description">
              A centralized platform for college students to upload, organize, and share 
              notes, assignments, and study materials with their peers.
            </p>
            
            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/upload" className="btn btn-primary hero-btn">
                    <FiUpload size={20} />
                    Upload Resources
                  </Link>
                  <Link to="/resources" className="btn btn-secondary hero-btn">
                    <FiSearch size={20} />
                    Browse Resources
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary hero-btn">
                    Get Started
                  </Link>
                  <Link to="/resources" className="btn btn-secondary hero-btn">
                    <FiSearch size={20} />
                    Browse Resources
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose Our Platform?</h2>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FiBook />
              </div>
              <h3>Organized Resources</h3>
              <p>Find notes by subject, semester, and resource type with our intuitive filtering system.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FiUsers />
              </div>
              <h3>Peer Collaboration</h3>
              <p>Share your knowledge and learn from your peers in a collaborative environment.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FiTrendingUp />
              </div>
              <h3>Easy Access</h3>
              <p>Preview PDFs instantly and download resources with just a few clicks.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Resources Section */}
      <section className="recent-resources">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Recently Added Resources</h2>
            <Link to="/resources" className="view-all-link">
              View All Resources →
            </Link>
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
            </div>
          ) : recentResources.length > 0 ? (
            <div className="resources-grid">
              {recentResources.map(resource => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onPreview={handlePreview}
                  onDownload={handleDownload}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FiBook size={48} />
              <h3>No resources yet</h3>
              <p>Be the first to share your notes and help your peers!</p>
              {user && (
                <Link to="/upload" className="btn btn-primary">
                  Upload First Resource
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;