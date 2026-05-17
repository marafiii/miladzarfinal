import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { adminGet, adminPost } from '../services/admin-api';

interface Review {
  id: string;
  body: string;
  rating: number;
  authorName: string;
  status: string;
  product?: { name: string; slug: string };
}

interface Question {
  id: string;
  question: string;
  answer?: string | null;
  authorName: string;
  product?: { name: string };
}

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [reply, setReply] = useState<Record<string, string>>({});

  const load = () => {
    adminGet<Review[]>('/v1/internal/reviews/pending').then(setReviews).catch(() => setReviews([]));
    adminGet<Question[]>('/v1/internal/questions/pending').then(setQuestions).catch(() => setQuestions([]));
  };

  useEffect(() => { load(); }, []);

  const approve = async (id: string, adminReplyText?: string) => {
    await adminPost(`/v1/internal/reviews/${id}/approve`, { adminReply: adminReplyText || undefined });
    load();
  };

  const reject = async (id: string) => {
    await adminPost(`/v1/internal/reviews/${id}/reject`, {});
    load();
  };

  const answer = async (id: string) => {
    const text = reply[id];
    if (!text) return;
    await adminPost(`/v1/internal/questions/${id}/answer`, { answer: text });
    load();
  };

  return (
    <div className="space-y-6">
      <AdminCard title={`نقدهای منتظر تأیید (${reviews.length})`}>
        {reviews.length === 0 ? (
          <p className="text-slate-400 text-sm">موردی نیست</p>
        ) : (
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-lg border p-4">
                <div className="flex justify-between">
                  <span className="font-medium">{r.authorName} · ★{r.rating}</span>
                  <span className="text-xs text-slate-400">{r.product?.name}</span>
                </div>
                <p className="mt-2 text-sm">{r.body}</p>
                <input
                  className="mt-2 w-full rounded border px-2 py-1 text-xs"
                  placeholder="پاسخ ادمین (اختیاری)"
                  value={reply[r.id] ?? ''}
                  onChange={(e) => setReply({ ...reply, [r.id]: e.target.value })}
                />
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => approve(r.id, reply[r.id])} className="text-xs text-emerald-600">تأیید</button>
                  <button type="button" onClick={() => reject(r.id)} className="text-xs text-red-600">رد</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-slate-400">تأیید → به‌روزرسانی AggregateRating در schema.org</p>
      </AdminCard>

      <AdminCard title={`سوالات منتظر پاسخ (${questions.length})`}>
        <ul className="space-y-4">
          {questions.map((q) => (
            <li key={q.id} className="rounded-lg border p-4">
              <p className="text-sm font-medium">{q.authorName}: {q.question}</p>
              <p className="text-xs text-slate-400">{q.product?.name}</p>
              <textarea
                className="mt-2 w-full rounded border px-2 py-1 text-sm"
                placeholder="پاسخ..."
                value={reply[q.id] ?? ''}
                onChange={(e) => setReply({ ...reply, [q.id]: e.target.value })}
              />
              <button type="button" onClick={() => answer(q.id)} className="mt-2 text-xs text-indigo-600">ارسال پاسخ</button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-400">پاسخ‌ها در FAQPage schema نمایش داده می‌شوند</p>
      </AdminCard>
    </div>
  );
}
