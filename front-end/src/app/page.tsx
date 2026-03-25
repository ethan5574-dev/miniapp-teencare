'use client';

import { useQuery } from '@tanstack/react-query';
import { getParents, getStudents, getClasses, getSubscriptions } from '@/fetching/api';

export default function Dashboard() {
  const parents = useQuery({ queryKey: ['parents'], queryFn: getParents });
  const students = useQuery({ queryKey: ['students'], queryFn: getStudents });
  const classes = useQuery({ queryKey: ['classes'], queryFn: () => getClasses() });
  const subs = useQuery({ queryKey: ['subscriptions'], queryFn: getSubscriptions });

  const stats = [
    { label: 'Phụ huynh', value: parents.data?.data?.length ?? 0, icon: '👨‍👩‍👧', color: 'bg-blue-50 text-blue-700' },
    { label: 'Học sinh', value: students.data?.data?.length ?? 0, icon: '🎒', color: 'bg-green-50 text-green-700' },
    { label: 'Lớp học', value: classes.data?.data?.length ?? 0, icon: '📚', color: 'bg-purple-50 text-purple-700' },
    { label: 'Gói học', value: subs.data?.data?.length ?? 0, icon: '📋', color: 'bg-amber-50 text-amber-700' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div key={s.label} className={`${s.color} rounded-xl p-6 border border-gray-100`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium opacity-75">{s.label}</p>
                <p className="text-3xl font-bold mt-1">{s.value}</p>
              </div>
              <span className="text-3xl">{s.icon}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
