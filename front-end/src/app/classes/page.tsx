'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getClasses, getStudents, createClass, registerStudent, getRegistrations, cancelRegistration } from '@/fetching/api';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_LABELS: Record<string, string> = {
  Monday: 'Thứ 2', Tuesday: 'Thứ 3', Wednesday: 'Thứ 4',
  Thursday: 'Thứ 5', Friday: 'Thứ 6', Saturday: 'Thứ 7', Sunday: 'CN',
};

export default function ClassesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [regForm, setRegForm] = useState({ classId: 0, studentId: 0 });
  const [form, setForm] = useState({
    name: '', subject: '', day_of_week: 'Monday',
    time_slot: '08:00-09:30', teacher_name: '', max_students: 25,
  });

  const { data } = useQuery({ queryKey: ['classes'], queryFn: () => getClasses() });
  const classes = data?.data ?? [];

  const studentsQuery = useQuery({ queryKey: ['students'], queryFn: getStudents });
  const students = studentsQuery.data?.data ?? [];

  const regsQuery = useQuery({ queryKey: ['registrations'], queryFn: getRegistrations });
  const registrations = regsQuery.data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: createClass,
    onSuccess: () => {
      toast.success('Tạo lớp thành công!');
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      setShowForm(false);
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi'),
  });

  const registerMutation = useMutation({
    mutationFn: ({ classId, studentId }: { classId: number; studentId: number }) =>
      registerStudent(classId, studentId),
    onSuccess: () => {
      toast.success('Đăng ký thành công!');
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      setRegForm({ classId: 0, studentId: 0 });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message?.message || err?.response?.data?.message || 'Lỗi đăng ký'),
  });

  const cancelMutation = useMutation({
    mutationFn: cancelRegistration,
    onSuccess: (data) => {
      toast.success(data?.data?.message || 'Hủy thành công!');
      queryClient.invalidateQueries({ queryKey: ['classes'] });
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || 'Lỗi'),
  });

  const classesByDay = DAYS.reduce((acc, day) => {
    acc[day] = classes.filter((c: any) => c.day_of_week === day);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Lớp học theo tuần</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm cursor-pointer"
        >
          {showForm ? 'Đóng' : '+ Tạo lớp mới'}
        </button>
      </div>

      {/* Create Class Form */}
      {showForm && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
          <h2 className="text-lg font-semibold mb-4">Tạo lớp học mới</h2>
          <form
            onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <input type="text" placeholder="Tên lớp" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            <input type="text" placeholder="Môn học" value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            <select value={form.day_of_week}
              onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
              {DAYS.map((d) => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
            </select>
            <input type="text" placeholder="Khung giờ (VD: 08:00-09:30)" value={form.time_slot}
              onChange={(e) => setForm({ ...form, time_slot: e.target.value })}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            <input type="text" placeholder="Giáo viên" value={form.teacher_name}
              onChange={(e) => setForm({ ...form, teacher_name: e.target.value })}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
            <input type="number" placeholder="Sĩ số tối đa" value={form.max_students}
              onChange={(e) => setForm({ ...form, max_students: Number(e.target.value) })}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required min={1} />
            <button type="submit" disabled={createMutation.isPending}
              className="md:col-span-3 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 cursor-pointer">
              {createMutation.isPending ? 'Đang tạo...' : 'Tạo lớp'}
            </button>
          </form>
        </div>
      )}

      {/* Register Student */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold mb-4">Đăng ký học sinh vào lớp</h2>
        <form
          onSubmit={(e) => { e.preventDefault(); registerMutation.mutate(regForm); }}
          className="flex gap-4 items-end flex-wrap"
        >
          <select value={regForm.classId}
            onChange={(e) => setRegForm({ ...regForm, classId: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[200px]" required>
            <option value={0} disabled>Chọn lớp</option>
            {classes.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name} ({DAY_LABELS[c.day_of_week]} {c.time_slot})</option>
            ))}
          </select>
          <select value={regForm.studentId}
            onChange={(e) => setRegForm({ ...regForm, studentId: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 min-w-[200px]" required>
            <option value={0} disabled>Chọn học sinh</option>
            {students.map((s: any) => (
              <option key={s.id} value={s.id}>{s.name} (Lớp {s.current_grade})</option>
            ))}
          </select>
          <button type="submit" disabled={registerMutation.isPending}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 cursor-pointer">
            {registerMutation.isPending ? 'Đang xử lý...' : 'Đăng ký'}
          </button>
        </form>
      </div>

      {/* Weekly Schedule Table */}
      <div className="grid grid-cols-7 gap-2">
        {DAYS.map((day) => (
          <div key={day} className="bg-white rounded-xl border border-gray-200 overflow-hidden min-h-[200px]">
            <div className="bg-indigo-600 text-white text-center py-2 text-sm font-semibold">
              {DAY_LABELS[day]}
            </div>
            <div className="p-2 space-y-2">
              {classesByDay[day]?.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">Trống</p>
              ) : (
                classesByDay[day]?.map((c: any) => (
                  <div key={c.id} className="bg-gray-50 rounded-lg p-2 text-xs border border-gray-100">
                    <p className="font-semibold text-indigo-700">{c.name}</p>
                    <p className="text-gray-500">⏰ {c.time_slot}</p>
                    <p className="text-gray-500">👨‍🏫 {c.teacher_name}</p>
                    <p className="text-gray-500">👥 {c.registrations?.length ?? 0}/{c.max_students}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Registrations List */}
      {registrations.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mt-6">
          <h2 className="text-lg font-semibold p-4 border-b border-gray-100">Danh sách đăng ký</h2>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">ID</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Học sinh</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Lớp</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500">Ngày ĐK</th>
                <th className="text-left px-4 py-2 text-sm font-medium text-gray-500"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {registrations.map((r: any) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{r.id}</td>
                  <td className="px-4 py-3 text-sm">{r.student?.name}</td>
                  <td className="px-4 py-3 text-sm">{r.classEntity?.name}</td>
                  <td className="px-4 py-3 text-sm">{new Date(r.registered_at).toLocaleDateString('vi')}</td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      onClick={() => cancelMutation.mutate(r.id)}
                      disabled={cancelMutation.isPending}
                      className="text-red-600 hover:text-red-800 text-xs cursor-pointer"
                    >
                      Hủy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
