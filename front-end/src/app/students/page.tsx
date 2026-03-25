'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStudents, getParents, createStudent } from '@/fetching/api';
import toast from 'react-hot-toast';

export default function StudentsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    dob: '',
    gender: 'male',
    current_grade: '',
    parent_id: 0,
  });

  const { data, isLoading } = useQuery({ queryKey: ['students'], queryFn: getStudents });
  const students = data?.data ?? [];

  const parentsQuery = useQuery({ queryKey: ['parents'], queryFn: getParents });
  const parents = parentsQuery.data?.data ?? [];

  const mutation = useMutation({
    mutationFn: createStudent,
    onSuccess: () => {
      toast.success('Tạo học sinh thành công!');
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setForm({ name: '', dob: '', gender: 'male', current_grade: '', parent_id: 0 });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi'),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Quản lý học sinh</h1>

      {/* Form */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold mb-4">Thêm học sinh mới</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Họ tên"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="date"
            placeholder="Ngày sinh"
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <select
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
            <option value="other">Khác</option>
          </select>
          <input
            type="text"
            placeholder="Lớp (VD: 7, 8, 9)"
            value={form.current_grade}
            onChange={(e) => setForm({ ...form, current_grade: e.target.value })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
          <select
            value={form.parent_id}
            onChange={(e) => setForm({ ...form, parent_id: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          >
            <option value={0} disabled>Chọn phụ huynh</option>
            {parents.map((p: any) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {mutation.isPending ? 'Đang tạo...' : 'Thêm học sinh'}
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
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Ngày sinh</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Giới tính</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Lớp</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-500">Phụ huynh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">Đang tải...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">Chưa có dữ liệu</td></tr>
            ) : (
              students.map((s: any) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm">{s.id}</td>
                  <td className="px-6 py-4 text-sm font-medium">{s.name}</td>
                  <td className="px-6 py-4 text-sm">{s.dob}</td>
                  <td className="px-6 py-4 text-sm">
                    {s.gender === 'male' ? 'Nam' : s.gender === 'female' ? 'Nữ' : 'Khác'}
                  </td>
                  <td className="px-6 py-4 text-sm">{s.current_grade}</td>
                  <td className="px-6 py-4 text-sm">{s.parent?.name}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
