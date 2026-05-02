import { useState } from 'react';
import { Search, SlidersHorizontal, MapPin, Star, Filter, Home, Settings, GraduationCap, Briefcase, TreePine, Car, X } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../../../components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';

// All 25 districts of Sri Lanka
const districts = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

const serviceCategories = [
  { id: 'rental', name: 'Rentals', icon: Home },
  { id: 'lifestyle', name: 'Lifestyle', icon: Settings },
  { id: 'tutoring', name: 'Tutoring', icon: GraduationCap },
];

const marketCategories = [
  { id: 'business', name: 'Businesses', icon: Briefcase },
  { id: 'land', name: 'Lands', icon: TreePine },
  { id: 'vehicle', name: 'Vehicles', icon: Car },
];

const listings = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?w=800',
    title: 'Modern Apartment in City Center',
    location: 'Colombo',
    price: 'Rs 15,000/night',
    rating: 4.9,
    reviews: 128,
    category: 'rental',
    type: 'services'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?w=800',
    title: 'Luxury Spa & Massage',
    location: 'Kandy',
    price: 'Rs 8,500/session',
    rating: 5.0,
    reviews: 89,
    category: 'lifestyle',
    type: 'services'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
    title: 'A/L Biology & Chemistry Classes',
    location: 'Colombo',
    price: 'Rs 2,500/month',
    rating: 4.8,
    reviews: 156,
    category: 'tutoring',
    type: 'services'
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    title: 'Profitable Restaurant & Bar',
    location: 'Galle',
    price: 'Rs 12,500,000',
    rating: 4.7,
    reviews: 67,
    category: 'business',
    type: 'market'
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    title: 'Prime Beachfront Land',
    location: 'Bentota',
    price: 'Rs 45,000,000',
    rating: 4.9,
    reviews: 23,
    category: 'land',
    type: 'market'
  },
  {
    id: 6,
    image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800',
    title: '2019 Toyota Prado',
    location: 'Colombo',
    price: 'Rs 18,500,000',
    rating: 4.6,
    reviews: 12,
    category: 'vehicle',
    type: 'market'
  },
];

export default function ExploreScreen() {
  const [activeSection, setActiveSection] = useState<'services' | 'market'>('services');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);

  const filteredListings = listings.filter(listing => {
    const matchesSection = listing.type === activeSection;
    const matchesCategory = !selectedCategory || listing.category === selectedCategory;
    const matchesDistrict = !selectedDistrict || listing.location.includes(selectedDistrict);
    const matchesSearch = !searchQuery ||
      listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      listing.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSection && matchesCategory && matchesDistrict && matchesSearch;
  });

  const activeCategories = activeSection === 'services' ? serviceCategories : marketCategories;

  const sectionThemes = {
    services: {
      title: 'SLbooking Services',
      tagline1: 'Explore local.',
      tagline2: 'Enjoy deals.',
      tagline3: 'Experience Sri Lanka.',
      description: 'Book stays, lifestyle services, and tutoring — all from one trusted platform.',
    },
    market: {
      title: 'Sri Lanka Market',
      tagline1: 'Explore the island.',
      tagline2: 'Enjoy the comfort.',
      tagline3: 'Experience Sri Lanka.',
      description: 'Discover businesses, lands, and vehicles across the island.',
    }
  };

  const currentTheme = sectionThemes[activeSection];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with exact gradient */}
      <div className="px-4 pt-12 pb-6 shadow-md relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>

        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{currentTheme.title}</h1>
          <div className="mb-1">
            <p className="text-emerald-600 text-sm font-bold">{currentTheme.tagline1}</p>
            <p className="text-emerald-600 text-sm font-bold">{currentTheme.tagline2}</p>
            <p className="text-emerald-600 text-sm font-bold">{currentTheme.tagline3}</p>
          </div>
          <p className="text-gray-700 text-xs mb-4">{currentTheme.description}</p>

          {/* Search Bar */}
          <div className="bg-white rounded-2xl shadow-lg p-3 flex items-center gap-3 mb-4 border border-white/50">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search listings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 outline-none text-sm text-gray-900 placeholder:text-gray-400"
            />
            <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
              <SheetTrigger asChild>
                <button className="p-2 rounded-lg shadow-sm" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                  <SlidersHorizontal className="h-5 w-5 text-white" />
                </button>
              </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-3xl max-w-md mx-auto">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="py-4">
                <h3 className="font-semibold mb-3 text-sm">District</h3>
                <div className="max-h-64 overflow-y-auto space-y-2 mb-6">
                  <button
                    onClick={() => setSelectedDistrict('')}
                    className={`w-full text-left px-4 py-2 rounded-lg ${!selectedDistrict ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100'}`}
                  >
                    All Districts
                  </button>
                  {districts.map(district => (
                    <button
                      key={district}
                      onClick={() => setSelectedDistrict(district)}
                      className={`w-full text-left px-4 py-2 rounded-lg ${selectedDistrict === district ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100'}`}
                    >
                      {district}
                    </button>
                  ))}
                </div>
                <Button
                  onClick={() => setFilterOpen(false)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  Apply Filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setActiveSection('services');
                setSelectedCategory('');
              }}
              className={`flex-1 py-3 rounded-2xl font-bold transition-all shadow-md ${
                activeSection === 'services'
                  ? 'bg-white text-emerald-600'
                  : 'bg-white/30 text-gray-700'
              }`}
            >
              Services
            </button>
            <button
              onClick={() => {
                setActiveSection('market');
                setSelectedCategory('');
              }}
              className={`flex-1 py-3 rounded-2xl font-bold transition-all shadow-md ${
                activeSection === 'market'
                  ? 'bg-white text-emerald-600'
                  : 'bg-white/30 text-gray-700'
              }`}
            >
              Market
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="px-4 py-4 bg-white border-b shadow-sm">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('')}
            className={`flex-shrink-0 px-5 py-2.5 rounded-full font-bold text-sm transition-all shadow-sm ${
              !selectedCategory
                ? 'text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
            style={!selectedCategory ? { background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' } : {}}
          >
            All
          </button>
          {activeCategories.map(cat => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all shadow-sm ${
                  selectedCategory === cat.id
                    ? 'text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
                style={selectedCategory === cat.id ? { background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' } : {}}
              >
                <Icon className="h-4 w-4" />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Filters */}
      {(selectedDistrict || selectedCategory) && (
        <div className="px-4 py-3 bg-emerald-50 flex items-center gap-2 flex-wrap">
          <span className="text-sm text-gray-600">Active filters:</span>
          {selectedDistrict && (
            <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full text-sm">
              <MapPin className="h-3 w-3" />
              {selectedDistrict}
              <button onClick={() => setSelectedDistrict('')}>
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {selectedCategory && (
            <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full text-sm">
              {activeCategories.find(c => c.id === selectedCategory)?.name}
              <button onClick={() => setSelectedCategory('')}>
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Listings Grid */}
      <div className="px-4 py-4">
        <p className="text-sm text-gray-600 mb-4">{filteredListings.length} listings found</p>
        <div className="grid grid-cols-2 gap-3">
          {filteredListings.map(listing => (
            <div key={listing.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <img src={listing.image} alt={listing.title} className="w-full h-32 object-cover" />
              <div className="p-3">
                <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-2">{listing.title}</h3>
                <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{listing.location}</span>
                </div>
                <div className="flex items-center gap-1 mb-2">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs font-medium">{listing.rating}</span>
                  <span className="text-gray-400 text-xs">({listing.reviews})</span>
                </div>
                <span className="text-emerald-600 font-bold text-xs block truncate">{listing.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
