import React, { useState, useEffect } from 'react';
import ResourceCard from '../components/ResourceCard';
import { FiSearch, FiFilter, FiBook } from 'react-icons/fi';
import axios from 'axios';
import './Resources.css';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    semester: '',
    resourceType: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });

  const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
  const resourceTypes = ['Notes', 'Assignments', 'PYQs', 'Books'];

  useEffect(() => {
    fetchResources();
  }, [filters, pagination.currentPage]);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 12,
        ...filters
      });

      const response = await axios.get(`/api/resources?${params}`);
      setResources(response.data.resources);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
    } catch (error) {
      console.error('Failed to fetch resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    fetchResources();
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      subject: '',
      semester: '',
      resourceType: ''
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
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

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="resources-page">
      <div className="container">
        <div className="resources-header">
          <h1>Browse Resources</h1>
          <p>Find and download academic resources shared by your peers</p>
        </div>

        {/* Search and Filters */}
        <div className="filters-section">
          <form onSubmit={handleSearchSubmit} className="search-form">
            <div className="search-input-group">
              <FiSearch className="search-icon" />
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Search by title or subject..."
                className="search-input"
              />
              <button type="submit" className="btn btn-primary search-btn">
                Search
              </button>
            </div>
          </form>

          <div className="filters-row">
            <div className="filter-group">
              <FiFilter className="filter-icon" />
              <select
                name="subject"
                value={filters.subject}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="">All Subjects</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English">English</option>
                <option value="History">History</option>
                <option value="Economics">Economics</option>
              </select>
            </div>

            <div className="filter-group">
              <select
                name="semester"
                value={filters.semester}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="">All Semesters</option>
                {semesters.map(sem => (
                  <option key={sem} value={sem}>{sem} Semester</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <select
                name="resourceType"
                value={filters.resourceType}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="">All Types</option>
                {resourceTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <button onClick={clearFilters} className="btn btn-secondary clear-btn">
              Clear Filters
            </button>
          </div>
        </div>

        {/* Results Info */}
        <div className="results-info">
          <p>
            Showing {resources.length} of {pagination.total} resources
            {(filters.search || filters.subject || filters.semester || filters.resourceType) && (
              <span className="filtered-text"> (filtered)</span>
            )}
          </p>
        </div>

        {/* Resources Grid */}
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : resources.length > 0 ? (
          <>
            <div className="resources-grid">
              {resources.map(resource => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onPreview={handlePreview}
                  onDownload={handleDownload}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="btn btn-secondary pagination-btn"
                >
                  Previous
                </button>
                
                <div className="pagination-info">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </div>
                
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="btn btn-secondary pagination-btn"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <FiBook size={48} />
            <h3>No resources found</h3>
            <p>
              {filters.search || filters.subject || filters.semester || filters.resourceType
                ? 'Try adjusting your filters or search terms.'
                : 'No resources have been uploaded yet.'}
            </p>
            <button onClick={clearFilters} className="btn btn-primary">
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;