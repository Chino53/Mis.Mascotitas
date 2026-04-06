import React, { useState } from 'react';
import { Plus, Trash2, PawPrint } from 'lucide-react';
import { Pet } from '../types';

interface MyPetsProps {
  pets: Pet[];
  onAddPet: (pet: Omit<Pet, 'id'>) => void;
  onDeletePet: (id: string) => void;
}

const MyPets: React.FC<MyPetsProps> = ({ pets, onAddPet, onDeletePet }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPet, setNewPet] = useState<Omit<Pet, 'id'>>({
    name: '',
    birthDate: '',
    gender: 'Masculino',
    species: '',
    breed: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddPet(newPet);
    setNewPet({ name: '', birthDate: '', gender: 'Masculino', species: '', breed: '' });
    setShowAddForm(false);
  };

  return (
    <div className="max-w-4xl mx-auto pb-20 md:pb-0">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mis Mascotitas</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full font-bold transition-colors"
        >
          <Plus size={20} />
          <span>Agregar Mascota</span>
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 rounded-xl p-6 mb-8 shadow-sm transition-colors">
          <h3 className="text-lg font-bold mb-4 dark:text-white">Nueva Mascota</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre</label>
              <input
                type="text"
                required
                value={newPet.name}
                onChange={(e) => setNewPet({ ...newPet, name: e.target.value })}
                className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Especie</label>
              <input
                type="text"
                required
                placeholder="Ej: Perro, Gato..."
                value={newPet.species}
                onChange={(e) => setNewPet({ ...newPet, species: e.target.value })}
                className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Raza</label>
              <input
                type="text"
                required
                value={newPet.breed}
                onChange={(e) => setNewPet({ ...newPet, breed: e.target.value })}
                className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha de Nacimiento</label>
              <input
                type="date"
                required
                value={newPet.birthDate}
                onChange={(e) => setNewPet({ ...newPet, birthDate: e.target.value })}
                className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Género</label>
              <select
                value={newPet.gender}
                onChange={(e) => setNewPet({ ...newPet, gender: e.target.value as any })}
                className="w-full border border-gray-300 dark:border-gray-700 bg-transparent dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:outline-none"
              >
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-500 dark:text-gray-400 font-bold hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-orange-500 text-white px-6 py-2 rounded-lg font-bold hover:bg-orange-600"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pets.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 transition-colors">
            <PawPrint className="mx-auto text-gray-300 dark:text-gray-700 mb-4" size={48} />
            <p className="text-gray-500 dark:text-gray-400 font-medium">Aún no has agregado ninguna mascota.</p>
          </div>
        ) : (
          pets.map((pet) => (
            <div key={pet.id} className="bg-white dark:bg-gray-900 border border-orange-100 dark:border-gray-800 rounded-xl p-4 relative group hover:shadow-md transition-all">
              <button
                onClick={() => onDeletePet(pet.id)}
                className="absolute top-2 right-2 p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                  <PawPrint className="text-orange-500" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">{pet.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{pet.species} • {pet.breed}</p>
                </div>
              </div>
              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                <p><span className="font-medium">Género:</span> {pet.gender}</p>
                <p><span className="font-medium">Nacimiento:</span> {new Date(pet.birthDate).toLocaleDateString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyPets;
