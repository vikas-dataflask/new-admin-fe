import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import DynamicForm from './DynamicForm';

const BuildingTypes = () => {
  const { buildingTypes, buildingCategories, createBuildingType, updateBuildingType, deleteBuildingType, loading } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(new Set());

  const fields = [
    {
      name: 'name',
      label: 'Building Type Name',
      type: 'text',
      required: true,
      placeholder: 'Enter building type name'
    },
    {
      name: 'category_id',
      label: 'Category',
      type: 'select',
      required: true,
      options: buildingCategories.map(cat => ({
        value: cat._id,
        label: cat.name
      }))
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
      await updateBuildingType(editingItem._id, data);
    } else {
      await createBuildingType(data);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this building type?')) {
      await deleteBuildingType(id);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const toggleCategory = (categoryId) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Building Types</h1>
          <p className="text-gray-600">Manage building types grouped by categories</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>Add Building Type</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search building types..."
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

      {/* Hierarchical Display */}
      {!loading && (
        <div className="space-y-4">
          {buildingTypes.map((categoryGroup) => {
            const isExpanded = expandedCategories.has(categoryGroup.category._id);
            const categoryMatchesSearch = categoryGroup.category.name.toLowerCase().includes(searchTerm.toLowerCase());
            const buildingTypesMatchSearch = categoryGroup.building_types.some(type =>
              type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              type.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );

            // Skip category if no search match
            if (searchTerm && !categoryMatchesSearch && !buildingTypesMatchSearch) {
              return null;
            }

            return (
              <div key={categoryGroup.category._id} className="card">
                {/* Category Header */}
                <div 
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 border-b border-gray-200"
                  onClick={() => toggleCategory(categoryGroup.category._id)}
                >
                  <div className="flex items-center space-x-3">
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {categoryGroup.category.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {categoryGroup.building_types.length} building type{categoryGroup.building_types.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {categoryGroup.category.description}
                  </div>
                </div>

                {/* Building Types List */}
                {isExpanded && (
                  <div className="p-4">
                    <div className="grid gap-4">
                      {categoryGroup.building_types
                        .filter(type => 
                          !searchTerm || 
                          type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          type.description?.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map((type) => (
                          <div key={type._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{type.name}</h4>
                              <p className="text-sm text-gray-600 mt-1">
                                {type.description || 'No description'}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(type);
                                }}
                                className="text-primary-600 hover:text-primary-900 transition-colors p-1"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(type._id);
                                }}
                                className="text-red-600 hover:text-red-900 transition-colors p-1"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                    
                    {categoryGroup.building_types.filter(type => 
                      !searchTerm || 
                      type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      type.description?.toLowerCase().includes(searchTerm.toLowerCase())
                    ).length === 0 && (
                      <div className="text-center py-4">
                        <p className="text-gray-500">
                          {searchTerm ? 'No building types found matching your search in this category.' : 'No building types in this category.'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {buildingTypes.length === 0 && (
            <div className="card">
              <div className="text-center py-8">
                <p className="text-gray-500">
                  {searchTerm ? 'No building types found matching your search.' : 'No building types found.'}
                </p>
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
        title="Building Type"
        fields={fields}
        loading={loading}
      />
    </div>
  );
};

export default BuildingTypes; 