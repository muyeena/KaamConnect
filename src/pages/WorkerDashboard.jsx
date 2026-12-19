import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Briefcase,
  Camera,
  CheckCheck,
  CheckCircle2,
  Clock,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import MatchBadge from '../components/common/MatchBadge';
import StatusBadge from '../components/common/StatusBadge';
import JobCard from '../components/jobs/JobCard';
import JobDetailModal from '../components/jobs/JobDetailModal';
import ContactModal from '../components/common/ContactModal';
import ReportModal from '../components/common/ReportModal';
import { AVAILABILITY_OPTIONS, CATEGORY_NAMES, COMMON_LOCATIONS } from '../constants/categories';
import { fetchActiveJobs } from '../services/jobService';
import { applyToJob, fetchWorkerApplications } from '../services/applicationService';
import { fetchSavedJobs, saveJob, unsaveJob } from '../services/savedJobService';
import {
  fetchUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import { updateWorkerProfile, uploadProfilePhoto } from '../services/workerService';
import { getRecommendedJobsWithAI } from '../services/aiRecommendService';
import { calculateProfileCompletion, rankJobsForWorker } from '../utils/matchingEngine';
import { formatDate, formatRelativeDate, formatWageRange } from '../utils/formatters';
import { parseSkillsInput } from '../utils/validation';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function WorkerDashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [jobsSource, setJobsSource] = useState('firebase');
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [aiResult, setAiResult] = useState(null);

  // Modals
  const [selectedJobInfo, setSelectedJobInfo] = useState(null);
  const [contactTarget, setContactTarget] = useState(null);
  const [reportJob, setReportJob] = useState(null);

  // Edit profile state
  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    location: '',
    village: '',
    skillsText: '',
    experienceYears: 0,
    expectedWage: 0,
    preferredCategory: CATEGORY_NAMES[0],
    bio: '',
    availability: 'available',
    isPublic: true,
    sharePhone: true,
    shareEmail: false,
    photoURL: '',
  });
  const [photoUploading, setPhotoUploading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const changeTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const loadData = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const [jobsRes, appsList, savedList, notifList] = await Promise.all([
        fetchActiveJobs({ maxCount: 60, fallbackToDemo: true }),
        fetchWorkerApplications(user.uid),
        fetchSavedJobs(user.uid),
        fetchUserNotifications(user.uid, 30),
      ]);
      setJobs(jobsRes.jobs);
      setJobsSource(jobsRes.source);
      setApplications(appsList);
      setSavedJobs(savedList);
      setNotifications(notifList);
    } catch (err) {
      toast.error(err.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!profile || jobs.length === 0) return;
    let active = true;
    getRecommendedJobsWithAI(profile, jobs, 6)
      .then((ai) => {
        if (active) setAiResult(ai);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profile, jobs]);

  useEffect(() => {
    if (!profile) return;
    setEditForm({
      fullName: profile.fullName || '',
      phone: profile.phone || '',
      email: profile.email || '',
      location: profile.location || '',
      village: profile.village || '',
      skillsText: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
      experienceYears: profile.experienceYears ?? 0,
      expectedWage: profile.expectedWage ?? 0,
      preferredCategory: profile.preferredCategory || CATEGORY_NAMES[0],
      bio: profile.bio || '',
      availability: profile.availability || 'available',
      isPublic: profile.isPublic !== false,
      sharePhone: Boolean(profile.sharePhone),
      shareEmail: Boolean(profile.shareEmail),
      photoURL: profile.photoURL || '',
    });
  }, [profile]);

  const appliedJobIds = useMemo(() => new Set(applications.map((a) => a.jobId)), [applications]);
  const savedJobIds = useMemo(() => new Set(savedJobs.map((s) => s.jobId)), [savedJobs]);
  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);
  const rankedJobs = useMemo(
    () => (profile ? rankJobsForWorker(profile, jobs) : []),
    [profile, jobs]
  );
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const handleApply = async (job, note = '') => {
    const matchObj = rankedJobs.find((r) => r.job.id === job.id)?.match || null;
    try {
      const app = await applyToJob({
        workerProfile: profile,
        job,
        matchPercentage: matchObj?.percentage ?? null,
        note,
      });
      setApplications((prev) => [app, ...prev]);
      toast.success(`Applied to "${job.title}"!`);
      setSelectedJobInfo(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleSave = async (job) => {
    const exists = savedJobIds.has(job.id);
    try {
      if (exists) {
        await unsaveJob(user.uid, job.id);
        setSavedJobs((prev) => prev.filter((s) => s.jobId !== job.id));
        toast.info('Removed from saved jobs.');
      } else {
        const entry = await saveJob(user.uid, job);
        setSavedJobs((prev) => [entry, ...prev]);
        toast.success('Job saved for later.');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveSaved = async (jobId) => {
    try {
      await unsaveJob(user.uid, jobId);
      setSavedJobs((prev) => prev.filter((s) => s.jobId !== jobId));
      toast.info('Removed from saved jobs.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    try {
      const url = await uploadProfilePhoto(user.uid, file);
      setEditForm((prev) => ({ ...prev, photoURL: url }));
      toast.success('Photo uploaded! Click "Save Profile" to apply.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const skills = parseSkillsInput(editForm.skillsText);
    if (!editForm.fullName.trim() || skills.length === 0) {
      toast.error('Full name and at least one skill are required.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateWorkerProfile(user.uid, {
        ...editForm,
        skills,
      });
      await refreshProfile();
      toast.success('Your worker profile has been updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleReadNotif = async (notif) => {
    if (notif.read) return;
    await markNotificationRead(notif.id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
  };

  const handleReadAllNotifs = async () => {
    await markAllNotificationsRead(notifications);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const tabs = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'recommended', label: 'Smart Matches', icon: Sparkles },
    { id: 'applications', label: 'Applied Jobs', icon: FileText, badge: applications.length },
    { id: 'saved', label: 'Saved Jobs', icon: Bookmark, badge: savedJobs.length },
    { id: 'profile', label: 'Edit Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${profile?.fullName?.split(' ')[0] || 'Worker'}`}
      subtitle="Track your skill matches, applications, and availability"
      roleLabel="Worker Portal"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={changeTab}
    >
      {loading ? (
        <LoadingSpinner label="Loading your worker dashboard..." />
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              {/* Profile Completion & KPI Row */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="kc-card p-5 sm:col-span-2 bg-gradient-to-br from-navy-900 to-navy-800 text-white border-none">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                        Profile Completion
                      </p>
                      <p className="mt-1 font-display text-3xl font-extrabold">
                        {completion.percentage}%
                      </p>
                    </div>
                    <StatusBadge status={profile?.availability || 'available'} />
                  </div>
                  <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-teal-400 transition-all duration-500"
                      style={{ width: `${completion.percentage}%` }}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                    <span>
                      {completion.missing.length === 0
                        ? 'Your profile is complete and ready for top matches!'
                        : `Missing: ${completion.missing.slice(0, 3).join(', ')}`}
                    </span>
                    <button
                      onClick={() => changeTab('profile')}
                      className="font-bold text-teal-300 hover:underline"
                    >
                      Update Profile →
                    </button>
                  </div>
                </div>

                <div className="kc-card p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <FileText className="h-4 w-4 text-teal-600" />
                    Applied Jobs
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                    {applications.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {applications.filter((a) => a.status === 'accepted').length} accepted ·{' '}
                    {applications.filter((a) => a.status === 'pending').length} pending
                  </p>
                </div>

                <div className="kc-card p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Bookmark className="h-4 w-4 text-navy-700" />
                    Saved Jobs
                  </p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                    {savedJobs.length}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {rankedJobs.filter((r) => r.match.percentage >= 70).length} strong matches
                  </p>
                </div>
              </div>

              {/* AI-Assisted Recommendations Summary */}
              {aiResult && (
                <div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50/80 to-white p-6 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg font-bold text-navy-900">
                          Recommended Jobs For You
                        </h2>
                        <p className="text-xs text-teal-800">{aiResult.sourceLabel}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => changeTab('recommended')}>
                      View All Matches
                    </Button>
                  </div>

                  <p className="mt-3 text-sm text-slate-700">{aiResult.summary}</p>

                  {aiResult.suggestedSkills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-900">
                        <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                        Skills that can boost your earnings:
                      </span>
                      {aiResult.suggestedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                        >
                          + {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Top Recommended Cards */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-navy-900">Top Smart Matches</h2>
                  {jobsSource !== 'firebase' && (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      Sample Demo Listings
                    </span>
                  )}
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {rankedJobs.slice(0, 3).map(({ job, match }) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      matchPercentage={match.percentage}
                      isApplied={appliedJobIds.has(job.id)}
                      isSaved={savedJobIds.has(job.id)}
                      onViewDetails={(j) => setSelectedJobInfo({ job: j, match })}
                      onApply={(j) => setSelectedJobInfo({ job: j, match })}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>
              </div>

              {/* Recently Posted Jobs */}
              <div>
                <h2 className="mb-4 font-display text-xl font-bold text-navy-900">
                  Recently Posted Jobs
                </h2>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {[...jobs]
                    .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
                    .slice(0, 3)
                    .map((job) => {
                      const match = rankedJobs.find((r) => r.job.id === job.id)?.match || null;
                      return (
                        <JobCard
                          key={job.id}
                          job={job}
                          matchPercentage={match?.percentage ?? null}
                          isApplied={appliedJobIds.has(job.id)}
                          isSaved={savedJobIds.has(job.id)}
                          onViewDetails={(j) => setSelectedJobInfo({ job: j, match })}
                          onApply={(j) => setSelectedJobInfo({ job: j, match })}
                          onToggleSave={handleToggleSave}
                        />
                      );
                    })}
                </div>
              </div>
            </>
          )}

          {/* SMART MATCHES & AI TAB */}
          {activeTab === 'recommended' && (
            <div className="space-y-6">
              <div className="kc-card p-6 border-l-4 border-l-teal-500">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Transparent Smart Skill Matching
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Scores are deterministically weighted using: Skills (35%) · Location (25%) ·
                  Expected Wage (15%) · Experience (15%) · Preferred Category (10%).
                </p>
                {aiResult?.suggestedSkills?.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-navy-900">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      Suggested skills to add:
                    </span>
                    {aiResult.suggestedSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {rankedJobs.map(({ job, match }) => {
                  const aiReason = aiResult?.recommendations?.find(
                    (r) => r.job.id === job.id
                  )?.aiReason;
                  return (
                    <div key={job.id} className="kc-card p-5 sm:p-6">
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <MatchBadge percentage={match.percentage} size="md" />
                            <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                              {job.category}
                            </span>
                            {job.isDemo && (
                              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                                Sample Demo
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-lg font-bold text-navy-900">
                            {job.title}
                          </h3>
                          <p className="text-sm text-slate-600">
                            {job.employerName} · {job.location} ·{' '}
                            <span className="font-bold text-navy-900">
                              {formatWageRange(job.wageMin, job.wageMax)}
                            </span>
                          </p>
                          <p className="rounded-xl bg-teal-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-teal-950 border border-teal-100">
                            <Sparkles className="mr-1 inline h-3.5 w-3.5 text-teal-600" />
                            {aiReason || match.explanation}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedJobInfo({ job, match })}
                          >
                            View Breakdown
                          </Button>
                          {appliedJobIds.has(job.id) ? (
                            <Button variant="ghost" size="sm" disabled className="border border-emerald-200 bg-emerald-50 text-emerald-700 opacity-100">
                              <CheckCircle2 className="h-4 w-4" />
                              Applied
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedJobInfo({ job, match })}
                            >
                              Apply Now
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* APPLIED JOBS TAB */}
          {activeTab === 'applications' && (
            <div>
              {applications.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No job applications yet"
                  description="Explore your Smart Matches and apply to nearby jobs that fit your skills."
                  action={
                    <Button variant="secondary" onClick={() => changeTab('recommended')}>
                      View Recommended Jobs
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="kc-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={app.status} />
                          {app.matchPercentage !== null && app.matchPercentage !== undefined && (
                            <MatchBadge percentage={app.matchPercentage} />
                          )}
                        </div>
                        <h3 className="font-display text-base font-bold text-navy-900">
                          {app.jobTitle}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {app.employerName} · {app.jobLocation} ·{' '}
                          {formatWageRange(app.jobWageMin, app.jobWageMax)}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock className="h-3.5 w-3.5" />
                          Applied on {formatDate(app.appliedAtMs)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SAVED JOBS TAB */}
          {activeTab === 'saved' && (
            <div>
              {savedJobs.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="No saved jobs"
                  description="Bookmark interesting jobs to review and apply later."
                  action={
                    <Button variant="outline" onClick={() => changeTab('recommended')}>
                      Browse Matches
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {savedJobs.map((saved) => (
                    <div key={saved.id} className="kc-card flex flex-col justify-between gap-4 p-5">
                      <div>
                        <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-[11px] font-semibold text-navy-800">
                          {saved.category}
                        </span>
                        <h3 className="mt-2 font-display text-lg font-bold text-navy-900">
                          {saved.jobTitle}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600">
                          {saved.employerName} · {saved.location} ·{' '}
                          {formatWageRange(saved.wageMin, saved.wageMax)}
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="danger-outline"
                          size="sm"
                          onClick={() => handleRemoveSaved(saved.jobId)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EDIT PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="kc-card max-w-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    Edit Worker Profile
                  </h2>
                  <p className="text-xs text-slate-500">
                    Updating skills, town, or wage immediately recalculates your Smart Match scores.
                  </p>
                </div>
                <span className="text-sm font-bold text-teal-700">{completion.percentage}% Complete</span>
              </div>

              <div className="flex items-center gap-4">
                {editForm.photoURL ? (
                  <img
                    src={editForm.photoURL}
                    alt="Profile"
                    className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Camera className="h-6 w-6" />
                  </div>
                )}
                <label className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50">
                  {photoUploading ? 'Uploading...' : 'Change Profile Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={photoUploading}
                    onChange={handlePhotoUpload}
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="kc-label">Full Name *</label>
                  <input
                    type="text"
                    className="kc-input"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="kc-label">Mobile Number *</label>
                  <input
                    type="tel"
                    className="kc-input"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="kc-label">Email (optional)</label>
                  <input
                    type="email"
                    className="kc-input"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="kc-label">Availability Status</label>
                  <select
                    className="kc-input"
                    value={editForm.availability}
                    onChange={(e) => setEditForm({ ...editForm, availability: e.target.value })}
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="kc-label">Town / City *</label>
                  <input
                    type="text"
                    list="kc-wedit-locs"
                    className="kc-input"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    required
                  />
                  <datalist id="kc-wedit-locs">
                    {COMMON_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="kc-label">Village / Area</label>
                  <input
                    type="text"
                    className="kc-input"
                    value={editForm.village}
                    onChange={(e) => setEditForm({ ...editForm, village: e.target.value })}
                  />
                </div>
                <div>
                  <label className="kc-label">Preferred Category</label>
                  <select
                    className="kc-input"
                    value={editForm.preferredCategory}
                    onChange={(e) => setEditForm({ ...editForm, preferredCategory: e.target.value })}
                  >
                    {CATEGORY_NAMES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="kc-label">Skills (comma separated) *</label>
                  <input
                    type="text"
                    className="kc-input"
                    value={editForm.skillsText}
                    onChange={(e) => setEditForm({ ...editForm, skillsText: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="kc-label">Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    className="kc-input"
                    value={editForm.experienceYears}
                    onChange={(e) => setEditForm({ ...editForm, experienceYears: e.target.value })}
                  />
                </div>
                <div>
                  <label className="kc-label">Expected Daily Wage (₹)</label>
                  <input
                    type="number"
                    min="100"
                    className="kc-input"
                    value={editForm.expectedWage}
                    onChange={(e) => setEditForm({ ...editForm, expectedWage: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="kc-label">Short Description</label>
                  <textarea
                    className="kc-input min-h-[100px]"
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-navy-800">
                  Privacy Settings
                </p>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.isPublic}
                    onChange={(e) => setEditForm({ ...editForm, isPublic: e.target.checked })}
                  />
                  List my profile publicly in Find Workers
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.sharePhone}
                    onChange={(e) => setEditForm({ ...editForm, sharePhone: e.target.checked })}
                  />
                  Show my mobile number to employers
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.shareEmail}
                    onChange={(e) => setEditForm({ ...editForm, shareEmail: e.target.checked })}
                  />
                  Show my email address to employers
                </label>
              </div>

              <Button type="submit" variant="secondary" size="lg" loading={savingProfile}>
                Save Profile Changes
              </Button>
            </form>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="kc-card max-w-3xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <h2 className="font-display text-lg font-bold text-navy-900">Notifications</h2>
                {unreadNotifs > 0 && (
                  <Button variant="ghost" size="sm" onClick={handleReadAllNotifs}>
                    <CheckCheck className="h-4 w-4 text-teal-600" />
                    Mark all read
                  </Button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="px-6 py-12 text-center text-sm text-slate-500">
                  No notifications yet. You’ll see application status updates here.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => handleReadNotif(n)}
                      className={`flex w-full items-start gap-3 px-6 py-4 text-left hover:bg-slate-50 ${
                        !n.read ? 'bg-teal-50/40' : ''
                      }`}
                    >
                      <span
                        className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                          !n.read ? 'bg-teal-500' : 'bg-transparent'
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-navy-900">{n.title}</p>
                        <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatRelativeDate(n.createdAtMs)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <JobDetailModal
        isOpen={Boolean(selectedJobInfo)}
        onClose={() => setSelectedJobInfo(null)}
        job={selectedJobInfo?.job}
        match={selectedJobInfo?.match || null}
        isApplied={selectedJobInfo ? appliedJobIds.has(selectedJobInfo.job.id) : false}
        isSaved={selectedJobInfo ? savedJobIds.has(selectedJobInfo.job.id) : false}
        onApply={handleApply}
        onToggleSave={handleToggleSave}
        onContact={(job) =>
          setContactTarget({
            title: 'Contact Employer',
            name: job.contactName || job.employerName,
            roleLabel: job.employerName,
            phone: job.contactPhone,
            email: job.contactEmail,
            location: job.location,
            isDemo: job.isDemo,
          })
        }
        onReport={(job) => {
          setSelectedJobInfo(null);
          setReportJob(job);
        }}
      />
      <ContactModal
        isOpen={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        {...(contactTarget || {})}
      />
      <ReportModal
        isOpen={Boolean(reportJob)}
        onClose={() => setReportJob(null)}
        job={reportJob}
      />
    </DashboardLayout>
  );
}
