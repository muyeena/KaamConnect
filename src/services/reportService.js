import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, requireFirebase } from '../firebase/config';

export async function submitJobReport({ reporterId, reporterName, job, reason, details }) {
  requireFirebase();
  if (!reporterId) {
    throw new Error('Please log in to report a job listing.');
  }
  const docRef = await addDoc(collection(db, 'reports'), {
    reporterId,
    reporterName: reporterName || 'User',
    jobId: job.id,
    jobTitle: job.title || '',
    employerId: job.employerId || '',
    employerName: job.employerName || '',
    reason,
    details: String(details || '').trim(),
    status: 'open',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function submitContactMessage({ name, phone, email, subject, message }) {
  requireFirebase();
  const docRef = await addDoc(collection(db, 'contactMessages'), {
    name: name.trim(),
    phone: (phone || '').trim(),
    email: (email || '').trim(),
    subject: (subject || 'General Inquiry').trim(),
    message: message.trim(),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}
