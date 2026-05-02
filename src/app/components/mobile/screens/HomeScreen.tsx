import { useState } from 'react';
import { Search, MapPin, Bell, Heart, Star, TrendingUp, Home as HomeIcon, Settings, Briefcase, GraduationCap, Car, Building2, TreePine } from 'lucide-react';
import logoImage from 'figma:asset/e33f22c8f57ac029d2b21b7b913303c58a34d5a4.png';
import { useAuth } from '../../../contexts/AuthContext';
import ListingDetailModal from '../components/ListingDetailModal';
import LoginScreen from './LoginScreen';

const categories = [
  { icon: HomeIcon, label: 'Rentals', color: 'bg-blue-100 text-blue-600', category: 'rental' },
  { icon: Settings, label: 'Lifestyle', color: 'bg-purple-100 text-purple-600', category: 'lifestyle' },
  { icon: GraduationCap, label: 'Tutoring', color: 'bg-green-100 text-green-600', category: 'tutoring' },
  { icon: Briefcase, label: 'Business', color: 'bg-orange-100 text-orange-600', category: 'business' },
  { icon: TreePine, label: 'Lands', color: 'bg-emerald-100 text-emerald-600', category: 'land' },
  { icon: Car, label: 'Vehicles', color: 'bg-red-100 text-red-600', category: 'vehicle' },
];

const featuredListings = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?w=800',
    title: 'Modern Apartment',
    location: 'Colombo 3',
    price: 'Rs 15,000/night',
    rating: 4.9,
    reviews: 128,
    type: 'rental',
    featured: true,
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1598635031829-4bfae29d33eb?w=800',
    title: 'Luxury Villa',
    location: 'Galle',
    price: 'Rs 45,000/night',
    rating: 5.0,
    reviews: 89,
    type: 'rental',
    featured: true,
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?w=800',
    title: 'Spa & Wellness',
    location: 'Kandy',
    price: 'Rs 8,500/session',
    rating: 4.8,
    reviews: 76,
    type: 'lifestyle',
    featured: true,
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
    title: 'A/L Biology Classes',
    location: 'Colombo 7',
    price: 'Rs 2,500/month',
    rating: 4.9,
    reviews: 156,
    type: 'tutoring',
    featured: true,
  },
];

const trendingNearby = [
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    title: 'Restaurant & Bar',
    location: 'Galle Fort',
    price: 'Rs 12.5M',
    type: 'business',
  },
  {
    id: 6,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    title: 'Beachfront Land',
    location: 'Bentota',
    price: 'Rs 45M',
    type: 'land',
  },
];

export default function HomeScreen() {
  const { user, isLoggedIn } = useAuth();
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [showPostAd, setShowPostAd] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const handlePostAdClick = () => {
    if (!isLoggedIn) {
      setShowLogin(true);
    } else {
      setShowPostAd(true);
    }
  };

  if (showLogin) {
    return <LoginScreen onClose={() => setShowLogin(false)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with exact color gradient */}
      <div className="px-4 pt-16 pb-10 rounded-b-3xl shadow-lg relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>

        <div className="relative z-10 text-center">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src={logoImage} alt="SLbooking" className="h-28 w-auto drop-shadow-lg" />
          </div>

          {/* Welcome Message */}
          <div>
            {isLoggedIn ? (
              <h1 className="text-3xl font-bold text-gray-900">
                Hi, {user?.name.split(' ')[0]}! 👋
              </h1>
            ) : (
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome to SLbooking!
              </h1>
            )}
          </div>
        </div>
      </div>

      {/* Services & Market Selection */}
      <div className="px-4 py-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">What are you looking for?</h2>

        {/* Services Section */}
        <div className="mb-6">
          <div className="bg-white rounded-3xl shadow-lg p-5 border-2 border-emerald-100">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Settings className="h-5 w-5 text-emerald-600" />
              Services
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 border border-blue-200">
                <HomeIcon className="h-8 w-8 text-blue-600" />
                <span className="text-xs font-bold text-blue-900">Rentals</span>
              </button>
              <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 border border-purple-200">
                <Settings className="h-8 w-8 text-purple-600" />
                <span className="text-xs font-bold text-purple-900">Lifestyle</span>
              </button>
              <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 border border-green-200">
                <GraduationCap className="h-8 w-8 text-green-600" />
                <span className="text-xs font-bold text-green-900">Tutoring</span>
              </button>
            </div>
          </div>
        </div>

        {/* Market Section */}
        <div className="mb-6">
          <div className="bg-white rounded-3xl shadow-lg p-5 border-2 border-emerald-100">
            <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600" />
              Market
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 border border-orange-200">
                <Briefcase className="h-8 w-8 text-orange-600" />
                <span className="text-xs font-bold text-orange-900">Business</span>
              </button>
              <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 border border-emerald-200">
                <TreePine className="h-8 w-8 text-emerald-600" />
                <span className="text-xs font-bold text-emerald-900">Lands</span>
              </button>
              <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 border border-red-200">
                <Car className="h-8 w-8 text-red-600" />
                <span className="text-xs font-bold text-red-900">Vehicles</span>
              </button>
            </div>
          </div>
        </div>

        {/* Post an Ad Banner */}
        <button
          onClick={handlePostAdClick}
          className="w-full rounded-3xl shadow-lg p-6 relative overflow-hidden group"
          style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20 bg-white transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-500"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="text-left">
              <h3 className="text-white font-bold text-xl mb-1">Post Your Ad</h3>
              <p className="text-emerald-100 text-sm">Start selling or renting today!</p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <TrendingUp className="h-7 w-7 text-white" />
            </div>
          </div>
        </button>
      </div>

      {/* Featured Listings */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Featured Listings</h2>
            <p className="text-xs text-gray-500">Handpicked for you</p>
          </div>
          <button className="text-sm text-emerald-600 font-bold flex items-center gap-1">
            See All
            <TrendingUp className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-4">
          {featuredListings.map((listing, idx) => (
            <div
              key={listing.id}
              onClick={() => setSelectedListing(listing)}
              className="bg-white rounded-3xl shadow-md overflow-hidden active:scale-98 transition-all hover:shadow-xl"
            >
              <div className="relative">
                <img src={listing.image} alt={listing.title} className="w-full h-52 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                <div className="absolute top-3 right-3 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg">
                  <Heart className="h-5 w-5 text-gray-700" />
                </div>
                <div className="absolute top-3 left-3 px-4 py-1.5 rounded-full font-bold text-xs text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                  ⭐ Featured
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 mb-1 text-sm">{listing.title}</h3>
                        <div className="flex items-center gap-1 text-gray-600 text-xs">
                          <MapPin className="h-3 w-3 text-emerald-500" />
                          <span>{listing.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-lg">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-xs font-bold text-gray-900">{listing.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="text-emerald-600 font-bold text-lg">{listing.price}</span>
                <span className="text-xs text-gray-500">{listing.reviews} reviews</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Nearby */}
      <div className="px-4 py-4 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Trending Nearby</h2>
          </div>
          <button className="text-sm text-emerald-600 font-bold">See All</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 -mr-4 pr-4 scrollbar-hide">
          {trendingNearby.map((listing) => (
            <div
              key={listing.id}
              onClick={() => setSelectedListing(listing)}
              className="flex-shrink-0 w-64 bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all"
            >
              <div className="relative">
                <img src={listing.image} alt={listing.title} className="w-full h-36 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 text-sm mb-2 line-clamp-1">{listing.title}</h3>
                <div className="flex items-center gap-1 text-gray-500 text-xs mb-3">
                  <MapPin className="h-3 w-3 text-emerald-500" />
                  <span>{listing.location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-600 font-bold text-sm">{listing.price}</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
        />
      )}
    </div>
  );
}
