import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { KYC_LABELS } from '../lib/format';
import * as userService from '../services/user.service';

export function KycPage() {
  const { profile, user, refreshProfile } = useAuth();
  const [nationalId, setNationalId] = useState(profile?.nationalId ?? '');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!user) return;
    setLoading(true);
    await userService.submitKyc(user.id, nationalId);
    await refreshProfile();
    setLoading(false);
  };

  const statusColor = {
    VERIFIED: 'success',
    PENDING: 'warning',
    REJECTED: 'danger',
    NOT_SUBMITTED: 'default',
  } as const;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Card title="وضعیت احراز هویت (KYC)">
        <div className="mb-6 flex gap-3">
          <Badge color={statusColor[profile?.kycStatus ?? 'NOT_SUBMITTED']}>
            KYC: {KYC_LABELS[profile?.kycStatus ?? 'NOT_SUBMITTED']}
          </Badge>
          <Badge color={statusColor[profile?.documentStatus ?? 'NOT_SUBMITTED']}>
            مدارک: {KYC_LABELS[profile?.documentStatus ?? 'NOT_SUBMITTED']}
          </Badge>
        </div>
        <Input
          label="کد ملی"
          value={nationalId}
          onChange={(e) => setNationalId(e.target.value)}
          maxLength={10}
          dir="ltr"
          disabled={profile?.kycStatus === 'VERIFIED'}
        />
        <p className="mt-2 text-xs text-ink-400">
          پس از ارسال، مدارک توسط تیم پشتیبانی بررسی می‌شود.
        </p>
        {profile?.kycStatus !== 'VERIFIED' && (
          <Button className="mt-4" onClick={submit} loading={loading}>
            ارسال برای بررسی
          </Button>
        )}
      </Card>
    </div>
  );
}
