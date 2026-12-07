import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Star, Wrench, AlertCircle } from 'lucide-react';
import { requestService, reviewService } from '../services/api';
import Notification from '../components/Notification';

const RateRepairerPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [existingReview, setExistingReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState({ message: '', type: 'info' });

  useEffect(() => {
    const loadReviewDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const [requestResponse, reviewResponse] = await Promise.all([
          requestService.getById(id),
          reviewService.getForRequest(id),
        ]);
        const requestData = requestResponse.data?.data;
        if (!requestData) throw new Error('Repair request could not be found.');
        setRequest(requestData);
        setExistingReview(reviewResponse.data?.data || null);
      } catch (err) {
        setError(err.message || 'Could not load this completed repair.');
      } finally {
        setLoading(false);
      }
    };
    loadReviewDetails();
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating) {
      setNotification({ message: 'Please select a star rating.', type: 'error' });
      return;
    }
    if (!comment.trim()) {
      setNotification({ message: 'Please add a short comment about the repair.', type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await reviewService.create({
        serviceRequestId: request._id,
        repairerId: request.assignedRepairerId,
        rating,
        comment: comment.trim(),
      });
      setExistingReview(response.data?.data || { rating, comment: comment.trim() });
      setNotification({ message: 'Thank you! Your rating has been submitted.', type: 'success' });
    } catch (err) {
      setNotification({ message: err.message || 'Could not submit your rating.', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-[50vh] flex items-center justify-center text-sm text-slate-500">Loading repair details...</div>;
  }

  if (error || !request) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h1 className="text-xl font-bold text-navy-900">Unable to open rating</h1>
        <p className="text-sm text-slate-500">{error || 'Repair request not found.'}</p>
        <Link to="/dashboard/customer" className="inline-flex px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold">Back to dashboard</Link>
      </div>
    );
  }

  if (request.status !== 'completed' || !request.assignedRepairerId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="text-xl font-bold text-navy-900">Rating not available yet</h1>
        <p className="text-sm text-slate-500">You can rate the repairer after the repair has been marked as completed.</p>
        <Link to="/dashboard/customer" className="inline-flex px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link to="/dashboard/customer" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy-900 mb-7">
        <ArrowLeft className="w-4 h-4" /> Back to dashboard
      </Link>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-soft overflow-hidden">
        <div className="bg-navy-900 px-6 sm:px-8 py-8 text-white">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center mb-4">
            <Wrench className="w-6 h-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Repair completed</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">How was your repair experience?</h1>
          <p className="text-sm text-slate-300 mt-2">Your feedback helps other people choose a reliable local repairer.</p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs text-slate-500 font-semibold">Repair request</p>
            <h2 className="text-base font-bold text-navy-900 mt-1">{request.category}</h2>
            <p className="text-sm text-slate-600 mt-1">{request.description}</p>
            <p className="text-xs text-teal-700 font-semibold mt-3">Repairer: {request.assignedRepairerName || 'Your repair professional'}</p>
          </div>

          {existingReview ? (
            <div className="text-center py-5 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-bold text-navy-900">Thank you for your feedback!</h2>
              <div className="flex justify-center gap-1" aria-label={`Your rating: ${existingReview.rating} out of 5`}>
                {[1, 2, 3, 4, 5].map((value) => <Star key={value} className={`w-6 h-6 ${value <= existingReview.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />)}
              </div>
              <p className="text-sm text-slate-600">{existingReview.comment}</p>
              <p className="text-xs text-slate-500">A review has already been submitted for this repair.</p>
              <Link to="/dashboard/customer" className="inline-flex mt-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-bold">Return to dashboard</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="text-center space-y-3">
                <h2 className="text-sm font-bold text-navy-900">Choose your rating</h2>
                <div className="flex items-center justify-center gap-2" role="radiogroup" aria-label="Repairer rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} star${value > 1 ? 's' : ''}`}
                      onMouseEnter={() => setHoveredRating(value)}
                      onMouseLeave={() => setHoveredRating(0)}
                      onFocus={() => setHoveredRating(value)}
                      onBlur={() => setHoveredRating(0)}
                      onClick={() => setRating(value)}
                      className="p-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <Star className={`w-9 h-9 sm:w-11 sm:h-11 transition-colors ${value <= (hoveredRating || rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
                <p className="text-xs font-semibold text-slate-500">{rating ? `${rating} out of 5 stars` : 'Tap a star to rate'}</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="review-comment" className="block text-sm font-bold text-navy-900">Tell us about your experience</label>
                <textarea
                  id="review-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  required
                  placeholder="Was the repair completed well? Was the repairer punctual and helpful?"
                  className="w-full rounded-2xl border border-slate-200 p-4 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-y"
                />
                <p className="text-right text-[11px] text-slate-400">{comment.length}/1000</p>
              </div>

              <button type="submit" disabled={submitting || !rating || !comment.trim()} className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors">
                {submitting ? 'Submitting review...' : 'Submit rating'}
              </button>
            </form>
          )}
        </div>
      </div>

      {notification.message && <Notification type={notification.type} message={notification.message} onClose={() => setNotification({ message: '', type: 'info' })} />}
    </div>
  );
};

export default RateRepairerPage;
