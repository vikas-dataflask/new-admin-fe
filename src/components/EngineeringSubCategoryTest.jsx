import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Search, Zap, Wrench, Droplets, Flame, Wind } from 'lucide-react';

const EngineeringSubCategoryTest = () => {
  const { engineeringDisciplines, engineeringSubCategoriesFlat, createEngineeringSubCategory, updateEngineeringSubCategory, deleteEngineeringSubCategory, loading } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    discipline_id: '', 
    name: '', 
    description: '', 
    is_active: true 
  });
  const [editingItem, setEditingItem] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Clean up the data
      const cleanedData = { ...formData };
      if (cleanedData.description === '') {
        delete cleanedData.description;
      }
      if (cleanedData.is_active === '') {
        delete cleanedData.is_active;
      }
      
      console.log('Submitting data:', cleanedData);
      
      if (editingItem) {
        await updateEngineeringSubCategory(editingItem._id, cleanedData);
        setEditingItem(null);
      } else {
        await createEngineeringSubCategory(cleanedData);
      }
      setFormData({ discipline_id: '', name: '', description: '', is_active: true });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving subcategory:', error);
    }
  };

  const handleEdit = (subcategory) => {
    setEditingItem(subcategory);
    setFormData({ 
      discipline_id: subcategory.discipline_id._id, 
      name: subcategory.name, 
      description: subcategory.description || '', 
      is_active: subcategory.is_active !== false 
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this subcategory?')) {
      try {
        await deleteEngineeringSubCategory(id);
      } catch (error) {
        console.error('Error deleting subcategory:', error);
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({ discipline_id: '', name: '', description: '', is_active: true });
  };

  const getDisciplineIcon = (name) => {
    const disciplineName = name.toLowerCase();
    if (disciplineName.includes('electrical')) return <Zap className="w-5 h-5" />;
    if (disciplineName.includes('mechanical')) return <Wrench className="w-5 h-5" />;
    if (disciplineName.includes('plumbing')) return <Droplets className="w-5 h-5" />;
    if (disciplineName.includes('fire')) return <Flame className="w-5 h-5" />;
    if (disciplineName.includes('hvac')) return <Wind className="w-5 h-5" />;
    return <Wrench className="w-5 h-5" />;
  };

  const filteredSubCategories = engineeringSubCategoriesFlat.filter(subCategory =>
    subCategory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subCategory.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subCategory.discipline_id?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sampleSubCategories = [
    { name: 'LIGHTING', discipline: 'Electrical', description: 'Lighting systems and fixtures' },
    { name: 'POWER', discipline: 'Electrical', description: 'Power distribution systems' },
    { name: 'CHILLED WATER SYSTEM', discipline: 'HVAC', description: 'Chilled water distribution' },
    { name: 'FIRE DETECTION', discipline: 'Fire Fighting', description: 'Fire detection systems' },
    { name: 'WATER SUPPLY', discipline: 'Plumbing', description: 'Water supply systems' },
    { name: 'VENTILATION', discipline: 'HVAC', description: 'Ventilation systems' }
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Engineering SubCategory Test</h2>
      <p className="text-gray-600 mb-6">
        Test the Engineering SubCategory form functionality.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Test Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Test SubCategory Creation</h3>
          
          {showForm ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Engineering Discipline *
                </label>
                <select
                  value={formData.discipline_id}
                  onChange={(e) => setFormData({ ...formData, discipline_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Discipline</option>
                  {engineeringDisciplines.map(discipline => (
                    <option key={discipline._id} value={discipline._id}>
                      {discipline.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SubCategory Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., LIGHTING, POWER, CHILLED WATER SYSTEM"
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
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Active Status
                </label>
                <select
                  value={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'true' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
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
                Add SubCategory
              </button>
              
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Sample SubCategory Names</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  {sampleSubCategories.map((subCategory, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span>•</span>
                      <span className="font-medium">{subCategory.name}</span>
                      <span className="text-gray-600">({subCategory.discipline})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Current SubCategories */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Current SubCategories</h3>
          
          {/* Search */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search subcategories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* SubCategories List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredSubCategories.map((subCategory) => (
              <div key={subCategory._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  {getDisciplineIcon(subCategory.discipline_id?.name)}
                  <div>
                    <div className="font-medium text-gray-900">{subCategory.name}</div>
                    <div className="text-sm text-gray-600">{subCategory.discipline_id?.name}</div>
                    {subCategory.description && (
                      <div className="text-sm text-gray-500">{subCategory.description}</div>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(subCategory)}
                    className="text-blue-600 hover:text-blue-900 p-1"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(subCategory._id)}
                    className="text-red-600 hover:text-red-900 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            
            {filteredSubCategories.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? 'No subcategories found matching your search.' : 'No subcategories found.'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Test Instructions */}
      <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Test Instructions</h3>
        <div className="text-sm text-yellow-800 space-y-2">
          <div><strong>1. SubCategory Creation:</strong> Click "Add SubCategory" and fill in the form</div>
          <div><strong>2. Form Validation:</strong> Try submitting without required fields to test validation</div>
          <div><strong>3. Discipline Selection:</strong> Test selecting different engineering disciplines</div>
          <div><strong>4. Edit Functionality:</strong> Click the edit icon to modify existing subcategories</div>
          <div><strong>5. Search Functionality:</strong> Use the search box to filter subcategories</div>
          <div><strong>6. Navigation:</strong> <Link to="/engineering-subcategories" className="text-blue-600 hover:underline">Go to main Engineering SubCategories page</Link></div>
        </div>
      </div>
    </div>
  );
};

export default EngineeringSubCategoryTest; 