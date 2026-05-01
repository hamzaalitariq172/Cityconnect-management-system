const Complaint = require('../models/Complaint');
const mongoose = require('mongoose');

exports.getAllComplaints = async (req, res) => {
  try {
    const { category, status } = req.query;
    const query = {};
    
    if (category && category.trim()) {
      query.category = category.trim();
    }
    if (status && status.trim()) {
      query.status = status.trim();
    }

    const complaints = await Complaint.find(query)
      .populate('userId', 'name email')
      .sort({ dateSubmitted: -1 })
      .lean();
      
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved'];
    
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid complaint ID' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, dateUpdated: Date.now() },
      { new: true, runValidators: true }
    ).populate('userId', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    res.json(complaint);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ 
        message: 'Validation Error', 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    res.status(500).json({ message: 'Server error while updating status' });
  }
};
