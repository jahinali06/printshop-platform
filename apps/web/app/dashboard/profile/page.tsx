'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardNav } from '@/components/dashboard/dashboard-nav';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { apiClient } from '@/lib/api-client';

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

const EMPTY: ProfileForm = { firstName: '', lastName: '', email: '', phone: '' };

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const { user, isLoading, refreshUser, logout } = useAuth();
  // Email preferences, saved as soon as they are switched.
  const [prefs, setPrefs] = useState({ emailNotifications: true, marketingEmails: false });
  const [deleting, setDeleting] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const router = useRouter();
  // What is saved in the database, and what is being typed.
  const [saved, setSaved] = useState<ProfileForm>(EMPTY);
  const [formData, setFormData] = useState<ProfileForm>(EMPTY);

  // Signed-out visitors go to the login page.
  useEffect(() => {
    if (!isLoading && !user) router.replace('/login');
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    apiClient
      .getCurrentUser()
      .then((u) => {
        const loaded = { firstName: u.firstName ?? '', lastName: u.lastName ?? '', email: u.email, phone: u.phone ?? '' };
        setSaved(loaded);
        setFormData(loaded);
        setPrefs({ emailNotifications: u.emailNotifications ?? true, marketingEmails: u.marketingEmails ?? false });
      })
      .catch(() => setMessage({ type: 'error', text: 'We could not load your details. Please refresh the page.' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const flash = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    if (type === 'success') setTimeout(() => setMessage(null), 3000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const u = await apiClient.updateCurrentUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });
      const next = { firstName: u.firstName ?? '', lastName: u.lastName ?? '', email: u.email, phone: u.phone ?? '' };
      setSaved(next);
      setFormData(next);
      setIsEditing(false);
      await refreshUser(); // so the name in the header updates too
      flash('success', 'Profile updated successfully!');
    } catch (error) {
      flash('error', (error as Error).message || 'Could not save your details. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (passwordData.newPassword.length < 8) {
      flash('error', 'Password must be at least 8 characters long');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      flash('error', 'Passwords do not match');
      return;
    }

    setIsSaving(true);
    try {
      await apiClient.changePassword(passwordData.currentPassword, passwordData.newPassword);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      flash('success', 'Password changed successfully!');
    } catch (error) {
      flash('error', (error as Error).message || 'Could not change your password. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const togglePref = async (key: 'emailNotifications' | 'marketingEmails') => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try {
      await apiClient.updatePreferences({ [key]: next[key] });
      flash('success', 'Email preferences saved.');
    } catch (error) {
      setPrefs(prefs); // put it back
      flash('error', (error as Error).message || 'Could not save your preference.');
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!window.confirm('Delete your account? This cannot be undone.')) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await apiClient.deleteAccount(deletePassword);
      router.replace('/');
      logout();
    } catch (error) {
      flash('error', (error as Error).message || 'Could not delete your account.');
      setIsSaving(false);
    }
  };

  if (isLoading || !user) {
    return <div className="min-h-screen bg-neutral-light flex items-center justify-center text-neutral-dark">Loading your account…</div>;
  }

  return (
    <div className="min-h-screen bg-neutral-light">
      {/* Page Header */}
      <div className="bg-white border-b border-neutral-medium">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-2 text-sm text-neutral-dark mb-2">
            <Link href="/dashboard" className="hover:text-primary">
              Dashboard
            </Link>
            <span>/</span>
            <span>Profile Settings</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-primary-dark">
            Profile Settings
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <DashboardNav active="/dashboard/profile" />

          {/* Main Content */}
          <main className="lg:col-span-3 space-y-6">
            {/* Success/Error Message */}
            {message && (
              <div
                className={`p-4 rounded-lg ${
                  message.type === 'success'
                    ? 'bg-green-100 text-green-800 border border-green-200'
                    : 'bg-red-100 text-red-800 border border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            {/* Personal Information */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading text-2xl font-bold text-primary-dark">
                  Personal Information
                </h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition-all font-medium"
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveProfile}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="firstName"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      First Name
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-neutral-light disabled:cursor-not-allowed"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      Last Name
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-neutral-light disabled:cursor-not-allowed"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      readOnly
                      disabled
                      title="Your email is your login and can't be changed here"
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-neutral-light disabled:cursor-not-allowed"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:bg-neutral-light disabled:cursor-not-allowed"
                    />
                  </div>

                </div>

                {isEditing && (
                  <div className="flex gap-4 mt-6">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData(saved);
                        setIsEditing(false);
                      }}
                      disabled={isSaving}
                      className="px-6 py-2 border border-neutral-medium text-neutral-dark rounded-lg hover:border-primary hover:text-primary transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="font-heading text-2xl font-bold text-primary-dark mb-6">
                Change Password
              </h2>

              <form onSubmit={handleChangePassword}>
                <div className="space-y-6 max-w-md">
                  <div>
                    <label
                      htmlFor="currentPassword"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      Current Password
                    </label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="newPassword"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      New Password
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                    <p className="text-sm text-neutral-dark mt-1">
                      Must be at least 8 characters long
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-medium text-neutral-dark mb-2"
                    >
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>

            {/* Account Settings */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="font-heading text-2xl font-bold text-primary-dark mb-6">
                Account Settings
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-neutral-medium rounded-lg">
                  <div>
                    <div className="font-medium text-primary-dark">
                      Email Notifications
                    </div>
                    <div className="text-sm text-neutral-dark">
                      Receive updates about your orders and promotions
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={prefs.emailNotifications} onChange={() => togglePref('emailNotifications')} />
                    <div className="w-11 h-6 bg-neutral-medium peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-medium after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-neutral-medium rounded-lg">
                  <div>
                    <div className="font-medium text-primary-dark">
                      Marketing Emails
                    </div>
                    <div className="text-sm text-neutral-dark">
                      Receive promotional offers and discounts
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={prefs.marketingEmails} onChange={() => togglePref('marketingEmails')} />
                    <div className="w-11 h-6 bg-neutral-medium peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-medium after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-neutral-medium">
                <h3 className="font-medium text-red-600 mb-2">Danger Zone</h3>
                <p className="text-sm text-neutral-dark mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                {deleting ? (
                  <form onSubmit={handleDeleteAccount} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Enter your password to confirm"
                      required
                      className="flex-1 px-4 py-2 border border-neutral-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <button type="submit" disabled={isSaving} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50">
                      Delete my account
                    </button>
                    <button type="button" onClick={() => { setDeleting(false); setDeletePassword(''); }} className="px-4 py-2 text-neutral-dark hover:text-primary">
                      Cancel
                    </button>
                  </form>
                ) : (
                  <button onClick={() => setDeleting(true)} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium">
                    Delete Account
                  </button>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
