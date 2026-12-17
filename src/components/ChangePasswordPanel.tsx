import {KeyRound} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {useApp} from '../context/AppContext.tsx';
import {api, getApiError} from '../lib/api.ts';

export function ChangePasswordPanel() {
  const {t} = useApp();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.newPassword.length < 6) {
      toast.error(t('New password must be at least 6 characters.', 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'));
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error(t('New password and confirm password do not match.', 'नया पासवर्ड और कन्फर्म पासवर्ड मेल नहीं खाते।'));
      return;
    }
    setSaving(true);
    try {
      await api.patch('/auth/change-password', form);
      toast.success(t('Password changed successfully!', 'पासवर्ड सफलतापूर्वक बदल दिया गया!'));
      setForm({currentPassword: '', newPassword: '', confirmPassword: ''});
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#FFF8E7] border border-[#E8DCC4] flex items-center justify-center text-[#800020]">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#1F2937]">{t('Change Password', 'पासवर्ड बदलें')}</h2>
          <p className="text-xs text-[#6B7280]">{t('Verify your current password before setting a new one.', 'नया पासवर्ड सेट करने के लिए वर्तमान पासवर्ड दर्ज करें।')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Current Password', 'वर्तमान पासवर्ड')}</label>
          <input
            type="password"
            required
            value={form.currentPassword}
            onChange={(e) => setForm({...form, currentPassword: e.target.value})}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('New Password', 'नया पासवर्ड')}</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.newPassword}
            onChange={(e) => setForm({...form, newPassword: e.target.value})}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Confirm New Password', 'नया पासवर्ड दोहराएं')}</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.confirmPassword}
            onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
        >
          {saving ? t('Updating...', 'अपडेट हो रहा है...') : t('Update Password', 'पासवर्ड अपडेट करें')}
        </button>
      </form>
    </div>
  );
}
