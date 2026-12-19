import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CheckCheck,
  CheckCircle2,
  Edit3,
  FileText,
  LayoutDashboard,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import MatchBadge from '../components/common/MatchBadge';
import StatusBadge from '../components/common/StatusBadge';
import JobFormModal from '../components/jobs/JobFormModal';
import WorkerCard from '../components/workers/WorkerCard';
import WorkerProfileModal from '../components/workers/WorkerProfileModal';
import ContactModal from '../components/common/ContactModal';
import {
  createJobPosting,
  deleteJobPosting,
  fetchEmployerJobs,
  setJobStatus,
  updateJobPosting,
} from '../services/jobService';
import {
  fetchEmployerApplications,
  updateApplicationStatus,
} from '../services/applicationService';
import { fetchPublicWorkers } from '../services/workerService';
import {
  fetchUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import { formatDate, formatRelativeDate, formatWageRange } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function EmployerDashboard() {
  const { user, profile } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview');

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [workersSource, setWorkersSource] = useState('firebase');
  const [notifications, setNotifications] = useState([]);

  const [jobFormOpen, setJobFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [contactTarget, setContactTarget] = useState(null);

  const changeTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const loadData = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const [empJobs, empApps, pubWorkers, notifs] = await Promise.all([
        fetchEmployerJobs(user.uid),
        fetchEmployerApplications(user.uid),
        fetchPublicWorkers({ fallbackToDemo: true }),
        fetchUserNotifications(user.uid, 30),
      ]);
      setJobs(empJobs);
      setApplications(empApps);
      setWorkers(pubWorkers.workers);
      setWorkersSource(pubWorkers.source);
      setNotifications(notifs);
    } catch (err) {
      toast.error(err.message || 'Could not load employer dashboard.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeJobsCount = jobs.filter((j) => j.status === 'active').length;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const handleSaveJob = async (formData) => {
    if (editingJob) {
      await updateJobPosting(editingJob.id, formData);
      setJobs((prev) =>
        prev.map((j) => (j.id === editingJob.id ? { ...j, ...formData } : j))
      );
      toast.success('Job listing updated!');
    } else {
      const newJob = await createJobPosting(profile, formData);
      setJobs((prev) => [newJob, ...prev]);
      toast.success('Job posted successfully! It is now live on Find Jobs.');
    }
    setEditingJob(null);
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      await setJobStatus(job.id, nextStatus);
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, status: nextStatus } : j))
      );
      toast.success(`Job marked as ${nextStatus}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Delete "${job.title}" permanently? This cannot be undone.`)) return;
    try {
      await deleteJobPosting(job.id);
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
      toast.success('Job listing deleted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdateAppStatus = async (app, status) => {
    try {
      await updateApplicationStatus({
        application: app,
        newStatus: status,
        employerId: user.uid,
        employerName: profile?.companyName || profile?.contactPerson,
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === app.id ? { ...a, status } : a))
      );
      toast.success(`Application marked as ${status}. Worker has been notified!`);
    } catch (err) {
      toast.error(err.message);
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
    { id: 'jobs', label: 'Manage Jobs', icon: Briefcase, badge: jobs.length },
    {
      id: 'applications',
      label: 'Applications',
      icon: FileText,
      badge: applications.filter((a) => a.status === 'pending').length,
    },
    { id: 'workers', label: 'Skilled Workers', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
  ];

  return (
    <DashboardLayout
      title={profile?.companyName || 'Employer Dashboard'}
      subtitle={`${profile?.employerType || 'Employer'} · ${profile?.location || ''}`}
      roleLabel="Employer Portal"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={changeTab}
      headerActions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setEditingJob(null);
            setJobFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Post Job
        </Button>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading employer dashboard..." />
      ) : (
        <div className="space-y-6 animate-fade-in">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Jobs Posted', value: jobs.length, icon: Briefcase, tone: 'text-navy-800 bg-navy-50' },
                  { label: 'Active Job Listings', value: activeJobsCount, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-50' },
                  { label: 'Applications Received', value: applications.length, icon: FileText, tone: 'text-teal-700 bg-teal-50' },
                  { label: 'Available Skilled Workers', value: workers.filter((w) => w.availability === 'available').length, icon: Users, tone: 'text-amber-700 bg-amber-50' },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="kc-card p-5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-500">{stat.label}</p>
                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                      <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Recent Applications */}
              <div className="kc-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">
                    Recent Applications
                  </h2>
                  <button
                    onClick={() => changeTab('applications')}
                    className="text-xs font-bold text-teal-700 hover:underline"
                  >
                    Manage All →
                  </button>
                </div>
                {applications.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-slate-500">
                    No applications received yet. Post a job listing to attract local workers!
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {applications.slice(0, 5).map((app) => (
                      <div
                        key={app.id}
                        className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-navy-900">{app.workerName}</span>
                            <StatusBadge status={app.status} />
                            {app.matchPercentage !== null && (
                              <MatchBadge percentage={app.matchPercentage} />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Applied for <span className="font-semibold">{app.jobTitle}</span> ·{' '}
                            {app.workerExperience || 0} yrs exp · {app.workerLocation}
                          </p>
                        </div>
                        {app.status === 'pending' && (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleUpdateAppStatus(app, 'accepted')}
                            >
                              Accept
                            </Button>
                            <Button
                              variant="danger-outline"
                              size="sm"
                              onClick={() => handleUpdateAppStatus(app, 'rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    setEditingJob(null);
                    setJobFormOpen(true);
                  }}
                >
                  <Plus className="h-5 w-5" />
                  Post a New Job
                </Button>
                <Button variant="outline" size="lg" onClick={() => changeTab('workers')}>
                  <Users className="h-5 w-5" />
                  Browse Skilled Workers
                </Button>
              </div>
            </>
          )}

          {/* MANAGE JOBS TAB */}
          {activeTab === 'jobs' && (
            <div className="space-y-4">
              {jobs.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="You haven’t posted any jobs yet"
                  description="Create your first job listing to start receiving applications from skilled workers nearby."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setEditingJob(null);
                        setJobFormOpen(true);
                      }}
                    >
                      <Plus className="h-4 w-4" />
                      Post First Job
                    </Button>
                  }
                />
              ) : (
                jobs.map((job) => (
                  <div
                    key={job.id}
                    className="kc-card flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={job.status} />
                        <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                          {job.category}
                        </span>
                        <span className="text-xs text-slate-500">
                          Posted {formatDate(job.createdAtMs || job.postedDate)}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-navy-900">{job.title}</h3>
                      <p className="text-xs text-slate-600 sm:text-sm">
                        {job.location} · {formatWageRange(job.wageMin, job.wageMax)} ·{' '}
                        {job.workersNeeded} worker{job.workersNeeded > 1 ? 's' : ''} · {job.duration}
                      </p>
                      <p className="text-xs font-semibold text-teal-700">
                        {applications.filter((a) => a.jobId === job.id).length} applicant(s)
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingJob(job);
                          setJobFormOpen(true);
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleJobStatus(job)}
                        className="border border-slate-200"
                      >
                        {job.status === 'active' ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Close
                          </>
                        ) : (
                          <>
                            <RefreshCw className="h-3.5 w-3.5" />
                            Reopen
                          </>
                        )}
                      </Button>
                      <Button
                        variant="danger-outline"
                        size="sm"
                        onClick={() => handleDeleteJob(job)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* APPLICATIONS MANAGEMENT TAB */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              {applications.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No applications yet"
                  description="When workers apply to your posted jobs, their profiles and match percentages will appear here."
                />
              ) : (
                applications.map((app) => (
                  <div key={app.id} className="kc-card p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-navy-900">
                            {app.workerName}
                          </h3>
                          <StatusBadge status={app.status} />
                          {app.matchPercentage !== null && (
                            <MatchBadge percentage={app.matchPercentage} />
                          )}
                        </div>
                        <p className="text-sm text-slate-600">
                          Job: <span className="font-semibold text-navy-900">{app.jobTitle}</span>
                        </p>
                        <p className="text-xs text-slate-600">
                          {app.workerLocation} · {app.workerExperience || 0} yrs exp · Expected: ₹
                          {app.workerExpectedWage || 0}/day · Applied {formatDate(app.appliedAtMs)}
                        </p>
                        {app.workerSkills?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {app.workerSkills.map((s) => (
                              <span
                                key={s}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                        {app.note && (
                          <p className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs text-slate-700 italic">
                            “{app.note}”
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setContactTarget({
                              title: 'Contact Applicant',
                              name: app.workerName,
                              roleLabel: `Applicant for ${app.jobTitle}`,
                              phone: app.workerPhone,
                              location: app.workerLocation,
                            })
                          }
                        >
                          Contact
                        </Button>
                        <Button
                          variant="success"
                          size="sm"
                          disabled={app.status === 'accepted'}
                          onClick={() => handleUpdateAppStatus(app, 'accepted')}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          variant="danger-outline"
                          size="sm"
                          disabled={app.status === 'rejected'}
                          onClick={() => handleUpdateAppStatus(app, 'rejected')}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SKILLED WORKERS TAB */}
          {activeTab === 'workers' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Available Skilled Workers
                </h2>
                {workersSource !== 'firebase' && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                    Sample Demo Profiles
                  </span>
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {workers.map((worker) => (
                  <WorkerCard
                    key={worker.id}
                    worker={worker}
                    onViewProfile={(w) => setSelectedWorker(w)}
                    onContact={(w) =>
                      setContactTarget({
                        title: 'Contact Worker',
                        name: w.fullName,
                        roleLabel: w.preferredCategory,
                        phone: w.sharePhone ? w.phone : '',
                        email: w.shareEmail ? w.email : '',
                        location: w.location,
                        isDemo: w.isDemo,
                      })
                    }
                  />
                ))}
              </div>
            </div>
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
                  No notifications yet. New applicant alerts will show up here.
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
      <JobFormModal
        isOpen={jobFormOpen}
        onClose={() => {
          setJobFormOpen(false);
          setEditingJob(null);
        }}
        initialJob={editingJob}
        employerProfile={profile}
        onSubmit={handleSaveJob}
      />

      <WorkerProfileModal
        isOpen={Boolean(selectedWorker)}
        onClose={() => setSelectedWorker(null)}
        worker={selectedWorker}
        onContact={(w) =>
          setContactTarget({
            title: 'Contact Worker',
            name: w.fullName,
            roleLabel: w.preferredCategory,
            phone: w.sharePhone ? w.phone : '',
            email: w.shareEmail ? w.email : '',
            location: w.location,
            isDemo: w.isDemo,
          })
        }
      />

      <ContactModal
        isOpen={Boolean(contactTarget)}
        onClose={() => setContactTarget(null)}
        {...(contactTarget || {})}
      />
    </DashboardLayout>
  );
}
