import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { usersApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

export default function Settings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    bio: user?.bio || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      await usersApi.updateProfile(profile);
      setProfileMsg('Profile updated.');
    } catch (err) {
      setProfileMsg(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMsg('');
    try {
      await usersApi.changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswordMsg('Password changed.');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPasswordMsg(err.response?.data?.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Settings</h1>

      <form onSubmit={saveProfile} className="mt-8 rounded-xl2 border border-chalk-200 bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900">Profile</h2>
        {profileMsg && <p className="mt-2 text-sm text-forest-600">{profileMsg}</p>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            First name
            <input
              value={profile.firstName}
              onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Last name
            <input
              value={profile.lastName}
              onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
          </label>
        </div>
        <label className="mt-3 flex flex-col gap-1 text-sm">
          Bio
          <textarea
            value={profile.bio}
            onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
            rows={3}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>
        <Button type="submit" disabled={savingProfile} className="mt-4">
          {savingProfile ? 'Saving…' : 'Save profile'}
        </Button>
      </form>

      <form onSubmit={savePassword} className="mt-6 rounded-xl2 border border-chalk-200 bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-ink-900">Change password</h2>
        {passwordMsg && <p className="mt-2 text-sm text-forest-600">{passwordMsg}</p>}
        <label className="mt-4 flex flex-col gap-1 text-sm">
          Current password
          <input
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>
        <label className="mt-3 flex flex-col gap-1 text-sm">
          New password
          <input
            type="password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>
        <Button type="submit" disabled={savingPassword} className="mt-4">
          {savingPassword ? 'Saving…' : 'Update password'}
        </Button>
      </form>
    </div>
  );
}
