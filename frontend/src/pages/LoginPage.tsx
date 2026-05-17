import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import * as authService from '../services/auth.service';

export function LoginPage() {
  const { login, loginWithOtp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'password' | 'otp'>('password');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'password') {
        await login(phone, password);
      } else {
        await loginWithOtp(phone, code);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ورود ناموفق');
      // دمو: ورود بدون API
      if (phone) {
        localStorage.setItem(
          'miladzar_user',
          JSON.stringify({ id: 'demo_user', phone }),
        );
        window.location.href = '/';
      }
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    try {
      await authService.sendOtp(phone);
      setOtpSent(true);
    } catch {
      setOtpSent(true);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-900 via-ink-800 to-gold-900 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-3xl border border-gold-500/30 bg-white p-8 shadow-2xl"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold text-ink-900">ورود به پنل</h1>
          <p className="mt-1 text-sm text-ink-500">فروشگاه زیورآلات میلادزار</p>
        </div>

        <div className="flex gap-2 rounded-xl bg-gold-50 p-1">
          {(['password', 'otp'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                mode === m ? 'bg-white text-gold-700 shadow' : 'text-ink-500'
              }`}
            >
              {m === 'password' ? 'رمز عبور' : 'کد پیامکی'}
            </button>
          ))}
        </div>

        <Input label="شماره موبایل" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />

        {mode === 'password' ? (
          <Input
            label="رمز عبور"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        ) : (
          <>
            {!otpSent ? (
              <Button type="button" variant="secondary" className="w-full" onClick={sendOtp}>
                ارسال کد
              </Button>
            ) : (
              <Input label="کد تأیید" value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" />
            )}
          </>
        )}

        {error && <p className="text-center text-sm text-red-600">{error}</p>}

        <Button type="submit" className="w-full" loading={loading}>
          ورود
        </Button>
      </form>
    </div>
  );
}
