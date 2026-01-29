const express = require('express');
const fs = require('fs');
const resourceService = require('../services/resourceService');
const userService = require('../services/userService');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all resources for admin
router.get('/resources', adminAuth, async (req, res) => {
  try {
    const resources = await resourceService.getAllResourcesForAdmin();
    res.json({ resources });
  } catch (error) {
    console.error('Admin fetch resources error:', error);
    res.status(500).json({ message: 'Failed to fetch resources', error: error.message });
  }
});

// Delete resource
router.delete('/resources/:id', adminAuth, async (req, res) => {
  try {
    const resource = await resourceService.getResourceById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(resource.file_path)) {
      fs.unlinkSync(resource.file_path);
    }

    await resourceService.deleteResource(req.params.id);
    
    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Admin delete resource error:', error);
    res.status(500).json({ message: 'Failed to delete resource', error: error.message });
  }
});

// Get dashboard stats
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const [totalResources, totalUsers, resourcesByType, recentUploads] = await Promise.all([
      resourceService.getResourceCount(),
      userService.getUserCount(),
      resourceService.getResourcesByType(),
      resourceService.getRecentResources(5)
    ]);

    res.json({
      totalResources,
      totalUsers,
      resourcesByType,
      recentUploads
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
});

module.exports = router;