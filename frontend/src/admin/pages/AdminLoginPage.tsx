import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

export function AdminLoginPage() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@miladzar.com');
  const [password, setPassword] = useState('admin');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(email, password)) navigate('/admin');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-xl font-bold text-slate-800">ورود پنل مدیریت</h1>
        <input
          className="w-full rounded-lg border px-4 py-2"
          placeholder="ایمیل"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          dir="ltr"
        />
        <input
          type="password"
          className="w-full rounded-lg border px-4 py-2"
          placeholder="رمز عبور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="w-full rounded-lg bg-indigo-600 py-2.5 text-white hover:bg-indigo-700">
          ورود
        </button>
        <p className="text-center text-xs text-slate-400">demo: admin@miladzar.com</p>
      </form>
    </div>
  );
}
