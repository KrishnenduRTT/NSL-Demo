import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebaseConfig';
import Login from './components/Login';
import Dashboard from './Dashboard';
import { Loader2, AlertCircle, ExternalLink } from 'lucide-react';

function ConfigGuide() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-zinc-200 p-8">
        <div className="flex items-center justify-center w-12 h-12 bg-amber-50 rounded-full mb-6">
          <AlertCircle className="w-6 h-6 text-amber-600" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">Firebase Setup Required</h1>
        <p className="text-zinc-600 mb-6">
          To use this application, you need to provide your Firebase configuration in the AI Studio Secrets panel.
        </p>
        
        <div className="space-y-4 mb-8">
          <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-100">
            <h2 className="text-sm font-semibold text-zinc-900 mb-2">Required Secrets:</h2>
            <ul className="text-xs font-mono text-zinc-500 space-y-1">
              <li>VITE_FIREBASE_API_KEY</li>
              <li>VITE_FIREBASE_AUTH_DOMAIN</li>
              <li>VITE_FIREBASE_PROJECT_ID</li>
              <li>VITE_FIREBASE_STORAGE_BUCKET</li>
              <li>VITE_FIREBASE_MESSAGING_SENDER_ID</li>
              <li>VITE_FIREBASE_APP_ID</li>
            </ul>
          </div>
          
          <a 
            href="https://console.firebase.google.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2 px-4 bg-zinc-900 text-white rounded-lg font-medium hover:bg-zinc-800 transition-colors"
          >
            Go to Firebase Console <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        
        <p className="text-xs text-zinc-400 text-center">
          After adding the secrets, the application will automatically reload.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (!isFirebaseConfigured) {
    return <ConfigGuide />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return user ? <Dashboard /> : <Login />;
}
