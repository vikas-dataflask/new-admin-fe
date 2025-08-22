import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import DynamicForm from './DynamicForm';

const EngineeringDisciplines = () => {
  const { engineeringDisciplines, createEngineeringDiscipline, updateEngineeringDiscipline, deleteEngineeringDiscipline, loading } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fields = [
    {
      name: 'name',
      label: 'Discipline Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., Electrical, HVAC, Fire Fighting, Plumbing, Mechanical, Structural'
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      required: false,
      placeholder: 'Enter description'
    }
  ];

  const handleSubmit = async (data) => {
    if (editingItem) {
      await updateEngineeringDiscipline(editingItem._id, data);
    } else {
      await createEngineeringDiscipline(data);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this engineering discipline?')) {
      await deleteEngineeringDiscipline(id);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const filteredDisciplines = engineeringDisciplines.filter(discipline =>
    discipline.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    discipline.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Engineering Disciplines</h1>
          <p className="text-gray-600">Manage engineering disciplines and add custom disciplines as needed</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>Add Discipline</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search disciplines..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Disciplines List */}
      {!loading && (
        <div className="grid gap-4">
          {filteredDisciplines.map((discipline) => (
            <div key={discipline._id} className="card">
              <div className="flex items-center justify-between p-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{discipline.name}</h3>
                  <p className="text-gray-600 mt-1">
                    {discipline.description || 'No description'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(discipline)}
                    className="text-primary-600 hover:text-primary-900 transition-colors p-1"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(discipline._id)}
                    className="text-red-600 hover:text-red-900 transition-colors p-1"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredDisciplines.length === 0 && (
            <div className="card">
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {searchTerm ? 'No disciplines found matching your search.' : 'No engineering disciplines found.'}
                </p>
                {!searchTerm && (
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="mt-4 btn btn-primary"
                  >
                    Add First Discipline
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={editingItem}
        title="Engineering Discipline"
        fields={fields}
        loading={loading}
      />
    </div>
  );
};

export default EngineeringDisciplines; 