import { useState } from 'react';
import {
  User, Settings, Heart, Megaphone, Home, Star, CreditCard,
  LogOut, Edit, ChevronRight, BookOpen, HelpCircle, Mail,
  Phone, MapPin, Calendar, Shield, ExternalLink, GraduationCap,
  Trash2, Check
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { Button } from '../../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/alert-dialog';
import HostedByMeScreen from './HostedByMeScreen';
import PaymentsScreen from './PaymentsScreen';
import LikedPostsScreen from './LikedPostsScreen';
import LoginScreen from './LoginScreen';

export default function ProfileScreen() {
  const { user, isLoggedIn, logout } = useAuth();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHostedByMe, setShowHostedByMe] = useState(false);
  const [showPayments, setShowPayments] = useState(false);
  const [showLikedPosts, setShowLikedPosts] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [deleteStep, setDeleteStep] = useState(0);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Show sub-screens
  if (showLogin) return <LoginScreen onClose={() => setShowLogin(false)} />;
  if (showHostedByMe) return <HostedByMeScreen onBack={() => setShowHostedByMe(false)} />;
  if (showPayments) return <PaymentsScreen onBack={() => setShowPayments(false)} />;
  if (showLikedPosts) return <LikedPostsScreen onBack={() => setShowLikedPosts(false)} />;

  if (!isLoggedIn || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        <div className="text-center bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
            <User className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Welcome!</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">Join SLbooking to list your services, connect with customers, and grow your business</p>
          <Button
            onClick={() => setShowLogin(true)}
            className="w-full py-6 rounded-2xl text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all"
            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
          >
            Get Started
          </Button>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      icon: Home,
      label: 'Hosted by Me',
      description: 'Manage your listings',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      onClick: () => setShowHostedByMe(true),
    },
    {
      icon: Megaphone,
      label: 'Manage Ads',
      description: 'View ad status & analytics',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      onClick: () => {},
    },
    {
      icon: Heart,
      label: 'Liked Posts',
      description: 'Your saved favorites',
      color: 'text-red-600',
      bg: 'bg-red-50',
      onClick: () => setShowLikedPosts(true),
    },
    {
      icon: CreditCard,
      label: 'Payments',
      description: 'Transaction history',
      color: 'text-green-600',
      bg: 'bg-green-50',
      onClick: () => setShowPayments(true),
    },
    {
      icon: GraduationCap,
      label: 'Tutoring Subscription',
      description: 'Manage your subscription',
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      onClick: () => {},
    },
    {
      icon: BookOpen,
      label: 'Blogs',
      description: 'Read our latest articles',
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      onClick: () => {},
    },
    {
      icon: HelpCircle,
      label: 'FAQs & Support',
      description: 'Get help and answers',
      color: 'text-teal-600',
      bg: 'bg-teal-50',
      onClick: () => {},
    },
  ];

  if (showSettings) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 pt-12 pb-6">
          <button onClick={() => setShowSettings(false)} className="text-white mb-4">
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
        </div>

        <div className="px-4 py-6 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Account Settings</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl">
                <span className="text-gray-700">Notifications</span>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl">
                <span className="text-gray-700">Privacy</span>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </button>
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl">
                <span className="text-gray-700">Language</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 text-sm">English</span>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Danger Zone</h3>
            <button
              onClick={() => setShowDeleteDialog(true)}
              className="w-full flex items-center justify-between p-3 hover:bg-red-50 rounded-xl text-red-600"
            >
              <div className="flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                <span>Delete Account</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Delete Account Dialog */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent className="max-w-sm mx-4">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Account - Step {deleteStep + 1}/3</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteStep === 0 && "Are you sure you want to delete your account? This action cannot be undone."}
                {deleteStep === 1 && "All your listings, messages, and data will be permanently deleted."}
                {deleteStep === 2 && "This is your final warning. Type 'DELETE' to confirm."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {deleteStep === 2 && (
              <input
                type="text"
                placeholder="Type DELETE"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-red-500"
              />
            )}
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeleteStep(0)}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deleteStep < 2) {
                    setDeleteStep(deleteStep + 1);
                  } else {
                    setShowDeleteDialog(false);
                    setDeleteStep(0);
                  }
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                {deleteStep < 2 ? 'Continue' : 'Delete Account'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  if (showEditProfile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-4 pt-12 pb-6">
          <button onClick={() => setShowEditProfile(false)} className="text-white mb-4">
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-white">Edit Profile</h1>
        </div>

        <div className="px-4 py-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm mb-4">
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold">
                  {user.name.charAt(0)}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center border-2 border-emerald-600">
                  <Edit className="h-4 w-4 text-emerald-600" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Full Name</label>
                <input
                  type="text"
                  defaultValue={user.name}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Email</label>
                <input
                  type="email"
                  defaultValue={user.email}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Phone</label>
                <input
                  type="tel"
                  defaultValue="+94 77 123 4567"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Location</label>
                <input
                  type="text"
                  defaultValue="Colombo, Sri Lanka"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Bio</label>
                <textarea
                  rows={4}
                  defaultValue="Passionate about real estate and helping people find their perfect home."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          <Button className="w-full bg-emerald-600 hover:bg-emerald-700 py-6">
            Save Changes
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Profile Info */}
      <div className="px-4 pt-12 pb-8 rounded-b-3xl shadow-lg relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)' }}>
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full opacity-20" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}></div>

        <div className="relative z-10">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-full shadow-lg flex items-center justify-center text-white text-2xl font-bold" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                {user.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{user.name}</h1>
                <p className="text-emerald-600 text-sm font-medium">{user.email}</p>
              </div>
            </div>
            <button onClick={() => setShowSettings(true)} className="p-2 bg-white shadow-md rounded-xl">
              <Settings className="h-5 w-5 text-gray-700" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 bg-white rounded-2xl p-4 shadow-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">12</div>
              <div className="text-xs text-gray-600">Listings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">89</div>
              <div className="text-xs text-gray-600">Reviews</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">156</div>
              <div className="text-xs text-gray-600">Bookings</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <div className="text-xl font-bold text-gray-900">4.9</div>
              </div>
              <div className="text-xs text-gray-600">Rating</div>
            </div>
          </div>

          <Button
            onClick={() => setShowEditProfile(true)}
            className="w-full mt-4 bg-white text-emerald-600 hover:bg-white/80 shadow-md font-bold"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-4 py-6 space-y-3">
        {menuItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={item.onClick}
              className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center`}>
                <Icon className={`h-6 w-6 ${item.color}`} />
              </div>
              <div className="flex-1 text-left">
                <h3 className="font-bold text-gray-900">{item.label}</h3>
                <p className="text-sm text-gray-500">{item.description}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </button>
          );
        })}

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-4 p-4 bg-red-50 rounded-2xl shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
            <LogOut className="h-6 w-6 text-red-600" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-bold text-red-600">Log Out</h3>
            <p className="text-sm text-red-500">Sign out of your account</p>
          </div>
          <ChevronRight className="h-5 w-5 text-red-400" />
        </button>
      </div>
    </div>
  );
}
