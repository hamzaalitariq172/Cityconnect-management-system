const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User ID is required'] 
  },
  title: { 
    type: String, 
    required: [true, 'Title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: { 
    type: String, 
    required: [true, 'Description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  location: { 
    type: String, 
    required: [true, 'Location is required'],
    trim: true
  },
  latitude: { 
    type: Number,
    min: [-90, 'Latitude must be >= -90'],
    max: [90, 'Latitude must be <= 90']
  },
  longitude: { 
    type: Number,
    min: [-180, 'Longitude must be >= -180'],
    max: [180, 'Longitude must be <= 180']
  },
  image: { 
    type: String 
  },
  category: { 
    type: String, 
    enum: {
      values: ['Electricity', 'Water', 'Roads', 'Traffic', 'Government Offices'],
      message: '{VALUE} is not a valid category'
    },
    required: [true, 'Category is required'] 
  },
  status: { 
    type: String, 
    enum: {
      values: ['Pending', 'In Progress', 'Resolved'],
      message: '{VALUE} is not a valid status'
    },
    default: 'Pending' 
  },
  dateSubmitted: { 
    type: Date, 
    default: Date.now 
  },
  dateUpdated: { 
    type: Date, 
    default: Date.now 
  }
});

complaintSchema.pre('save', function(next) {
  this.dateUpdated = Date.now();
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
