import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, requireFirebase } from '../firebase/config';
import { DEMO_JOBS } from '../constants/demoData';
import { isJobExpired, toTimestampMs } from '../utils/formatters';

function normalizeJobDoc(docSnap) {
  const data = docSnap.data();
  const createdMs = toTimestampMs(data.createdAt) || Date.now();
  const effectiveStatus =
    data.status === 'active' && isJobExpired(data) ? 'expired' : data.status || 'active';

  return {
    id: docSnap.id,
    ...data,
    status: effectiveStatus,
    createdAtMs: createdMs,
    postedDate: data.postedDate || new Date(createdMs).toISOString().slice(0, 10),
    isDemo: false,
  };
}

export async function fetchActiveJobs({ maxCount = 100, fallbackToDemo = true } = {}) {
  if (!isFirebaseConfigured || !db) {
    return {
      jobs: fallbackToDemo ? DEMO_JOBS : [],
      source: 'demo',
    };
  }

  try {
    const q = query(
      collection(db, 'jobs'),
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    const liveJobs = snap.docs
      .map(normalizeJobDoc)
      .filter((job) => job.status === 'active');

    if (liveJobs.length === 0 && fallbackToDemo) {
      return { jobs: DEMO_JOBS, source: 'demo-empty' };
    }
    return { jobs: liveJobs, source: 'firebase' };
  } catch (err) {
    // Handle missing composite index gracefully by querying without orderBy and sorting client-side
    const fallbackQ = query(collection(db, 'jobs'), where('status', '==', 'active'), limit(maxCount));
    const snap = await getDocs(fallbackQ);
    const liveJobs = snap.docs
      .map(normalizeJobDoc)
      .filter((job) => job.status === 'active')
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    if (liveJobs.length === 0 && fallbackToDemo) {
      return { jobs: DEMO_JOBS, source: 'demo-empty' };
    }
    return { jobs: liveJobs, source: 'firebase' };
  }
}

export async function fetchJobById(jobId) {
  if (!jobId) return null;

  if (String(jobId).startsWith('demo-')) {
    return DEMO_JOBS.find((j) => j.id === jobId) || null;
  }

  if (!isFirebaseConfigured || !db) {
    return DEMO_JOBS.find((j) => j.id === jobId) || null;
  }

  const snap = await getDoc(doc(db, 'jobs', jobId));
  if (!snap.exists()) return null;
  return normalizeJobDoc(snap);
}

export async function fetchEmployerJobs(employerId) {
  requireFirebase();
  try {
    const q = query(
      collection(db, 'jobs'),
      where('employerId', '==', employerId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeJobDoc);
  } catch {
    const fallbackQ = query(collection(db, 'jobs'), where('employerId', '==', employerId));
    const snap = await getDocs(fallbackQ);
    return snap.docs.map(normalizeJobDoc).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }
}

export async function createJobPosting(employerProfile, formData) {
  requireFirebase();

  const payload = {
    title: formData.title.trim(),
    description: formData.description.trim(),
    requiredSkills: formData.requiredSkills,
    category: formData.category,
    location: formData.location.trim(),
    area: (formData.area || '').trim(),
    wageMin: Number(formData.wageMin) || 0,
    wageMax: Number(formData.wageMax) || Number(formData.wageMin) || 0,
    workersNeeded: Math.max(1, Number(formData.workersNeeded) || 1),
    duration: formData.duration,
    workingHours: formData.workingHours.trim(),
    requiredExperience: Math.max(0, Number(formData.requiredExperience) || 0),
    contactName: (formData.contactName || employerProfile.contactPerson || employerProfile.companyName || '').trim(),
    contactPhone: (formData.contactPhone || employerProfile.phone || '').trim(),
    contactEmail: (formData.contactEmail || employerProfile.email || '').trim(),
    expiresAt: formData.expiresAt || '',
    postedDate: new Date().toISOString().slice(0, 10),
    employerId: employerProfile.uid,
    employerName: employerProfile.companyName || employerProfile.contactPerson || 'Local Employer',
    employerType: employerProfile.employerType || 'Other',
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'jobs'), payload);
  return {
    id: docRef.id,
    ...payload,
    createdAtMs: Date.now(),
    isDemo: false,
  };
}

export async function updateJobPosting(jobId, updates) {
  requireFirebase();
  const payload = {
    ...updates,
    updatedAt: serverTimestamp(),
  };
  await updateDoc(doc(db, 'jobs', jobId), payload);
}

export async function setJobStatus(jobId, status) {
  requireFirebase();
  await updateDoc(doc(db, 'jobs', jobId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteJobPosting(jobId) {
  requireFirebase();
  await deleteDoc(doc(db, 'jobs', jobId));
}
