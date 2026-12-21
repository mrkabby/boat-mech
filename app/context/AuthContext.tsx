"use client";

import type { ReactNode } from 'react';
import { useState, useEffect, useRef, createContext, useContext } from 'react';
import type { User as AuthUserType } from '../types'; // Renamed to avoid conflict with Firebase User
import { auth, db } from '../firebase'; // Import Firebase auth and db
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  GoogleAuthProvider,
  type User as FirebaseUser // Firebase User type
} from 'firebase/auth';
import { doc, getDoc, runTransaction, serverTimestamp, Timestamp } from 'firebase/firestore';

interface AuthContextType {
  user: AuthUserType | null;
  login: (email: string, pass: string) => Promise<'success' | 'unverified' | 'failed'>;
  loginWithGoogle: () => Promise<boolean>;
  signup: (email: string, pass: string, name: string) => Promise<boolean>;
  logout: () => void;
  refreshUserClaims: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type Role = AuthUserType['role'];

async function serverRole(): Promise<Role> {
  try {
    const response = await fetch('/api/admin-session', { cache: 'no-store' });
    if (response.ok) {
      const data = await response.json();
      if (data.role === 'admin' || data.role === 'superadmin') return data.role;
    }
  } catch (error) {
    console.error('Could not check administrator session', error);
  }
  return 'user';
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const signupInProgress = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      setIsLoading(true);
      try {
        if (firebaseUser) {
          if (firebaseUser.providerData.some(provider => provider.providerId === 'password') && !firebaseUser.emailVerified) {
            setUser(null);
            if (!signupInProgress.current) await signOut(auth);
            return;
          }
          const authRole = await serverRole();

          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            const firestoreData = userDocSnap.data();
            setUser(previous => ({
              id: firebaseUser.uid,
              email: firebaseUser.email,
              name: firestoreData.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0],
              role: previous?.id === firebaseUser.uid && previous.role !== 'user' ? previous.role : authRole,
              createdAt: firestoreData.createdAt as Timestamp, // Cast, ensure it exists
              updatedAt: firestoreData.updatedAt as Timestamp | undefined,
            }));
          } else {
            // User exists in Firebase Auth but not in Firestore 'users' collection.
            // Create their profile in Firestore.
            const now = serverTimestamp();
            const newUserProfile = {
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || "New User",
              role: 'user' as const, // Default role
              createdAt: now,
              updatedAt: now,
            };
            await runTransaction(db, async transaction => {
              if (!(await transaction.get(userDocRef)).exists()) transaction.set(userDocRef, newUserProfile);
            });
            setUser(previous => ({
              id: firebaseUser.uid,
              email: firebaseUser.email,
              name: newUserProfile.name,
              role: previous?.id === firebaseUser.uid && previous.role !== 'user' ? previous.role : authRole,
              createdAt: Timestamp.now(), // Approximate client-side timestamp for immediate use
              updatedAt: Timestamp.now(), // Approximate
            }));
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Could not load user profile', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string): Promise<'success' | 'unverified' | 'failed'> => {
    setIsLoading(true);
    try {
      const { user: signedIn } = await signInWithEmailAndPassword(auth, email, pass);
      await signedIn.reload();
      if (!signedIn.emailVerified) {
        await signOut(auth);
        setIsLoading(false);
        return 'unverified';
      }
      const token = await signedIn.getIdTokenResult();
      const response = await fetch('/api/admin-session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token.token}` },
      });
      if (!response.ok) await fetch('/api/admin-session', { method: 'DELETE' });
      else {
        const { role } = await response.json();
        setUser(previous => previous?.id === signedIn.uid ? { ...previous, role } : previous);
      }
      // onAuthStateChanged will handle setting the user state from Firestore
      return 'success'; // onAuthStateChanged handles the user state
    } catch (error) {
      console.error("Login error:", error);
      setIsLoading(false); // Set loading false only on error
      return 'failed';
    }
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const { user: signedIn } = await signInWithPopup(auth, new GoogleAuthProvider());
      const token = await signedIn.getIdTokenResult();
      const response = await fetch('/api/admin-session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token.token}` },
      });
      if (!response.ok) await fetch('/api/admin-session', { method: 'DELETE' });
      else {
        const { role } = await response.json();
        setUser(previous => previous?.id === signedIn.uid ? { ...previous, role } : previous);
      }
      return true;
    } catch (error) {
      console.error('Google login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const signup = async (email: string, pass: string, name: string): Promise<boolean> => {
    setIsLoading(true);
    signupInProgress.current = true;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;

      const now = serverTimestamp();
      const userProfileData = {
        name,
        email: firebaseUser.email, // Store email in Firestore for consistency/convenience
        role: 'user', // Default role
        createdAt: now,
        updatedAt: now,
      };
      const userDoc = doc(db, 'users', firebaseUser.uid);
      await runTransaction(db, async transaction => {
        if ((await transaction.get(userDoc)).exists()) transaction.update(userDoc, { name, updatedAt: now });
        else transaction.set(userDoc, userProfileData);
      });
      await sendEmailVerification(firebaseUser);
      await signOut(auth);
      setIsLoading(false);
      return true;
    } catch (error) {
      console.error("Signup error:", error);
      setIsLoading(false); // Set loading false only on error
      return false;
    } finally {
      signupInProgress.current = false;
      if (auth.currentUser && !auth.currentUser.emailVerified) await signOut(auth);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin-session', { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not clear the server session');
      await signOut(auth);
      // onAuthStateChanged will handle setting user to null
      window.location.assign('/');
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUserClaims = async () => {
    if (auth.currentUser) {
      setIsLoading(true);
      try {
        // Force refresh the token to get updated claims
        await auth.currentUser.getIdToken(true);
        // Trigger a re-evaluation by calling the auth state change handler manually
        const authRole = await serverRole();

        if (user) {
          setUser({
            ...user,
            role: authRole
          });
        }
      } catch (error) {
        console.error("Error refreshing user claims:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, signup, logout, refreshUserClaims, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
