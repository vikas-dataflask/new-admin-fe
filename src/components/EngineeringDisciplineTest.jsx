import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, Zap, Wrench, Droplets, Flame } from 'lucide-react';

const EngineeringDisciplineTest = () => {
  const { engineeringDisciplines, createEngineeringDiscipline, updateEngineeringDiscipline, deleteEngineeringDiscipline, loading } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingItem, setEditingItem] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await updateEngineeringDiscipline(editingItem._id, formData);
        setEditingItem(null);
      } else {
        await createEngineeringDiscipline(formData);
      }
      setFormData({ name: '', description: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving discipline:', error);
    }
  };

  const handleEdit = (discipline) => {
    setEditingItem(discipline);
    setFormData({ name: discipline.name, description: discipline.description || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this discipline?')) {
      try {
        await deleteEngineeringDiscipline(id);
      } catch (error) {
        console.error('Error deleting discipline:', error);
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({ name: '', description: '' });
  };

  const getDisciplineIcon = (name) => {
    const disciplineName = name.toLowerCase();
    if (disciplineName.includes('electrical')) return <Zap className="w-5 h-5" />;
    if (disciplineName.includes('mechanical')) return <Wrench className="w-5 h-5" />;
    if (disciplineName.includes('plumbing')) return <Droplets className="w-5 h-5" />;
    if (disciplineName.includes('fire')) return <Flame className="w-5 h-5" />;
    return <Wrench className="w-5 h-5" />;
  };

  const filteredDisciplines = engineeringDisciplines.filter(discipline =>
    discipline.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    discipline.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sampleDisciplines = [
    'Electrical',
    'HVAC',
    'Fire Fighting',
    'Plumbing',
    'Mechanical',
    'Structural',
    'Civil',
    'Architectural',
    'Telecommunications',
    'Security Systems'
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Engineering Discipline Test</h2>
      <p className="text-gray-600 mb-6">
        Test the Engineering Discipline form with custom discipline names.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Test Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Test Custom Discipline Creation</h3>
          
          {showForm ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discipline Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Mechanical, Structural, Telecommunications"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter description"
                  rows={3}
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : (editingItem ? 'Update' : 'Create')}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <button
                onClick={() => setShowForm(true)}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Discipline
              </button>
              
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Sample Discipline Names</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  {sampleDisciplines.map((discipline, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span>•</span>
                      <span>{discipline}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Current Disciplines */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Disciplines</h3>
          
          {/* Search */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search disciplines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Disciplines List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredDisciplines.map((discipline) => (
              <div key={discipline._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  {getDisciplineIcon(discipline.name)}
                  <div>
                    <div className="font-medium text-gray-900">{discipline.name}</div>
                    {discipline.description && (
                      <div className="text-sm text-gray-600">{discipline.description}</div>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(discipline)}
                    className="text-blue-600 hover:text-blue-900 p-1"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(discipline._id)}
                    className="text-red-600 hover:text-red-900 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            
            {filteredDisciplines.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? 'No disciplines found matching your search.' : 'No disciplines found.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Test Instructions */}
      <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Test Instructions</h3>
        <div className="text-sm text-yellow-800 space-y-2">
          <div><strong>1. Custom Discipline Creation:</strong> Click "Add Custom Discipline" and enter a custom discipline name</div>
          <div><strong>2. Form Validation:</strong> Try submitting without a name to test required field validation</div>
          <div><strong>3. Duplicate Prevention:</strong> Try creating a discipline with the same name to test uniqueness</div>
          <div><strong>4. Edit Functionality:</strong> Click the edit icon to modify existing disciplines</div>
          <div><strong>5. Search Functionality:</strong> Use the search box to filter disciplines</div>
          <div><strong>6. Navigation:</strong> <Link to="/engineering-disciplines" className="text-blue-600 hover:underline">Go to main Engineering Disciplines page</Link></div>
        </div>
      </div>
    </div>
  );
};

export default EngineeringDisciplineTest; 