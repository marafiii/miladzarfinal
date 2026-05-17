import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import * as userService from '../services/user.service';

export function SecurityPage() {
  const { user } = useAuth();
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [current, setCurrent] = useState('');
  const [newPass, setNewPass] = useState('');
  const [msg, setMsg] = useState('');

  const changePassword = async () => {
    if (!user) return;
    await userService.updatePassword(user.id, current, newPass);
    setMsg('رمز عبور با موفقیت تغییر کرد (شبیه‌سازی)');
    setCurrent('');
    setNewPass('');
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <Card title="شماره موبایل">
        <Input label="شماره موبایل" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
        <p className="mt-2 text-xs text-ink-400">تغییر شماره نیاز به تأیید OTP دارد.</p>
        <Button variant="secondary" className="mt-4">ارسال کد تأیید</Button>
      </Card>
      <Card title="تغییر رمز عبور">
        <div className="space-y-4">
          <Input label="رمز فعلی" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          <Input label="رمز جدید" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
          <Button onClick={changePassword}>ذخیره رمز جدید</Button>
          {msg && <p className="text-sm text-emerald-600">{msg}</p>}
        </div>
      </Card>
    </div>
  );
}
