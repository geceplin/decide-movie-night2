import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { Button } from '../components/Button';
import { Film } from 'lucide-react';

const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 9.854C34.786 6.223 29.715 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.841-5.841C34.786 6.223 29.715 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.021 35.816 44 30.291 44 24c0-1.341-.138-2.65-.389-3.917z"></path>
    </svg>
);

export const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
       let friendlyError = "Could not sign in with Google. Please try again.";
       if (err.code === 'auth/unauthorized-domain') {
           friendlyError = "This domain is not authorized for Google Sign-In. The app owner needs to add it to the Firebase console."
       }
       setError(friendlyError);
    } finally {
        setLoading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!isLogin && !displayName.trim()) {
      setError('Please enter a display name.');
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (userCredential.user) {
          await updateProfile(userCredential.user, { displayName: displayName.trim() });
        }
      }
      navigate('/');
    } catch (err: any) {
      let friendlyError = "An unknown error occurred.";
      if (err.code) {
        switch (err.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
            friendlyError = 'Invalid email or password.';
            break;
          case 'auth/email-already-in-use':
            friendlyError = 'This email address is already in use.';
            break;
          case 'auth/weak-password':
            friendlyError = 'Password should be at least 6 characters.';
            break;
          case 'auth/invalid-email':
            friendlyError = 'Please enter a valid email address.';
            break;
          default:
            friendlyError = 'Authentication failed. Please try again.';
        }
      }
      setError(friendlyError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-card rounded-2xl p-8 shadow-lg">
        <div className="text-center mb-8">
            <Film className="h-12 w-12 text-gold mx-auto mb-2" />
            <h1 className="text-3xl font-bold text-gray-primary">DECIDE</h1>
            <p className="text-gray-caption mt-1">Your crew's movie night, settled.</p>
        </div>
        
        <button 
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center bg-gray-primary text-dark font-semibold h-12 px-6 rounded-xl hover:bg-opacity-90 transition-all duration-150 mb-6 disabled:opacity-50"
        >
            <GoogleIcon />
            Sign in with Google
        </button>

        <div className="flex items-center my-4">
            <hr className="flex-grow border-t border-gray-border"/>
            <span className="mx-4 text-sm text-gray-secondary">OR</span>
            <hr className="flex-grow border-t border-gray-border"/>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="mb-4">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Display Name"
                className="w-full bg-dark border-2 border-gray-border rounded-xl h-12 px-4 text-lg text-gray-primary focus:outline-none focus:ring-2 focus:ring-gold"
                required
              />
            </div>
          )}
          <div className="mb-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              autoComplete="email"
              className="w-full bg-dark border-2 border-gray-border rounded-xl h-12 px-4 text-lg text-gray-primary focus:outline-none focus:ring-2 focus:ring-gold"
              required
            />
          </div>
          <div className="mb-6">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              className="w-full bg-dark border-2 border-gray-border rounded-xl h-12 px-4 text-lg text-gray-primary focus:outline-none focus:ring-2 focus:ring-gold"
              required
            />
          </div>
          
          {error && <p className="text-red text-sm text-center mb-4">{error}</p>}
          
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-secondary mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button onClick={() => { setIsLogin(!isLogin); setError(null); }} className="font-semibold text-gold hover:underline">
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
};