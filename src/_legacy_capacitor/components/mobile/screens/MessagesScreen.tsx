import { useState } from 'react';
import { Search, MoreVertical, Send, Image, Paperclip, Phone, Video, ArrowLeft, MessageCircle } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { Button } from '../../../components/ui/button';
import LoginScreen from './LoginScreen';

const conversations = [
  {
    id: 1,
    name: 'Saman Perera',
    avatar: 'SP',
    lastMessage: 'Is the apartment still available?',
    time: '2m ago',
    unread: 2,
    online: true,
    listing: 'Modern Apartment - Colombo 3'
  },
  {
    id: 2,
    name: 'Nimali Fernando',
    avatar: 'NF',
    lastMessage: 'Thank you for your interest!',
    time: '1h ago',
    unread: 0,
    online: false,
    listing: 'Luxury Villa - Galle'
  },
  {
    id: 3,
    name: 'Kamal Silva',
    avatar: 'KS',
    lastMessage: 'What are the check-in times?',
    time: '3h ago',
    unread: 1,
    online: true,
    listing: 'Beach House - Bentota'
  },
  {
    id: 4,
    name: 'Dilini Rajapakse',
    avatar: 'DR',
    lastMessage: 'The photos look great!',
    time: '1d ago',
    unread: 0,
    online: false,
    listing: 'Hillside Villa - Nuwara Eliya'
  },
];

const messages = [
  {
    id: 1,
    sender: 'other',
    text: 'Hi! Is the apartment still available for next weekend?',
    time: '10:30 AM',
  },
  {
    id: 2,
    sender: 'me',
    text: 'Yes, it is! The dates are available.',
    time: '10:32 AM',
  },
  {
    id: 3,
    sender: 'other',
    text: 'Great! Can you tell me more about the amenities?',
    time: '10:33 AM',
  },
  {
    id: 4,
    sender: 'me',
    text: 'Of course! It has WiFi, AC, full kitchen, parking, and a great city view. Also includes hot water and TV.',
    time: '10:35 AM',
  },
  {
    id: 5,
    sender: 'other',
    text: 'Sounds perfect! What about the check-in process?',
    time: '10:36 AM',
  },
];

export default function MessagesScreen() {
  const { isLoggedIn } = useAuth();
  const [selectedChat, setSelectedChat] = useState<number | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLogin, setShowLogin] = useState(false);

  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.listing.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Show login screen if requested
  if (showLogin) {
    return <LoginScreen onClose={() => setShowLogin(false)} />;
  }

  // Show login prompt if not logged in
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        <div className="text-center bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            <MessageCircle className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Start Messaging</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">Sign in to chat with hosts, buyers, and connect with your audience</p>
          <Button
            onClick={() => setShowLogin(true)}
            className="w-full py-6 rounded-2xl text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
          >
            Sign In to Continue
          </Button>
        </div>
      </div>
    );
  }

  if (selectedChat) {
    const chat = conversations.find(c => c.id === selectedChat);
    if (!chat) return null;

    return (
      <div className="h-screen flex flex-col bg-gray-50">
        {/* Chat Header */}
        <div className="px-4 pt-12 pb-4 shadow-md relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <button onClick={() => setSelectedChat(null)} className="w-10 h-10 rounded-xl bg-white shadow-md flex items-center justify-center text-gray-700">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="w-10 h-10 rounded-full shadow-md flex items-center justify-center text-white font-bold" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                {chat.avatar}
              </div>
              <div className="flex-1">
                <h2 className="text-gray-900 font-bold">{chat.name}</h2>
                <p className="text-emerald-600 text-xs font-medium">{chat.online ? '● Online' : 'Offline'}</p>
              </div>
              <button className="text-gray-700 p-2 bg-white rounded-xl shadow-md">
                <Phone className="h-5 w-5" />
              </button>
              <button className="text-gray-700 p-2 bg-white rounded-xl shadow-md">
                <MoreVertical className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 bg-white rounded-xl p-2 shadow-sm">
              <p className="text-emerald-600 text-xs font-medium">Re: {chat.listing}</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                  msg.sender === 'me'
                    ? 'text-white rounded-br-sm shadow-md'
                    : 'bg-white text-gray-900 rounded-bl-sm shadow-md'
                }`}
                style={msg.sender === 'me' ? { background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' } : {}}
              >
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <p
                  className={`text-xs mt-1 ${
                    msg.sender === 'me' ? 'text-emerald-100' : 'text-gray-500'
                  }`}
                >
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-500 hover:text-emerald-600">
              <Paperclip className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-500 hover:text-emerald-600">
              <Image className="h-5 w-5" />
            </button>
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 bg-gray-100 rounded-full outline-none text-sm"
            />
            <button className="p-2 rounded-full text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-4 pt-12 pb-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Messages</h1>
          <p className="text-emerald-600 text-sm font-medium mb-4">Chat with hosts and buyers</p>

          {/* Search */}
          <div className="bg-white rounded-2xl shadow-lg p-3 flex items-center gap-3 border border-white/50">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 outline-none text-sm text-gray-900 placeholder:text-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Conversations List */}
      <div className="px-4 py-4">
        {filteredConversations.map((conv) => (
          <button
            key={conv.id}
            onClick={() => setSelectedChat(conv.id)}
            className="w-full flex items-center gap-3 p-3 bg-white rounded-2xl shadow-sm mb-3 hover:shadow-md transition-shadow"
          >
            <div className="relative">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold">
                {conv.avatar}
              </div>
              {conv.online && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              )}
            </div>
            <div className="flex-1 text-left">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-gray-900">{conv.name}</h3>
                <span className="text-xs text-gray-500">{conv.time}</span>
              </div>
              <p className="text-sm text-gray-600 truncate mb-1">{conv.lastMessage}</p>
              <p className="text-xs text-emerald-600 truncate">{conv.listing}</p>
            </div>
            {conv.unread > 0 && (
              <div className="w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {conv.unread}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
