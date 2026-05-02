import { ArrowLeft, Heart, MapPin, Star, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';

const likedPosts = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1594873604892-b599f847e859?w=800',
    title: 'Modern Apartment in City Center',
    location: 'Colombo 3',
    price: 'Rs 15,000/night',
    rating: 4.9,
    reviews: 128,
    type: 'rental',
    savedDate: '2026-04-30',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1598635031829-4bfae29d33eb?w=800',
    title: 'Luxury Villa with Ocean View',
    location: 'Galle',
    price: 'Rs 45,000/night',
    rating: 5.0,
    reviews: 89,
    type: 'rental',
    savedDate: '2026-04-28',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1737352777897-e22953991a32?w=800',
    title: 'Luxury Spa & Massage',
    location: 'Kandy',
    price: 'Rs 8,500/session',
    rating: 5.0,
    reviews: 89,
    type: 'lifestyle',
    savedDate: '2026-04-25',
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
    title: 'A/L Biology & Chemistry Classes',
    location: 'Colombo 7',
    price: 'Rs 2,500/month',
    rating: 4.8,
    reviews: 156,
    type: 'tutoring',
    savedDate: '2026-04-22',
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    title: 'Profitable Restaurant & Bar',
    location: 'Galle Fort',
    price: 'Rs 12,500,000',
    rating: 4.7,
    reviews: 67,
    type: 'business',
    savedDate: '2026-04-20',
  },
];

interface LikedPostsScreenProps {
  onBack: () => void;
}

export default function LikedPostsScreen({ onBack }: LikedPostsScreenProps) {
  const [posts, setPosts] = useState(likedPosts);
  const [selectedFilter, setSelectedFilter] = useState('all');

  const handleRemove = (id: number) => {
    setPosts(posts.filter(post => post.id !== id));
  };

  const filteredPosts = selectedFilter === 'all'
    ? posts
    : posts.filter(post => post.type === selectedFilter);

  const categories = [
    { id: 'all', label: 'All', count: posts.length },
    { id: 'rental', label: 'Rentals', count: posts.filter(p => p.type === 'rental').length },
    { id: 'lifestyle', label: 'Lifestyle', count: posts.filter(p => p.type === 'lifestyle').length },
    { id: 'tutoring', label: 'Tutoring', count: posts.filter(p => p.type === 'tutoring').length },
    { id: 'business', label: 'Business', count: posts.filter(p => p.type === 'business').length },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 pt-12 pb-6">
        <button onClick={onBack} className="text-white mb-4 flex items-center gap-2">
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
        <h1 className="text-2xl font-bold text-white mb-2">Liked Posts</h1>
        <p className="text-emerald-100 text-sm">{posts.length} saved listings</p>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="flex gap-2 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedFilter(cat.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full font-medium text-sm transition-all ${
                selectedFilter === cat.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {cat.label} ({cat.count})
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredPosts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Heart className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">No liked posts yet</h3>
          <p className="text-gray-600 text-center text-sm">
            Start exploring and save your favorite listings here
          </p>
        </div>
      )}

      {/* Liked Posts Grid */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-1 gap-4">
          {filteredPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="flex gap-4">
                <img src={post.image} alt={post.title} className="w-32 h-32 object-cover flex-shrink-0" />
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-gray-900 text-sm line-clamp-2 flex-1">
                      {post.title}
                    </h3>
                    <button
                      onClick={() => handleRemove(post.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg ml-2"
                    >
                      <X className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
                    <MapPin className="h-3 w-3" />
                    <span>{post.location}</span>
                  </div>
                  <div className="flex items-center gap-1 mb-2">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs font-medium">{post.rating}</span>
                    <span className="text-gray-400 text-xs">({post.reviews})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-emerald-600 font-bold text-sm">{post.price}</span>
                    <span className="text-xs text-gray-400">Saved {new Date(post.savedDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
