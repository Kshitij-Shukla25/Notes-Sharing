import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiFile, FiCheck } from 'react-icons/fi';
import axios from 'axios';
import './Upload.css';

const Upload = () => {
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    semester: '',
    resourceType: 'Notes'
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const navigate = useNavigate();

  const semesters = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
  const resourceTypes = ['Notes', 'Assignments', 'PYQs', 'Books'];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) return;

    const allowedTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
    const fileExt = '.' + selectedFile.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExt)) {
      setError('Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX files are allowed.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return;
    }

    setFile(selectedFile);
    setError('');
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!file) {
      setError('Please select a file to upload.');
      return;
    }

    setLoading(true);

    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('title', formData.title);
    uploadData.append('subject', formData.subject);
    uploadData.append('semester', formData.semester);
    uploadData.append('resourceType', formData.resourceType);

    try {
      await axios.post('/api/resources/upload', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuccess('Resource uploaded successfully!');
      
      // Reset form
      setFormData({
        title: '',
        subject: '',
        semester: '',
        resourceType: 'Notes'
      });
      setFile(null);

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/resources');
      }, 2000);

    } catch (error) {
      setError(error.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="upload-page">
      <div className="container">
        <div className="upload-container">
          <div className="upload-header">
            <h1>Upload Resource</h1>
            <p>Share your notes and help your fellow students</p>
          </div>

          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <FiCheck size={16} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g., Data Structures Chapter 1 Notes"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subject *</label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="e.g., Computer Science, Mathematics"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Semester *</label>
                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  <option value="">Select Semester</option>
                  {semesters.map(sem => (
                    <option key={sem} value={sem}>{sem} Semester</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Resource Type *</label>
                <select
                  name="resourceType"
                  value={formData.resourceType}
                  onChange={handleChange}
                  className="form-select"
                  required
                >
                  {resourceTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">File *</label>
              <div 
                className={`file-upload-area ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.ppt,.pptx"
                  className="file-input"
                  id="file-input"
                />
                
                {file ? (
                  <div className="file-selected">
                    <FiFile size={32} />
                    <div className="file-info">
                      <p className="file-name">{file.name}</p>
                      <p className="file-size">{formatFileSize(file.size)}</p>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setFile(null)}
                      className="remove-file"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <label htmlFor="file-input" className="file-upload-label">
                    <FiUpload size={32} />
                    <p>
                      <strong>Click to upload</strong> or drag and drop
                    </p>
                    <p className="file-types">PDF, DOC, DOCX, PPT, PPTX (max 10MB)</p>
                  </label>
                )}
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary upload-submit"
              disabled={loading}
            >
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  <FiUpload size={16} />
                  Upload Resource
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Upload;