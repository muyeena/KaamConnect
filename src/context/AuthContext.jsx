import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, requireFirebase } from '../firebase/config';
import { uploadProfilePhoto } from '../services/workerService';
import { isSyntheticAuthEmail, normalizePhone, phoneToAuthEmail } from '../utils/formatters';

const AuthContext = createContext(null);

function friendlyAuthError(err) {
  switch (err?.code) {
    case 'auth/email-already-in-use':
      return 'An account with this mobile number or email already exists. Please log in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid login credentials. Please check your mobile/email and password.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/invalid-email':
      return 'Please enter a valid mobile number or email address.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userMeta, setUserMeta] = useState(null); // users/{uid}
  const [profile, setProfile] = useState(null); // workers/{uid} or employers/{uid}
  const [loading, setLoading] = useState(isFirebaseConfigured);

  const loadUserRecords = useCallback(async (firebaseUser) => {
    if (!firebaseUser || !db) {
      setUserMeta(null);
      setProfile(null);
      return null;
    }

    const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (!userSnap.exists()) {
      setUserMeta(null);
      setProfile(null);
      return null;
    }

    const meta = { uid: firebaseUser.uid, ...userSnap.data() };
    if (meta.isBlocked) {
      setUserMeta(meta);
      setProfile(null);
      return meta;
    }

    let roleProfile = null;
    if (meta.role === 'worker') {
      const wSnap = await getDoc(doc(db, 'workers', firebaseUser.uid));
      if (wSnap.exists()) roleProfile = { uid: firebaseUser.uid, ...wSnap.data() };
    } else if (meta.role === 'employer') {
      const eSnap = await getDoc(doc(db, 'employers', firebaseUser.uid));
      if (eSnap.exists()) roleProfile = { uid: firebaseUser.uid, ...eSnap.data() };
    } else if (meta.role === 'admin') {
      roleProfile = {
        uid: firebaseUser.uid,
        fullName: meta.displayName || firebaseUser.displayName || 'KaamConnect Admin',
        email: meta.email || firebaseUser.email || '',
      };
    }

    setUserMeta(meta);
    setProfile(roleProfile);
    return meta;
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadUserRecords(firebaseUser);
        } catch (err) {
          console.error('Failed to load user profile:', err);
        }
      } else {
        setUserMeta(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [loadUserRecords]);

  const refreshProfile = useCallback(async () => {
    if (auth?.currentUser) {
      await loadUserRecords(auth.currentUser);
    }
  }, [loadUserRecords]);

  const registerWorker = async (formData, photoFile = null) => {
    requireFirebase();
    try {
      const cleanPhone = normalizePhone(formData.phone);
      const cleanEmail = (formData.email || '').trim().toLowerCase();
      const authEmail = cleanEmail || phoneToAuthEmail(cleanPhone);

      const cred = await createUserWithEmailAndPassword(auth, authEmail, formData.password);
      const uid = cred.user.uid;

      let photoURL = '';
      if (photoFile) {
        try {
          photoURL = await uploadProfilePhoto(uid, photoFile);
        } catch (uploadErr) {
          console.warn('Photo upload skipped:', uploadErr.message);
        }
      }

      await updateProfile(cred.user, {
        displayName: formData.fullName.trim(),
        ...(photoURL ? { photoURL } : {}),
      });

      const userDocData = {
        uid,
        role: 'worker',
        displayName: formData.fullName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        authEmail,
        isBlocked: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const workerDocData = {
        uid,
        fullName: formData.fullName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        photoURL,
        location: formData.location.trim(),
        village: (formData.village || '').trim(),
        skills: formData.skills,
        experienceYears: Number(formData.experienceYears) || 0,
        expectedWage: Number(formData.expectedWage) || 0,
        preferredCategory: formData.preferredCategory,
        bio: (formData.bio || '').trim(),
        availability: 'available',
        isPublic: formData.isPublic !== false,
        sharePhone: Boolean(formData.sharePhone),
        shareEmail: Boolean(formData.shareEmail && cleanEmail),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', uid), userDocData);
      await setDoc(doc(db, 'workers', uid), workerDocData);

      setUser(cred.user);
      setUserMeta(userDocData);
      setProfile(workerDocData);
      return workerDocData;
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const registerEmployer = async (formData) => {
    requireFirebase();
    try {
      const cleanPhone = normalizePhone(formData.phone);
      const cleanEmail = formData.email.trim().toLowerCase();

      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, formData.password);
      const uid = cred.user.uid;

      await updateProfile(cred.user, {
        displayName: formData.companyName.trim(),
      });

      const userDocData = {
        uid,
        role: 'employer',
        displayName: formData.companyName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        authEmail: cleanEmail,
        isBlocked: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const employerDocData = {
        uid,
        companyName: formData.companyName.trim(),
        contactPerson: formData.contactPerson.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        location: formData.location.trim(),
        employerType: formData.employerType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', uid), userDocData);
      await setDoc(doc(db, 'employers', uid), employerDocData);

      setUser(cred.user);
      setUserMeta(userDocData);
      setProfile(employerDocData);
      return employerDocData;
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const loginWithRole = async (identifier, password, expectedRole) => {
    requireFirebase();
    try {
      const trimmed = String(identifier || '').trim();
      const loginEmail = trimmed.includes('@')
        ? trimmed.toLowerCase()
        : phoneToAuthEmail(trimmed);

      const cred = await signInWithEmailAndPassword(auth, loginEmail, password);
      const meta = await loadUserRecords(cred.user);

      if (!meta) {
        await signOut(auth);
        throw new Error('Account profile not found. Please contact support or register again.');
      }

      if (meta.isBlocked) {
        await signOut(auth);
        throw new Error('Your account has been suspended by an administrator. Please contact support.');
      }

      if (expectedRole && meta.role !== expectedRole) {
        await signOut(auth);
        const roleLabel = expectedRole.charAt(0).toUpperCase() + expectedRole.slice(1);
        throw new Error(
          `This account is registered as a ${meta.role}. Please use the ${meta.role} login portal instead of ${roleLabel} login.`
        );
      }

      return meta;
    } catch (err) {
      if (err?.code) throw new Error(friendlyAuthError(err));
      throw err;
    }
  };

  const resetPassword = async (identifier) => {
    requireFirebase();
    const trimmed = String(identifier || '').trim();
    if (!trimmed.includes('@') || isSyntheticAuthEmail(trimmed)) {
      throw new Error('Password reset requires a registered email address.');
    }
    try {
      await sendPasswordResetEmail(auth, trimmed.toLowerCase());
    } catch (err) {
      throw new Error(friendlyAuthError(err));
    }
  };

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    setUserMeta(null);
    setProfile(null);
  };

  const role = userMeta?.role || null;
  const displayName =
    role === 'employer'
      ? profile?.companyName || userMeta?.displayName
      : profile?.fullName || userMeta?.displayName || user?.displayName || '';

  return (
    <AuthContext.Provider
      value={{
        user,
        userMeta,
        profile,
        role,
        displayName,
        loading,
        isAuthenticated: Boolean(user && userMeta && !userMeta.isBlocked),
        isWorker: role === 'worker',
        isEmployer: role === 'employer',
        isAdmin: role === 'admin',
        isFirebaseConfigured,
        registerWorker,
        registerEmployer,
        loginWithRole,
        resetPassword,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
