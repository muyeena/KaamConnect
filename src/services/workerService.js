import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, requireFirebase, storage } from '../firebase/config';
import { DEMO_WORKERS } from '../constants/demoData';

function sanitizePublicWorker(id, data) {
  // Respect worker's privacy choices strictly when rendering in public directory
  return {
    id,
    uid: data.uid || id,
    fullName: data.fullName || 'Skilled Worker',
    photoURL: data.photoURL || '',
    location: data.location || '',
    village: data.village || '',
    skills: Array.isArray(data.skills) ? data.skills : [],
    preferredCategory: data.preferredCategory || 'Other',
    experienceYears: Number(data.experienceYears) || 0,
    expectedWage: Number(data.expectedWage) || 0,
    availability: data.availability || 'available',
    bio: data.bio || '',
    isPublic: data.isPublic !== false,
    sharePhone: Boolean(data.sharePhone),
    shareEmail: Boolean(data.shareEmail),
    phone: data.sharePhone ? data.phone || '' : '',
    email: data.shareEmail ? data.email || '' : '',
    isDemo: false,
  };
}

export async function fetchPublicWorkers({ fallbackToDemo = true } = {}) {
  if (!isFirebaseConfigured || !db) {
    return {
      workers: fallbackToDemo ? DEMO_WORKERS : [],
      source: 'demo',
    };
  }

  const q = query(collection(db, 'workers'), where('isPublic', '==', true));
  const snap = await getDocs(q);
  const liveWorkers = snap.docs.map((d) => sanitizePublicWorker(d.id, d.data()));

  if (liveWorkers.length === 0 && fallbackToDemo) {
    return { workers: DEMO_WORKERS, source: 'demo-empty' };
  }
  return { workers: liveWorkers, source: 'firebase' };
}

export async function fetchWorkerPrivateProfile(workerId) {
  requireFirebase();
  const snap = await getDoc(doc(db, 'workers', workerId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function updateWorkerProfile(workerId, updates) {
  requireFirebase();
  const payload = {
    fullName: updates.fullName?.trim() || '',
    phone: updates.phone?.trim() || '',
    email: updates.email?.trim() || '',
    photoURL: updates.photoURL || '',
    location: updates.location?.trim() || '',
    village: updates.village?.trim() || '',
    skills: Array.isArray(updates.skills) ? updates.skills : [],
    experienceYears: Number(updates.experienceYears) || 0,
    expectedWage: Number(updates.expectedWage) || 0,
    preferredCategory: updates.preferredCategory || 'Other',
    bio: updates.bio?.trim() || '',
    availability: updates.availability || 'available',
    isPublic: updates.isPublic !== false,
    sharePhone: Boolean(updates.sharePhone),
    shareEmail: Boolean(updates.shareEmail),
    updatedAt: serverTimestamp(),
  };

  await updateDoc(doc(db, 'workers', workerId), payload);
  return payload;
}

export async function uploadProfilePhoto(userId, file) {
  requireFirebase();
  if (!file) return '';
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Please choose an image smaller than 3 MB.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP) are supported.');
  }
  const safeExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const storageRef = ref(storage, `profilePhotos/${userId}/avatar_${Date.now()}.${safeExt}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
