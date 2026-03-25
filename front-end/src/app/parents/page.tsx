'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getParents, createParent } from '@/fetching/api';
import toast from 'react-hot-toast';

export default function ParentsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', phone: '', email: '' });

  const { data, isLoading } = useQuery({ queryKey: ['parents'], queryFn: getParents });
  const parents = data?.data ?? [];

  const mutation = useMutation({
    mutationFn: createParent,
    onSuccess: () => {
      toast.success('Tạo phụ huynh thành công!');
      queryClient.invalidateQueries({ queryKey: ['parents'] });
      setForm({ name: '', phone: '', email: '' });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý phụ huynh</h1>

      {/* Form */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold mb-4">Thêm phụ huynh mới</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Họ tên"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="text"
            placeholder="Số điện thoại"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <button
            type="submit"
            disabled={mutation.isPending}
            className="md:col-span-3 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {mutation.isPending ? 'Đang tạo...' : 'Thêm phụ huynh'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">ID</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Họ tên</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">SĐT</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Email</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Số con</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">Đang tải...</td></tr>
            ) : parents.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 text-gray-400">Chưa có dữ liệu</td></tr>
            ) : (
              parents.map((p: any) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm">{p.id}</td>
                  <td className="px-6 py-4 text-sm font-medium">{p.name}</td>
                  <td className="px-6 py-4 text-sm">{p.phone}</td>
                  <td className="px-6 py-4 text-sm">{p.email}</td>
                  <td className="px-6 py-4 text-sm">{p.students?.length ?? 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
