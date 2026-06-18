import { AuthProvider } from './contexts/AuthContext';
import { AdminProvider } from './contexts/AdminContext';
import { LikedPostsProvider } from './contexts/LikedPostsContext';
import { ReviewsProvider } from './contexts/ReviewsContext';
import { Toaster } from './components/ui/sonner';
import MobileApp from './components/mobile/MobileApp';
import '../styles/mobile-animations.css';

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <LikedPostsProvider>
          <ReviewsProvider>
            <MobileApp />
            <Toaster />
          </ReviewsProvider>
        </LikedPostsProvider>
      </AdminProvider>
    </AuthProvider>
  );
}