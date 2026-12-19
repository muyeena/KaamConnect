import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, requireFirebase } from '../firebase/config';

export async function fetchSavedJobs(workerId) {
  requireFirebase();
  const q = query(collection(db, 'savedJobs'), where('workerId', '==', workerId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveJob(workerId, job) {
  requireFirebase();
  if (job?.isDemo) {
    throw new Error('Sample demo listings cannot be saved to Firestore. Connect Firebase and browse live listings.');
  }
  const savedId = `${workerId}_${job.id}`;
  const payload = {
    workerId,
    jobId: job.id,
    jobTitle: job.title,
    employerName: job.employerName || '',
    location: job.location || '',
    category: job.category || '',
    wageMin: Number(job.wageMin) || 0,
    wageMax: Number(job.wageMax) || 0,
    duration: job.duration || '',
    savedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'savedJobs', savedId), payload);
  return { id: savedId, ...payload };
}

export async function unsaveJob(workerId, jobId) {
  requireFirebase();
  const savedId = `${workerId}_${jobId}`;
  await deleteDoc(doc(db, 'savedJobs', savedId));
}
