'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { seedData } from '@/fetching/api';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/parents', label: 'Phụ huynh', icon: '👨‍👩‍👧' },
  { href: '/students', label: 'Học sinh', icon: '🎒' },
  { href: '/classes', label: 'Lớp học', icon: '📚' },
  { href: '/subscriptions', label: 'Gói học', icon: '📋' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const seedMutation = useMutation({
    mutationFn: seedData,
    onSuccess: (data) => toast.success(data?.data?.message || 'Seeded!'),
    onError: (err: any) =>
      toast.error(err?.response?.data?.message || 'Seed failed'),
  });

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-xl font-bold text-indigo-600">🏫 TeenCare</h1>
        <p className="text-xs text-gray-400 mt-1">Quản lý học sinh</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={() => seedMutation.mutate()}
          disabled={seedMutation.isPending}
          className="w-full px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {seedMutation.isPending ? 'Đang seed...' : '🌱 Seed dữ liệu mẫu'}
        </button>
      </div>
    </aside>
  );
}
