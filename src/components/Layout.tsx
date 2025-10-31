import { Outlet, Link, useLocation } from 'react-router-dom';
import { Briefcase, Users, Trello, Sparkles } from 'lucide-react';
import clsx from 'clsx';

const navigation = [
  { name: 'Jobs', href: '/jobs', icon: Briefcase },
  { name: 'Candidates', href: '/candidates', icon: Users },
  { name: 'Kanban', href: '/kanban', icon: Trello },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen">
      <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center group">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
                  <Sparkles className="h-8 w-8 text-primary-600 relative z-10" />
                </div>
                <span className="ml-3 text-2xl font-bold bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
                  TalentFlow
                </span>
              </div>
              <div className="hidden sm:ml-10 sm:flex sm:space-x-2">
                {navigation.map((item) => {
                  const isActive = location.pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={clsx(
                        'inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 relative',
                        isActive
                          ? 'bg-gradient-to-r from-primary-500 to-indigo-500 text-white shadow-lg shadow-primary-500/30'
                          : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50/50'
                      )}
                    >
                      <item.icon className={clsx(
                        'h-4 w-4 mr-2 transition-transform duration-200',
                        isActive ? 'scale-110' : 'group-hover:scale-110'
                      )} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}

