import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import * as reviewService from '../services/review.service';

export function ReviewsPage() {
  const { profile } = useAuth();
  const [productId, setProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [question, setQuestion] = useState('');
  const [msg, setMsg] = useState('');

  const submitReview = async () => {
    if (!productId || !body) return;
    await reviewService.createReview(productId, {
      authorName: `${profile?.firstName ?? 'کاربر'} ${profile?.lastName ?? ''}`.trim(),
      body,
      rating,
      title: title || undefined,
    });
    setMsg('نقد شما ثبت شد و پس از تأیید نمایش داده می‌شود.');
  };

  const submitQuestion = async () => {
    if (!productId || !question) return;
    await reviewService.createQuestion(productId, {
      authorName: `${profile?.firstName ?? 'کاربر'}`.trim(),
      question,
    });
    setMsg('سوال شما ثبت شد.');
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-2">
      <Card title="ثبت نقد و بررسی">
        <div className="space-y-4">
          <Input label="شناسه محصول (UUID)" value={productId} onChange={(e) => setProductId(e.target.value)} dir="ltr" />
          <Input label="امتیاز (۱–۵)" type="number" min={1} max={5} value={rating} onChange={(e) => setRating(Number(e.target.value))} />
          <Input label="عنوان (اختیاری)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea label="متن نقد" value={body} onChange={(e) => setBody(e.target.value)} />
          <Button onClick={submitReview}>ارسال نقد</Button>
        </div>
      </Card>
      <Card title="ثبت سوال">
        <div className="space-y-4">
          <Textarea label="سوال شما" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <Button variant="secondary" onClick={submitQuestion}>ارسال سوال</Button>
        </div>
        <p className="mt-4 text-xs text-ink-400">
          پس از پاسخ ادمین، در schema.org به‌صورت FAQPage نمایش داده می‌شود.
          AggregateRating از نقدهای تأیید‌شده محاسبه می‌شود.
        </p>
      </Card>
      {msg && <p className="lg:col-span-2 text-center text-sm text-emerald-600">{msg}</p>}
    </div>
  );
}
