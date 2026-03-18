
export type NavigationItem = 'dashboard' | 'communication' | 'tickets' | 'insights' | 'settings';

interface LeftNavigationProps {
  selectedItem: NavigationItem;
  onSelectItem: (item: NavigationItem) => void;
  onLogout: () => void;
}

export default function LeftNavigation({ selectedItem, onSelectItem, onLogout }: LeftNavigationProps) {
  const menuItems = [
    {
      id: 'dashboard' as NavigationItem,
      label: 'Dashboard',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"/>
          <rect x="14" y="3" width="7" height="7"/>
          <rect x="14" y="14" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/>
        </svg>
      )
    },
    {
      id: 'tickets' as NavigationItem,
      label: 'Tickets',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 7a2 2 0 0 1 2-2h12l2 4-2 4H6a2 2 0 0 1-2-2z"/>
          <path d="M10 9h4"/>
          <path d="M10 13h2"/>
        </svg>
      )
    },
    {
      id: 'communication' as NavigationItem,
      label: 'Communication',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      )
    },
    {
      id: 'insights' as NavigationItem,
      label: 'Insights',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="20" x2="18" y2="10"/>
          <line x1="12" y1="20" x2="12" y2="4"/>
          <line x1="6" y1="20" x2="6" y2="14"/>
        </svg>
      )
    },
    {
      id: 'settings' as NavigationItem,
      label: 'Settings',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24"/>
        </svg>
      )
    }
  ];

  return (
    <nav className="bg-slate-900 text-slate-100 flex flex-col gap-4 p-4 h-screen sticky top-0 overflow-y-auto" role="navigation" aria-label="Main navigation">
      <div className="flex items-center gap-2 mb-2 px-2">
        <div className="p-2 bg-slate-800 rounded-lg">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <span className="text-lg font-semibold">TickMaster</span>
      </div>
      <div className="flex flex-col gap-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
              selectedItem === item.id
                ? 'bg-slate-800 text-white shadow-inner'
                : 'text-slate-200 hover:bg-slate-800/70'
            }`}
            onClick={() => onSelectItem(item.id)}
            aria-label={item.label}
            aria-current={selectedItem === item.id ? 'page' : undefined}
            tabIndex={0}
          >
            <span className="text-slate-300">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </div>
      <div className="mt-auto pt-4 border-t border-slate-800">
        <button
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-200 hover:bg-red-500/10 transition"
          onClick={onLogout}
          aria-label="Logout"
          tabIndex={0}
        >
          <span className="text-red-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </span>
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
}

