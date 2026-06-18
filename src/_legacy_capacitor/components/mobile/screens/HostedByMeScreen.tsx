import { useState } from 'react';
import { ArrowLeft, Eye, Calendar, Star, MapPin, MoreVertical, Edit, Trash2, TrendingUp } from 'lucide-react';
import { Button } from '../../../components/ui/button';

const hostedListings = [
  {
    id: 'RENT-001',
    type: 'rental',
    title: 'Modern Apartment - Colombo 3',
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?w=800',
    location: 'Colombo 3',
    price: 'Rs 15,000/night',
    rating: 4.9,
    reviews: 128,
    views: 1523,
    bookings: 45,
    expiresIn: '45 days',
    status: 'approved',
  },
  {
    id: 'LIFE-002',
    type: 'lifestyle',
    title: 'Luxury Spa & Wellness Center',
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?w=800',
    location: 'Kandy',
    price: 'Rs 8,500/session',
    rating: 5.0,
    reviews: 89,
    views: 892,
    bookings: 67,
    expiresIn: '12 days',
    status: 'pending',
  },
  {
    id: 'TUT-003',
    type: 'tutoring',
    title: 'A/L Biology & Chemistry Classes',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
    location: 'Colombo 7',
    price: 'Rs 2,500/month',
    rating: 4.8,
    reviews: 156,
    views: 2341,
    bookings: 89,
    expiresIn: '88 days',
    status: 'approved',
  },
];

interface HostedByMeScreenProps {
  onBack: () => void;
}

export default function HostedByMeScreen({ onBack }: HostedByMeScreenProps) {
  const [selectedTab, setSelectedTab] = useState('all');

  const filteredListings = selectedTab === 'all'
    ? hostedListings
    : hostedListings.filter(l => l.status === selectedTab);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const totalViews = hostedListings.reduce((sum, l) => sum + l.views, 0);
  const totalBookings = hostedListings.reduce((sum, l) => sum + l.bookings, 0);
  const avgRating = (hostedListings.reduce((sum, l) => sum + l.rating, 0) / hostedListings.length).toFixed(1);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 pt-12 pb-6">
        <button onClick={onBack} className="text-white mb-4 flex items-center gap-2">
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white mb-2">Hosted by Me</h1>
        <p className="text-emerald-100 text-sm">{hostedListings.length} active listings</p>
      </div>

      {/* Stats */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <Eye className="h-5 w-5 text-blue-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-blue-900">{totalViews}</div>
            <div className="text-xs text-blue-600">Total Views</div>
          </div>
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <Calendar className="h-5 w-5 text-green-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-green-900">{totalBookings}</div>
            <div className="text-xs text-green-600">Bookings</div>
          </div>
          <div className="bg-yellow-50 rounded-xl p-3 text-center">
            <Star className="h-5 w-5 text-yellow-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-yellow-900">{avgRating}</div>
            <div className="text-xs text-yellow-600">Avg Rating</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setSelectedTab('all')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
              selectedTab === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            All ({hostedListings.length})
          </button>
          <button
            onClick={() => setSelectedTab('approved')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
              selectedTab === 'approved'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            Approved ({hostedListings.filter(l => l.status === 'approved').length})
          </button>
          <button
            onClick={() => setSelectedTab('pending')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
              selectedTab === 'pending'
                ? 'bg-emerald-600 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            Pending ({hostedListings.filter(l => l.status === 'pending').length})
          </button>
        </div>
      </div>

      {/* Listings */}
      <div className="px-4 py-4 space-y-4">
        {filteredListings.map((listing) => (
          <div key={listing.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="relative">
              <img src={listing.image} alt={listing.title} className="w-full h-40 object-cover" />
              <div className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(listing.status)}`}>
                {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-gray-900 mb-2">{listing.title}</h3>
              <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
                <MapPin className="h-4 w-4" />
                <span>{listing.location}</span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2 mb-3 py-3 border-y">
                <div className="text-center">
                  <div className="text-sm font-bold text-gray-900">{listing.views}</div>
                  <div className="text-xs text-gray-500">Views</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-bold text-gray-900">{listing.bookings}</div>
                  <div className="text-xs text-gray-500">Bookings</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <div className="text-sm font-bold text-gray-900">{listing.rating}</div>
                  </div>
                  <div className="text-xs text-gray-500">{listing.reviews} reviews</div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-emerald-600 font-bold">{listing.price}</div>
                  <div className="text-xs text-gray-500">Expires in {listing.expiresIn}</div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-9">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" className="h-9">
                    <TrendingUp className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
