import React, { useState } from 'react';
import { User, Settings, Trash2, Lock, LogOut, Sun, Moon } from 'lucide-react';
import { User as UserType } from '../types';

interface ProfileFormProps {
  user: UserType;
  onUpdate: (data: Partial<UserType>) => void;
  onDeleteAccount: () => void;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({ user, onUpdate, onDeleteAccount, onLogout, theme, onThemeChange }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    lastName: user.lastName,
    birthDate: user.birthDate,
    gender: user.gender,
  });
  const [showSettings, setShowSettings] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
    alert('Perfil actualizado con éxito');
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <div className="bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 rounded-xl overflow-hidden mb-6 transition-colors">
        <div className="h-32 bg-gradient-to-r from-orange-400 to-orange-600"></div>
        <div className="px-6 pb-6">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-900 bg-gray-200 overflow-hidden">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-full border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <Settings size={20} className="text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {!showSettings ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Apellido</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha de Nacimiento</label>
                <input
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Género</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="Masculino"
                      checked={formData.gender === 'Masculino'}
                      onChange={() => setFormData({ ...formData, gender: 'Masculino' })}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500"
                    />
                    <span className="text-gray-700 dark:text-gray-300">Masculino</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value="Femenino"
                      checked={formData.gender === 'Femenino'}
                      onChange={() => setFormData({ ...formData, gender: 'Femenino' })}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500"
                    />
                    <span className="text-gray-700 dark:text-gray-300">Femenino</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition-colors"
              >
                Guardar Cambios
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Lock size={20} /> Configuración de Seguridad
              </h3>
              
              <div className="space-y-4">
                <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                  <span className="block font-medium text-gray-700 dark:text-gray-300 mb-3">Modo de Visualización</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onThemeChange('light')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-colors ${theme === 'light' ? 'bg-orange-500 text-white border-orange-500' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                    >
                      <Sun size={18} />
                      <span className="text-sm font-bold">Claro</span>
                    </button>
                    <button 
                      onClick={() => onThemeChange('dark')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-colors ${theme === 'dark' ? 'bg-orange-500 text-white border-orange-500' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                    >
                      <Moon size={18} />
                      <span className="text-sm font-bold">Oscuro</span>
                    </button>
                  </div>
                </div>

                <button className="w-full flex items-center justify-between p-4 border border-gray-200 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Cambiar Contraseña</span>
                  <Lock size={18} className="text-gray-400" />
                </button>

                <button 
                  onClick={onLogout}
                  className="w-full flex items-center justify-between p-4 border border-gray-200 dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
                >
                  <span className="font-medium text-gray-700 dark:text-gray-300">Cerrar Sesión</span>
                  <LogOut size={18} className="text-gray-400 group-hover:text-orange-500" />
                </button>
                
                <button 
                  onClick={() => {
                    if (confirm('¿Estás seguro de que deseas dar de baja tu cuenta? Esta acción no se puede deshacer.')) {
                      onDeleteAccount();
                    }
                  }}
                  className="w-full flex items-center justify-between p-4 border border-red-100 dark:border-red-900/30 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors group"
                >
                  <span className="font-medium text-red-600">Dar de baja cuenta</span>
                  <Trash2 size={18} className="text-red-400 group-hover:text-red-600" />
                </button>
              </div>

              <button
                onClick={() => setShowSettings(false)}
                className="w-full text-gray-500 dark:text-gray-400 font-medium py-2 hover:underline"
              >
                Volver al perfil
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileForm;
