const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  deleteRequest,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public or optionally authenticated to allow direct submission
router.route('/')
  .get(getAllRequests)
  .post(upload.single('image'), (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer') && !authHeader.includes('null') && !authHeader.includes('undefined')) {
      return protect(req, res, next);
    }
    next();
  }, createRequest);

router.get('/my', protect, getMyRequests);
router.route('/:id')
  .get(getRequestById)
  .delete(protect, deleteRequest);

router.put('/:id/status', protect, updateRequestStatus);

module.exports = router;
