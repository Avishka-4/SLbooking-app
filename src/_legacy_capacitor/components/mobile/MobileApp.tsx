import { useState } from 'react';
import { Home, Search, Plus, MessageCircle, User } from 'lucide-react';
import HomeScreen from './screens/HomeScreen';
import ExploreScreen from './screens/ExploreScreen';
import CreateScreen from './screens/CreateScreen';
import MessagesScreen from './screens/MessagesScreen';
import ProfileScreen from './screens/ProfileScreen';

export default function MobileApp() {
  const [activeTab, setActiveTab] = useState('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'explore':
        return <ExploreScreen />;
      case 'create':
        return <CreateScreen />;
      case 'messages':
        return <MessagesScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 max-w-md mx-auto">
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {renderScreen()}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-emerald-100 shadow-2xl z-50">
        <div className="flex justify-around items-center h-16 px-2">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center flex-1 py-2 transition-all ${
              activeTab === 'home' ? 'text-emerald-500' : 'text-gray-700'
            }`}
          >
            <Home className={`h-6 w-6 ${activeTab === 'home' ? 'fill-emerald-500' : ''}`} />
            <span className={`text-xs mt-1 font-semibold ${activeTab === 'home' ? 'text-emerald-600' : ''}`}>Home</span>
          </button>

          <button
            onClick={() => setActiveTab('explore')}
            className={`flex flex-col items-center justify-center flex-1 py-2 transition-all ${
              activeTab === 'explore' ? 'text-emerald-500' : 'text-gray-700'
            }`}
          >
            <Search className={`h-6 w-6 ${activeTab === 'explore' ? 'stroke-[2.5]' : ''}`} />
            <span className={`text-xs mt-1 font-semibold ${activeTab === 'explore' ? 'text-emerald-600' : ''}`}>Explore</span>
          </button>

          <button
            onClick={() => setActiveTab('create')}
            className="flex flex-col items-center justify-center -mt-8 transition-all"
          >
            <div className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-4 border-white" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <Plus className="h-8 w-8 text-white stroke-[3]" />
            </div>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`flex flex-col items-center justify-center flex-1 py-2 transition-all relative ${
              activeTab === 'messages' ? 'text-emerald-500' : 'text-gray-700'
            }`}
          >
            <MessageCircle className={`h-6 w-6 ${activeTab === 'messages' ? 'fill-emerald-500' : ''}`} />
            <span className={`text-xs mt-1 font-semibold ${activeTab === 'messages' ? 'text-emerald-600' : ''}`}>Messages</span>
            <span className="absolute top-1 right-6 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center flex-1 py-2 transition-all ${
              activeTab === 'profile' ? 'text-emerald-500' : 'text-gray-700'
            }`}
          >
            <User className={`h-6 w-6 ${activeTab === 'profile' ? 'fill-emerald-500' : ''}`} />
            <span className={`text-xs mt-1 font-semibold ${activeTab === 'profile' ? 'text-emerald-600' : ''}`}>Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
}
