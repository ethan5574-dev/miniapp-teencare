'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSubscriptions, getStudents, createSubscription, useSubscriptionSession } from '@/fetching/api';
import toast from 'react-hot-toast';

export default function SubscriptionsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    student_id: 0,
    package_name: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    total_sessions: 24,
  });

  const { data, isLoading } = useQuery({ queryKey: ['subscriptions'], queryFn: getSubscriptions });
  const subs = data?.data ?? [];

  const studentsQuery = useQuery({ queryKey: ['students'], queryFn: getStudents });
  const students = studentsQuery.data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: createSubscription,
    onSuccess: () => {
      toast.success('Tạo gói học thành công!');
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      setForm({ ...form, student_id: 0, package_name: '', total_sessions: 24 });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi'),
  });

  const useMutation2 = useMutation({
    mutationFn: useSubscriptionSession,
    onSuccess: () => {
      toast.success('Đã sử dụng 1 buổi!');
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message?.message || 'Lỗi'),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý gói học</h1>

      {/* Form */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold mb-4">Tạo gói học mới</h2>
        <form
          onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <select value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
            <option value={0} disabled>Chọn học sinh</option>
            {students.map((s: any) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input type="text" placeholder="Tên gói (VD: Gói 3 tháng - 24 buổi)" value={form.package_name}
            onChange={(e) => setForm({ ...form, package_name: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
          <input type="number" placeholder="Tổng buổi" value={form.total_sessions}
            onChange={(e) => setForm({ ...form, total_sessions: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required min={1} />
          <input type="date" value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
          <input type="date" value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
          <button type="submit" disabled={createMutation.isPending}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 cursor-pointer">
            {createMutation.isPending ? 'Đang tạo...' : 'Tạo gói học'}
          </button>
        </form>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <p className="text-gray-400 col-span-3 text-center py-8">Đang tải...</p>
        ) : subs.length === 0 ? (
          <p className="text-gray-400 col-span-3 text-center py-8">Chưa có gói học</p>
        ) : (
          subs.map((s: any) => {
            const remaining = s.total_sessions - s.used_sessions;
            const percent = Math.round((s.used_sessions / s.total_sessions) * 100);
            const isExpired = new Date(s.end_date) < new Date();

            return (
              <div key={s.id} className="bg-white rounded-xl p-5 border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-sm">{s.package_name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    isExpired ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                  }`}>
                    {isExpired ? 'Hết hạn' : 'Còn hiệu lực'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-2">🎒 {s.student?.name}</p>
                <p className="text-xs text-gray-400 mb-3">
                  {s.start_date} → {s.end_date}
                </p>

                {/* Progress bar */}
                <div className="mb-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Đã dùng: {s.used_sessions}/{s.total_sessions}</span>
                    <span>Còn lại: {remaining}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${percent > 80 ? 'bg-red-500' : percent > 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => useMutation2.mutate(s.id)}
                  disabled={useMutation2.isPending || remaining <= 0 || isExpired}
                  className="w-full mt-2 px-4 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                >
                  Dùng 1 buổi
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
