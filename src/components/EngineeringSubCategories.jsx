import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  ChevronDown, 
  ChevronRight, 
  Building2, 
  Layers, 
  Home,
  Zap,
  Lightbulb,
  Droplets,
  Flame,
  Wind,
  Wrench,
  Settings,
  Upload,
  Download,
  Filter,
  MoreVertical,
  Eye,
  Grid,
  List,
  CheckSquare,
  Square,
  Calculator,
  Package
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { engineeringDisciplineAPI, engineeringSubCategoryAPI } from '../services/api';
import DynamicForm from './DynamicForm';
import toast from 'react-hot-toast';

const EngineeringSubCategories = () => {
  const { engineeringDisciplines, engineeringSubCategoriesFlat, createEngineeringSubCategory, updateEngineeringSubCategory, deleteEngineeringSubCategory, loading } = useData();
  
  // State for cascading dropdowns
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [subCategoriesForDiscipline, setSubCategoriesForDiscipline] = useState([]);
  
  // State for form and UI
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDisciplines, setExpandedDisciplines] = useState(new Set());
  const [loadingSubCategories, setLoadingSubCategories] = useState(false);
  const [activeTab, setActiveTab] = useState('by-discipline');
  const [viewMode, setViewMode] = useState('accordion'); // 'accordion' or 'table'
  const [showInactive, setShowInactive] = useState(true);
  
  // Auto-fill state
  const [autoFilledDiscipline, setAutoFilledDiscipline] = useState(null);
  const [isAutoFillMode, setIsAutoFillMode] = useState(false);

  // Form fields with auto-fill support
  const fields = [
    {
      name: 'discipline_id',
      label: 'Engineering Discipline',
      type: isAutoFillMode ? 'text' : 'select',
      required: true,
      value: isAutoFillMode ? autoFilledDiscipline?.name : undefined,
      disabled: isAutoFillMode,
      options: isAutoFillMode ? [] : engineeringDisciplines.map(discipline => ({
        value: discipline._id,
        label: discipline.name
      })),
      info: isAutoFillMode ? 'Auto-selected based on previous selection' : undefined
    },
    {
      name: 'name',
      label: 'SubCategory Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., LIGHTING, POWER, CHILLED WATER SYSTEM'
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      required: false,
      placeholder: 'Enter description'
    },
    {
      name: 'is_active',
      label: 'Active Status',
      type: 'select',
      required: false,
      options: [
        { value: '', label: 'Select Status' },
        { value: true, label: 'Active' },
        { value: false, label: 'Inactive' }
      ]
    }
  ];

  // Load subcategories when discipline changes
  useEffect(() => {
    if (selectedDiscipline) {
      loadSubCategoriesForDiscipline(selectedDiscipline);
    } else {
      setSubCategoriesForDiscipline([]);
    }
  }, [selectedDiscipline]);

  const loadSubCategoriesForDiscipline = async (disciplineId) => {
    setLoadingSubCategories(true);
    try {
      const response = await engineeringSubCategoryAPI.getByDiscipline(disciplineId);
      setSubCategoriesForDiscipline(response.data || []);
    } catch (error) {
      toast.error('Failed to load subcategories for this discipline');
      console.error('Error loading subcategories:', error);
    } finally {
      setLoadingSubCategories(false);
    }
  };

  const handleDisciplineChange = (e) => {
    setSelectedDiscipline(e.target.value);
  };

  const handleSubmit = async (data) => {
    console.log('Form submitted with data:', data);
    console.log('Auto-fill mode:', isAutoFillMode);
    console.log('Auto-filled discipline:', autoFilledDiscipline);
    
    // Clean up the data - remove empty strings for optional fields
    const cleanedData = { ...data };
    
    // Remove empty strings for optional fields
    if (cleanedData.description === '') {
      delete cleanedData.description;
    }
    if (cleanedData.is_active === '') {
      delete cleanedData.is_active;
    }
    
    // Ensure correct ID is used in auto-fill mode
    const submitData = { ...cleanedData };
    
    if (isAutoFillMode) {
      submitData.discipline_id = autoFilledDiscipline._id;
      console.log('Using auto-filled discipline ID:', submitData.discipline_id);
    }
    
    console.log('Final submit data:', submitData);
    
    if (editingItem) {
      await updateEngineeringSubCategory(editingItem._id, submitData);
      toast.success('SubCategory updated successfully!');
    } else {
      await createEngineeringSubCategory(submitData);
      toast.success('SubCategory created successfully!');
    }
    // Refresh subcategories for the current discipline
    if (selectedDiscipline) {
      await loadSubCategoriesForDiscipline(selectedDiscipline);
    }
    handleCloseForm();
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this engineering subcategory?')) {
      await deleteEngineeringSubCategory(id);
      toast.success('SubCategory deleted successfully!');
      // Refresh subcategories for the current discipline
      if (selectedDiscipline) {
        await loadSubCategoriesForDiscipline(selectedDiscipline);
      }
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    // Don't reset auto-fill mode when closing form to maintain context
  };

  const handleAddSubCategory = () => {
    // Check if we have a current selection context
    if (selectedDiscipline) {
      const discipline = engineeringDisciplines.find(d => d._id === selectedDiscipline);
      
      if (discipline) {
        // Set up auto-fill mode from current selection
        setAutoFilledDiscipline(discipline);
        setIsAutoFillMode(true);
        
        console.log('Auto-fill mode activated from current selection:', {
          discipline: discipline.name
        });
      }
    } else {
      // No current selection, use normal mode
      setIsAutoFillMode(false);
      setAutoFilledDiscipline(null);
    }
    
    setIsFormOpen(true);
  };

  const toggleDiscipline = (disciplineId) => {
    const newExpanded = new Set(expandedDisciplines);
    if (newExpanded.has(disciplineId)) {
      newExpanded.delete(disciplineId);
    } else {
      newExpanded.add(disciplineId);
    }
    setExpandedDisciplines(newExpanded);
  };

  const getDisciplineIcon = (disciplineName) => {
    const name = disciplineName.toLowerCase();
    if (name.includes('electrical')) return <Zap className="w-5 h-5" />;
    if (name.includes('mechanical')) return <Wrench className="w-5 h-5" />;
    if (name.includes('plumbing')) return <Droplets className="w-5 h-5" />;
    if (name.includes('fire')) return <Flame className="w-5 h-5" />;
    if (name.includes('hvac')) return <Wind className="w-5 h-5" />;
    return <Building2 className="w-5 h-5" />;
  };

  const getSubCategoryIcon = (subCategoryName) => {
    const name = subCategoryName.toLowerCase();
    if (name.includes('lighting') || name.includes('light')) return <Lightbulb className="w-4 h-4" />;
    if (name.includes('power') || name.includes('electrical')) return <Zap className="w-4 h-4" />;
    if (name.includes('water') || name.includes('plumbing')) return <Droplets className="w-4 h-4" />;
    if (name.includes('fire')) return <Flame className="w-4 h-4" />;
    if (name.includes('hvac') || name.includes('air')) return <Wind className="w-4 h-4" />;
    if (name.includes('equipment') || name.includes('system')) return <Settings className="w-4 h-4" />;
    return <Package className="w-4 h-4" />;
  };

  const getSubCategoryColor = (subCategoryName) => {
    const name = subCategoryName.toLowerCase();
    if (name.includes('lighting') || name.includes('light')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (name.includes('power') || name.includes('electrical')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (name.includes('water') || name.includes('plumbing')) return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    if (name.includes('fire')) return 'bg-red-100 text-red-800 border-red-200';
    if (name.includes('hvac') || name.includes('air')) return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    if (name.includes('equipment') || name.includes('system')) return 'bg-purple-100 text-purple-800 border-purple-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const filteredSubCategories = engineeringSubCategoriesFlat.filter(subCategory =>
    subCategory.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    subCategory.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedSubCategories = engineeringDisciplines.map(discipline => {
    const disciplineSubCategories = filteredSubCategories.filter(
      subCategory => subCategory.discipline_id?._id === discipline._id
    );
    return {
      discipline,
      subCategories: disciplineSubCategories
    };
  }).filter(group => group.subCategories.length > 0);

  const tabs = [
    { id: 'by-discipline', label: '📦 By Discipline', icon: <Grid className="w-4 h-4" /> },
    { id: 'add-edit', label: '➕ Add/Edit', icon: <Plus className="w-4 h-4" /> },
    { id: 'import', label: '📥 Import', icon: <Upload className="w-4 h-4" /> }
  ];

  if (loading && engineeringSubCategoriesFlat.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Engineering SubCategories</h1>
              <p className="text-sm text-gray-600 mt-1">Manage engineering subcategories by discipline</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setViewMode(viewMode === 'accordion' ? 'table' : 'accordion')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {viewMode === 'accordion' ? <Settings className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                {viewMode === 'accordion' ? 'Table View' : 'Accordion View'}
              </button>
              <button
                onClick={handleAddSubCategory}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add SubCategory
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Enhanced Filter Bar - Horizontal Layout */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-wrap items-end gap-4">
            {/* Engineering Discipline Dropdown */}
            <div className="flex flex-col min-w-[250px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Engineering Discipline</label>
              <select
                value={selectedDiscipline}
                onChange={handleDisciplineChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Disciplines</option>
                {engineeringDisciplines.map(discipline => (
                  <option key={discipline._id} value={discipline._id}>
                    {discipline.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Show Inactive Toggle */}
            <div className="flex flex-col min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Status Filter</label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Show Inactive</span>
              </label>
            </div>

            {/* Search Field - Positioned to the right */}
            <div className="flex flex-col min-w-[250px] ml-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search SubCategories</label>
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
          </div>

          {/* Statistics Bar */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Total SubCategories:</span>
                  <span className="font-medium text-gray-900">{filteredSubCategories.length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Active:</span>
                  <span className="font-medium text-gray-900">{filteredSubCategories.filter(sc => sc.is_active !== false).length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Disciplines:</span>
                  <span className="font-medium text-gray-900">{groupedSubCategories.length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Discipline:</span>
                  <span className="font-medium text-gray-900">
                    {selectedDiscipline ? engineeringDisciplines.find(d => d._id === selectedDiscipline)?.name : 'All'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode(viewMode === 'accordion' ? 'table' : 'accordion')}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {viewMode === 'accordion' ? <Settings className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />}
                  {viewMode === 'accordion' ? 'Table' : 'Accordion'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="w-full">
          {activeTab === 'by-discipline' && (
            <div>
              {loadingSubCategories ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredSubCategories.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No subcategories found</h3>
                  <p className="text-gray-600 mb-6">Get started by adding your first subcategory or selecting a discipline.</p>
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First SubCategory
                  </button>
                </div>
              ) : viewMode === 'accordion' ? (
                /* Accordion View */
                <div className="space-y-4">
                  {groupedSubCategories.map(({ discipline, subCategories }) => (
                    <div key={discipline._id} className="bg-white rounded-lg shadow-sm border border-gray-200">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {getDisciplineIcon(discipline.name)}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{discipline.name}</h3>
                              <span className="text-sm text-gray-600">{subCategories.length} subcategories</span>
                            </div>
                          </div>
                          <button
                            onClick={() => toggleDiscipline(discipline._id)}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                          >
                            {expandedDisciplines.has(discipline._id) ? (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                        </div>

                        {expandedDisciplines.has(discipline._id) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {subCategories.map((subCategory) => (
                              <div key={subCategory._id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    {getSubCategoryIcon(subCategory.name)}
                                    <h4 className="text-sm font-medium text-gray-900">{subCategory.name}</h4>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <button
                                      onClick={() => handleEdit(subCategory)}
                                      className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                      title="Edit subcategory"
                                    >
                                      <Edit className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDelete(subCategory._id)}
                                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                      title="Delete subcategory"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                                {subCategory.description && (
                                  <p className="text-xs text-gray-600 mb-2">{subCategory.description}</p>
                                )}
                                <div className="flex items-center justify-between">
                                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSubCategoryColor(subCategory.name)}`}>
                                    {subCategory.is_active !== false ? 'Active' : 'Inactive'}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Table View */
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SubCategory</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Discipline</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredSubCategories.map((subCategory) => (
                          <tr key={subCategory._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getSubCategoryIcon(subCategory.name)}
                                <div className="ml-3">
                                  <div className="text-sm font-medium text-gray-900">{subCategory.name}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSubCategoryColor(subCategory.name)}`}>
                                {subCategory.discipline_id?.name || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {subCategory.description || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                subCategory.is_active !== false 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {subCategory.is_active !== false ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleEdit(subCategory)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(subCategory._id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'add-edit' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add/Edit SubCategories</h3>
              <p className="text-gray-600 mb-6">Use the "Add SubCategory" button in the header to create a new subcategory.</p>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Import SubCategories</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Upload CSV or Excel file</h3>
                <p className="text-gray-600 mb-6">Drag and drop your file here, or click to browse</p>
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {console.log('Rendering DynamicForm with isOpen:', isFormOpen)}
      {console.log('Rendering DynamicForm with initialData:', editingItem || (isAutoFillMode ? {
        discipline_id: autoFilledDiscipline?._id
      } : null))}
      
      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={editingItem || (isAutoFillMode ? {
          discipline_id: autoFilledDiscipline?._id
        } : null)}
        title={editingItem ? 'Edit SubCategory' : 'Add New SubCategory'}
        fields={fields}
        loading={loading}
        breadcrumb={isAutoFillMode ? (() => {
          const breadcrumbItems = [];
          if (autoFilledDiscipline) {
            breadcrumbItems.push({
              icon: <Wrench className="w-4 h-4" />,
              label: autoFilledDiscipline.name
            });
          }
          if (breadcrumbItems.length > 0) {
            breadcrumbItems.push({
              icon: <Package className="w-4 h-4" />,
              label: 'New SubCategory'
            });
          }
          return breadcrumbItems;
        })() : null}
      />
    </div>
  );
};

export default EngineeringSubCategories; 