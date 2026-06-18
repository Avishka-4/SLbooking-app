import { useState } from 'react';
import { Star, X, Check, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';

interface ReviewSystemProps {
  listingTitle: string;
  onClose: () => void;
}

export default function ReviewSystem({ listingTitle, onClose }: ReviewSystemProps) {
  const [step, setStep] = useState(1);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [paymentId, setPaymentId] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyPayment = async () => {
    if (!paymentId.trim()) {
      toast.error('Please enter a payment ID');
      return;
    }

    setIsVerifying(true);
    // Simulate verification
    setTimeout(() => {
      setIsVerifying(false);
      if (paymentId.length >= 6) {
        toast.success('Payment ID verified successfully!');
        setStep(2);
      } else {
        toast.error('Invalid payment ID. Please check and try again.');
      }
    }, 1500);
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    if (reviewText.trim().length < 10) {
      toast.error('Review must be at least 10 characters');
      return;
    }

    toast.success('Review submitted successfully!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end max-w-md mx-auto">
      <div className="bg-white w-full rounded-t-3xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 py-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-white">Write a Review</h2>
            <button onClick={onClose} className="text-white">
              <X className="h-6 w-6" />
            </button>
          </div>
          <p className="text-emerald-100 text-sm">{listingTitle}</p>
        </div>

        {/* Progress Indicator */}
        <div className="px-4 py-4 bg-white border-b">
          <div className="flex items-center justify-between max-w-xs mx-auto">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                {step > 1 ? <Check className="h-5 w-5" /> : '1'}
              </div>
              <span className="text-xs mt-1 text-gray-600">Verify</span>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200 mx-2">
              <div className={`h-full ${step >= 2 ? 'bg-emerald-600' : 'bg-gray-200'} transition-all`}></div>
            </div>
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                2
              </div>
              <span className="text-xs mt-1 text-gray-600">Review</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
                <div className="flex gap-3">
                  <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-1">Payment Verification Required</h4>
                    <p className="text-sm text-blue-700">
                      To ensure authentic reviews, please enter your payment ID from the transaction.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., PAY-1234567890"
                  value={paymentId}
                  onChange={(e) => setPaymentId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
                <p className="text-xs text-gray-500 mt-2">
                  You can find your payment ID in the confirmation email or payment history.
                </p>
              </div>

              <Button
                onClick={handleVerifyPayment}
                disabled={isVerifying}
                className="w-full bg-emerald-600 hover:bg-emerald-700 py-6"
              >
                {isVerifying ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Check className="h-5 w-5 mr-2" />
                    Verify Payment
                  </>
                )}
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Rating <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2 justify-center py-4">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoveredRating(value)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-12 w-12 ${
                          value <= (hoveredRating || rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-center text-sm text-gray-600">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </p>
                )}
              </div>

              {/* Review Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Review <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={6}
                  placeholder="Share your experience with this listing..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600 resize-none"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Minimum 10 characters · {reviewText.length}/500
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  Submit Review
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
