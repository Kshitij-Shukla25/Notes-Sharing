const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const resourceService = require('../services/resourceService');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];
  const fileExt = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(fileExt)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Upload resource
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { title, subject, semester, resourceType } = req.body;

    const resourceData = {
      title,
      subject,
      semester,
      resource_type: resourceType,
      file_name: req.file.originalname,
      file_path: req.file.path,
      file_type: path.extname(req.file.originalname).toLowerCase(),
      file_size: req.file.size,
      uploaded_by: req.user.id
    };

    const resource = await resourceService.createResource(resourceData);
    
    res.status(201).json({
      message: 'Resource uploaded successfully',
      resource
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
});

// Get all resources with filters
router.get('/', async (req, res) => {
  try {
    const { search, subject, semester, resourceType, page = 1, limit = 12 } = req.query;
    
    const filters = {};
    if (search) filters.search = search;
    if (subject) filters.subject = subject;
    if (semester) filters.semester = semester;
    if (resourceType) filters.resourceType = resourceType;

    const result = await resourceService.getResources(filters, parseInt(page), parseInt(limit));

    res.json(result);
  } catch (error) {
    console.error('Fetch resources error:', error);
    res.status(500).json({ message: 'Failed to fetch resources', error: error.message });
  }
});

// Get recent resources
router.get('/recent', async (req, res) => {
  try {
    const resources = await resourceService.getRecentResources(6);
    res.json({ resources });
  } catch (error) {
    console.error('Fetch recent resources error:', error);
    res.status(500).json({ message: 'Failed to fetch recent resources', error: error.message });
  }
});

// Download resource
router.get('/download/:id', async (req, res) => {
  try {
    const resource = await resourceService.getResourceById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const filePath = resource.file_path;
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.download(filePath, resource.file_name);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Download failed', error: error.message });
  }
});

module.exports = router;