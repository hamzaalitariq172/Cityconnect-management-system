const express = require('express');
const router = express.Router();
const { getAllComplaints, updateStatus } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/complaints', getAllComplaints);
router.patch('/complaints/:id', updateStatus);

module.exports = router;
