import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { KYC_LABELS, VIP_LABELS } from '../lib/format';

export function ProfilePage() {
  const { profile, updateProfile, user } = useAuth();
  const [form, setForm] = useState({
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    email: profile?.email ?? '',
    city: profile?.city ?? '',
    fullAddress: profile?.fullAddress ?? '',
    postalCode: profile?.postalCode ?? '',
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!profile) return <p>در حال بارگذاری...</p>;

  const save = async () => {
    setLoading(true);
    await updateProfile(form);
    setSaved(true);
    setLoading(false);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card title="اطلاعات حساب">
        <div className="mb-4 flex flex-wrap gap-2">
          <Badge>{VIP_LABELS[profile.vipLevel]}</Badge>
          <Badge color={profile.kycStatus === 'VERIFIED' ? 'success' : 'warning'}>
            KYC: {KYC_LABELS[profile.kycStatus]}
          </Badge>
          <Badge color="info">{profile.accountStatus}</Badge>
        </div>
        <p className="mb-4 text-sm text-ink-500">
          شماره موبایل: <span dir="ltr">{user?.phone ?? profile.phone}</span>
          {profile.phoneVerified && <span className="mr-2 text-emerald-600">✓ تأیید شده</span>}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="نام" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          <Input label="نام خانوادگی" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          <Input label="ایمیل" type="email" value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="شهر" value={form.city ?? ''} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input label="کد پستی" className="sm:col-span-2" value={form.postalCode ?? ''} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
          <Input label="آدرس" className="sm:col-span-2" value={form.fullAddress ?? ''} onChange={(e) => setForm({ ...form, fullAddress: e.target.value })} />
        </div>
        <div className="mt-6 flex gap-3">
          <Button onClick={save} loading={loading}>{saved ? 'ذخیره شد ✓' : 'ذخیره تغییرات'}</Button>
          <Link to="/security"><Button variant="secondary">مدیریت رمز و موبایل</Button></Link>
        </div>
      </Card>
    </div>
  );
}
