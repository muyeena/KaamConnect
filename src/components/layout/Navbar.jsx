import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import Button from '../common/Button';
import NotificationBell from '../common/NotificationBell';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function Navbar() {
  const { isAuthenticated, role, displayName, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/jobs', label: t('nav.findJobs') },
    { to: '/workers', label: t('nav.findWorkers') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const dashboardPath =
    role === 'admin'
      ? '/admin'
      : role === 'employer'
      ? '/employer/dashboard'
      : '/worker/dashboard';

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="kc-container flex min-h-[72px] items-center justify-between gap-4 py-3.5">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {/* Language Switcher (English / Kannada scaffold) */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
            title={language === 'en' ? 'Switch to Kannada preview' : 'Switch to English'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-800 transition hover:border-teal-300 hover:bg-teal-50"
          >
            <Globe className="h-3.5 w-3.5 text-teal-600" />
            {language === 'en' ? 'ಕನ್ನಡ' : 'EN'}
          </button>

          {isAuthenticated ? (
            <>
              <NotificationBell
                onOpenAll={role !== 'admin' ? () => navigate(`${dashboardPath}?tab=notifications`) : undefined}
              />
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 transition hover:border-teal-300 hover:bg-slate-50"
                >
                  <span className="max-w-[140px] truncate">{displayName || 'Account'}</span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-elevated animate-scale-in">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-navy-900">{displayName}</p>
                      <p className="text-xs font-medium capitalize text-teal-700">{role} Account</p>
                    </div>
                    <Link
                      to={dashboardPath}
                      onClick={() => setUserMenuOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <LayoutDashboard className="h-4 w-4 text-teal-600" />
                      {t('nav.dashboard')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {t('nav.logout')}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                {t('nav.login')}
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                {t('nav.register')}
              </Button>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          {isAuthenticated && (
            <NotificationBell
              onOpenAll={role !== 'admin' ? () => navigate(`${dashboardPath}?tab=notifications`) : undefined}
            />
          )}
          <button
            onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
            aria-label="Toggle language"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-navy-800"
          >
            {language === 'en' ? 'ಕ' : 'EN'}
          </button>
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="rounded-xl border border-slate-200 p-2 text-navy-900 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden animate-fade-in">
          <div className="kc-container flex flex-col gap-1 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-base font-medium transition ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="mt-3 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(dashboardPath);
                    }}
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to {t('nav.dashboard')}
                  </Button>
                  <Button variant="danger-outline" fullWidth onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    {t('nav.logout')}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/login');
                    }}
                  >
                    {t('nav.login')}
                  </Button>
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      setMobileOpen(false);
                      navigate('/register');
                    }}
                  >
                    {t('nav.register')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
