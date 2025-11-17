import { Link, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  DocumentTextIcon,
  ChartBarIcon,
  MegaphoneIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: HomeIcon },
  { path: '/admin/landing-pages', label: 'Landing Pages', icon: DocumentTextIcon },
  { path: '/admin/market', label: 'Market Research', icon: ChartBarIcon },
  { path: '/admin/ads', label: 'Ads', icon: MegaphoneIcon },
  { path: '/admin/leads', label: 'Leads', icon: UserGroupIcon },
  { path: '/admin/clients', label: 'Clients', icon: BuildingOfficeIcon },
  { path: '/admin/settings', label: 'Settings', icon: Cog6ToothIcon },
];

export function LeftNav() {
  const location = useLocation();

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900">Nexylo</h1>
      </div>
      <nav className="p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 rounded-md transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

