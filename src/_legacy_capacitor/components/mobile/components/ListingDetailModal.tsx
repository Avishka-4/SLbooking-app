import { X, MapPin, Star, Heart, Share2, Phone, Mail, ChevronLeft, ChevronRight, MessageCircle, Calendar, Users, Bed, Bath, Wifi, Car as CarIcon, Check } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';

interface ListingDetailModalProps {
  listing: any;
  onClose: () => void;
}

export default function ListingDetailModal({ listing, onClose }: ListingDetailModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);

  // Mock additional images
  const images = [
    listing.image,
    listing.image,
    listing.image,
  ];

  const amenities = ['WiFi', 'AC', 'Kitchen', 'Parking', 'TV', 'Hot Water'];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end max-w-md mx-auto">
      <div className="bg-white w-full h-[90vh] rounded-t-3xl overflow-hidden flex flex-col">
        {/* Image Gallery */}
        <div className="relative">
          <img
            src={images[currentImageIndex]}
            alt={listing.title}
            className="w-full h-64 object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-4 left-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
          >
            <X className="h-5 w-5 text-gray-700" />
          </button>
          <button
            onClick={() => setIsLiked(!isLiked)}
            className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
          >
            <Heart className={`h-5 w-5 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
          </button>

          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-lg"
              >
                <ChevronLeft className="h-5 w-5 text-gray-700" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-lg"
              >
                <ChevronRight className="h-5 w-5 text-gray-700" />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1">
                {images.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-1.5 h-1.5 rounded-full ${
                      idx === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-2">{listing.title}</h2>
              <div className="flex items-center gap-1 text-gray-600 mb-2">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{listing.location}</span>
              </div>
              {listing.rating && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{listing.rating}</span>
                  <span className="text-gray-500 text-sm">({listing.reviews} reviews)</span>
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-emerald-600">{listing.price}</div>
            </div>
          </div>

          {/* Quick Info */}
          {listing.type === 'rental' && (
            <div className="grid grid-cols-4 gap-2 mb-6">
              <div className="bg-gray-50 rounded-lg p-2 text-center">
                <Users className="h-5 w-5 mx-auto mb-1 text-gray-600" />
                <div className="text-xs text-gray-600">4 guests</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-2 text-center">
                <Bed className="h-5 w-5 mx-auto mb-1 text-gray-600" />
                <div className="text-xs text-gray-600">2 beds</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-2 text-center">
                <Bath className="h-5 w-5 mx-auto mb-1 text-gray-600" />
                <div className="text-xs text-gray-600">2 baths</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-2 text-center">
                <CarIcon className="h-5 w-5 mx-auto mb-1 text-gray-600" />
                <div className="text-xs text-gray-600">Parking</div>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Beautiful modern property in the heart of {listing.location}. Perfect for business travelers and families.
              Enjoy all the amenities and comfort you need for a pleasant stay.
            </p>
          </div>

          {/* Amenities */}
          <div className="mb-6">
            <h3 className="font-bold text-gray-900 mb-3">Amenities</h3>
            <div className="grid grid-cols-2 gap-2">
              {amenities.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {amenity}
                </div>
              ))}
            </div>
          </div>

          {/* Host Info */}
          <div className="mb-6 bg-gray-50 rounded-2xl p-4">
            <h3 className="font-bold text-gray-900 mb-3">Hosted by</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full shadow-md flex items-center justify-center text-white font-bold" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                SP
              </div>
              <div>
                <div className="font-semibold text-gray-900">Saman Perera</div>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>4.8 · 12 listings</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1">
                <Phone className="h-4 w-4 mr-2" />
                Call
              </Button>
              <Button variant="outline" className="flex-1">
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="px-4 py-4 border-t bg-white">
          <div className="flex gap-2">
            <Button className="flex-1 py-6 text-white font-bold shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <MessageCircle className="h-5 w-5 mr-2" />
              Contact Host
            </Button>
            <Button className="flex-1 py-6 bg-white text-emerald-600 border-2 border-emerald-600 hover:bg-emerald-50 font-bold shadow-lg">
              <Calendar className="h-5 w-5 mr-2" />
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
