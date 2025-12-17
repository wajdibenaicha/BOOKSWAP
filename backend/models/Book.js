const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  isbn: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
   coverUrl: {
    type: String,
    default: 'https://via.placeholder.com/150x200?text=Book+Cover'
  },
  image: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  condition: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
    default: 'good'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'swapped'],
    default: 'available'
  },
  location: {
    city: String,
    postalCode: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Book', bookSchema);