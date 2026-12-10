const Review = require('../models/Review');
const Repairer = require('../models/Repairer');
const { getDBStatus } = require('../config/db');
const mockDB = require('../services/mockDatabase');

// @desc    Add review for a repairer
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res, next) => {
  try {
    const { repairerId, serviceRequestId, rating, comment } = req.body;
    const targetRepairerId =
      repairerId && typeof repairerId === 'object' ? repairerId._id : repairerId;

    if (!targetRepairerId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide repairerId, rating, and comment.',
      });
    }

    const dbStatus = getDBStatus();

    if (dbStatus.connected) {
      if (serviceRequestId) {
        const existing = await Review.findOne({ serviceRequestId });
        if (existing) {
          return res.status(400).json({
            success: false,
            message: 'A review has already been submitted for this repair.',
          });
        }
      }

      const review = await Review.create({
        customerId: req.user._id,
        repairerId: targetRepairerId,
        serviceRequestId: serviceRequestId || null,
        rating: Number(rating),
        comment,
      });

      // Recalculate average rating for repairer
      const allReviews = await Review.find({ repairerId: targetRepairerId });
      const avg = allReviews.reduce((acc, item) => item.rating + acc, 0) / allReviews.length;

      await Repairer.findOneAndUpdate(
        { userId: targetRepairerId },
        { rating: Number(avg.toFixed(1)), totalReviews: allReviews.length }
      );

      return res.status(201).json({ success: true, message: 'Review submitted successfully', data: review });
    } else {
      if (serviceRequestId && mockDB.reviews.some((r) => r.serviceRequestId === serviceRequestId)) {
        return res.status(400).json({
          success: false,
          message: 'A review has already been submitted for this repair.',
        });
      }

      const newReview = {
        _id: `rev_${Date.now()}`,
        customerId: req.user._id,
        customerName: req.user.name,
        repairerId: targetRepairerId,
        serviceRequestId: serviceRequestId || null,
        rating: Number(rating),
        comment,
        createdAt: new Date(),
      };
      mockDB.reviews.push(newReview);

      return res.status(201).json({ success: true, message: 'Review submitted successfully (Dev Database)', data: newReview });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Get review for a specific service request
// @route   GET /api/reviews/request/:id
// @access  Private
exports.getRequestReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dbStatus = getDBStatus();

    if (dbStatus.connected) {
      const review = await Review.findOne({ serviceRequestId: id }).populate('customerId', 'name');
      return res.status(200).json({ success: true, data: review || null });
    } else {
      const review = mockDB.reviews.find((r) => r.serviceRequestId === id) || null;
      return res.status(200).json({ success: true, data: review });
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Get reviews for a repairer
// @route   GET /api/reviews/repairer/:id
// @access  Public
exports.getRepairerReviews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const dbStatus = getDBStatus();

    if (dbStatus.connected) {
      const reviews = await Review.find({ repairerId: id }).populate('customerId', 'name').sort({ createdAt: -1 });
      return res.status(200).json({ success: true, count: reviews.length, data: reviews });
    } else {
      const reviews = mockDB.reviews.filter((r) => r.repairerId === id);
      return res.status(200).json({ success: true, count: reviews.length, data: reviews });
    }
  } catch (err) {
    next(err);
  }
};