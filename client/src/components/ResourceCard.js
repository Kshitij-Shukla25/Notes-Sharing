import React from 'react';
import { FiDownload, FiEye, FiFile, FiFileText, FiMonitor } from 'react-icons/fi';
import './ResourceCard.css';

const ResourceCard = ({ resource, onPreview, onDownload, showActions = true }) => {
  const getFileIcon = (fileType) => {
    switch (fileType) {
      case '.pdf':
        return <FiFile className="file-icon pdf" />;
      case '.doc':
      case '.docx':
        return <FiFileText className="file-icon doc" />;
      case '.ppt':
      case '.pptx':
        return <FiMonitor className="file-icon ppt" />;
      default:
        return <FiFile className="file-icon" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="resource-card">
      <div className="resource-header">
        {getFileIcon(resource.file_type)}
        <div className="resource-type-badge">
          {resource.resource_type}
        </div>
      </div>

      <div className="resource-content">
        <h3 className="resource-title">{resource.title}</h3>
        
        <div className="resource-meta">
          <div className="meta-item">
            <span className="meta-label">Subject:</span>
            <span className="meta-value">{resource.subject}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Semester:</span>
            <span className="meta-value">{resource.semester}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Size:</span>
            <span className="meta-value">{formatFileSize(resource.file_size)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Uploaded:</span>
            <span className="meta-value">{formatDate(resource.created_at)}</span>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="resource-actions">
          {resource.file_type === '.pdf' && (
            <button 
              onClick={() => onPreview(resource)}
              className="btn btn-secondary"
            >
              <FiEye size={16} />
              Preview
            </button>
          )}
          <button 
            onClick={() => onDownload(resource)}
            className="btn btn-primary"
          >
            <FiDownload size={16} />
            Download
          </button>
        </div>
      )}
    </div>
  );
};

export default ResourceCard;