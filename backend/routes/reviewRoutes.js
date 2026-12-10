const express = require('express');
const router = express.Router();
const {
  createReview,
  getRequestReview,
  getRepairerReviews,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createReview);
router.get('/request/:id', protect, getRequestReview);
router.get('/repairer/:id', getRepairerReviews);

module.exports = router;