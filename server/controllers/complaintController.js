const Complaint = require('../models/Complaint');
const mongoose = require('mongoose');

const validateComplaint = (data) => {
  const errors = [];
  if (!data.title || data.title.trim().length < 5) {
    errors.push('Title must be at least 5 characters');
  }
  if (!data.description || data.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters');
  }
  if (!data.location || !data.location.trim()) {
    errors.push('Location is required');
  }
  if (!data.category) {
    errors.push('Category is required');
  }
  return errors;
};

exports.createComplaint = async (req, res) => {
  try {
    const { title, description, location, category, latitude, longitude } = req.body;
    
    const errors = validateComplaint({ title, description, location, category });
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : null;
    
    const complaintData = {
      userId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      category,
      image
    };

    if (latitude && !isNaN(parseFloat(latitude))) {
      complaintData.latitude = parseFloat(latitude);
    }
    if (longitude && !isNaN(parseFloat(longitude))) {
      complaintData.longitude = parseFloat(longitude);
    }

    const newComplaint = new Complaint(complaintData);
    await newComplaint.save();
    
    const populatedComplaint = await Complaint.findById(newComplaint._id).populate('userId', 'name email');
    
    res.status(201).json(populatedComplaint);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ 
        message: 'Validation Error', 
        errors: Object.values(err.errors).map(e => e.message) 
      });
    }
    res.status(500).json({ message: 'Server error while creating complaint' });
  }
};

exports.getUserComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ userId: req.user._id }).sort({ dateSubmitted: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
};
