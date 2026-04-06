import React from 'react';
import { Home, User, PawPrint, Stethoscope, Heart, Search, LogIn, LogOut, Settings } from 'lucide-react';
import { Tab } from '../types';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isLoggedIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isLoggedIn, onLogin }) => {
  const mainMenuItems = [
    { id: 'Inicio', icon: Home, label: 'Inicio' },
    { id: 'Veterinarias', icon: Stethoscope, label: 'Veterinarias' },
    { id: 'Adopción', icon: Heart, label: 'Adopción' },
    { id: 'Desaparecidos', icon: Search, label: 'Desaparecidos' },
  ] as const;

  const userMenuItems = [
    { id: 'Mis Mascotas', icon: PawPrint, label: 'Mis Mascotas' },
    { id: 'Perfil', icon: User, label: 'Perfil' },
  ] as const;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 border-r border-orange-100 p-4 bg-white dark:bg-gray-900 dark:border-gray-800 transition-colors">
        <div className="flex items-center gap-2 mb-8 px-4 cursor-pointer" onClick={() => setActiveTab('Inicio')}>
          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
            <PawPrint className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Mis Mascotitas</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {mainMenuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-full transition-colors text-lg ${
                activeTab === item.id
                  ? 'bg-orange-50 font-bold text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
                  : 'hover:bg-gray-100 text-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
              }`}
            >
              <item.icon size={24} />
              <span>{item.label}</span>
            </button>
          ))}

          {isLoggedIn && (
            <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
              {userMenuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as Tab)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-full transition-colors text-lg ${
                    activeTab === item.id
                      ? 'bg-orange-50 font-bold text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
                      : 'hover:bg-gray-100 text-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  <item.icon size={24} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </nav>

        {!isLoggedIn && (
          <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={onLogin}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-full bg-orange-500 hover:bg-orange-600 text-white transition-colors text-lg font-bold"
            >
              <LogIn size={24} />
              <span>Iniciar Sesión</span>
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex justify-around items-center h-16 z-50 transition-colors">
        {mainMenuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as Tab)}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === item.id ? 'text-orange-600' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            <item.icon size={20} />
            <span className="text-[10px] mt-1">{item.label}</span>
          </button>
        ))}
        {isLoggedIn && (
          <>
            <button
              onClick={() => setActiveTab('Mis Mascotas')}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                activeTab === 'Mis Mascotas' ? 'text-orange-600' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <PawPrint size={20} />
              <span className="text-[10px] mt-1">Mascotas</span>
            </button>
            <button
              onClick={() => setActiveTab('Perfil')}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                activeTab === 'Perfil' ? 'text-orange-600' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <User size={20} />
              <span className="text-[10px] mt-1">Perfil</span>
            </button>
          </>
        )}
      </nav>
    </>
  );
};

export default Sidebar;
