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
  Calculator,
  Package,
  FileText,
  Users,
  MapPin,
  Crosshair,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { engineeringDisciplineAPI, engineeringSubCategoryAPI, engineeringCalculationAPI } from '../services/api';
import DynamicForm from './DynamicForm';
import toast from 'react-hot-toast';

const EngineeringCalculations = () => {
  const { 
    engineeringDisciplines, 
    engineeringSubCategoriesFlat, 
    engineeringCalculationsFlat,
    createEngineeringCalculation, 
    updateEngineeringCalculation, 
    deleteEngineeringCalculation, 
    loading 
  } = useData();
  
  // State for cascading dropdowns
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [subCategoriesForDiscipline, setSubCategoriesForDiscipline] = useState([]);
  const [calculationsForSubCategory, setCalculationsForSubCategory] = useState([]);
  
  // New state for hierarchy-based calculation filtering
  const [hierarchyFilteredCalculations, setHierarchyFilteredCalculations] = useState([]);
  const [loadingHierarchyCalculations, setLoadingHierarchyCalculations] = useState(false);
  const [hierarchySearchTerm, setHierarchySearchTerm] = useState('');
  
  // State for form and UI
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCalculationType, setSelectedCalculationType] = useState('');
  const [loadingSubCategories, setLoadingSubCategories] = useState(false);
  const [loadingCalculations, setLoadingCalculations] = useState(false);
  const [activeTab, setActiveTab] = useState('mapped');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [showFloatingButton, setShowFloatingButton] = useState(true);

  // Form fields
  const fields = [
    {
      name: 'engineeringCalculationType',
      label: 'Engineering Calculation Type',
      type: 'select',
      required: true,
      defaultValue: 'Building',
      options: [
        { value: 'Building', label: 'Building' },
        { value: 'Floor', label: 'Floor' },
        { value: 'Room', label: 'Room' }
      ]
    },
    {
      name: 'discipline_id',
      label: 'Engineering Discipline',
      type: 'select',
      required: true,
      options: engineeringDisciplines.map(discipline => ({
        value: discipline._id,
        label: discipline.name
      }))
    },
    {
      name: 'sub_category_id',
      label: 'Engineering SubCategory',
      type: 'select',
      required: true,
      options: subCategoriesForDiscipline.map(subCategory => ({
        value: subCategory._id,
        label: subCategory.name
      }))
    },
    {
      name: 'name',
      label: 'Calculation Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., DIALUX, HEAT LOAD, CABLE SIZING'
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      required: false,
      placeholder: 'Enter calculation description'
    },
    {
      name: 'calculation_code',
      label: 'Calculation Code',
      type: 'text',
      required: false,
      placeholder: 'e.g., DIALUX_CALC, HEAT_LOAD_CALC'
    },
    {
      name: 'is_active',
      label: 'Active Status',
      type: 'select',
      required: false,
      options: [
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
      setSelectedSubCategory('');
    }
  }, [selectedDiscipline]);

  // Load calculations when subcategory changes
  useEffect(() => {
    if (selectedSubCategory) {
      loadCalculationsForSubCategory(selectedSubCategory);
    } else {
      setCalculationsForSubCategory([]);
    }
  }, [selectedSubCategory]);

  // Fetch calculations by hierarchy when discipline or subcategory changes
  useEffect(() => {
    fetchCalculationsByHierarchy();
  }, [selectedDiscipline, selectedSubCategory]);

  const loadSubCategoriesForDiscipline = async (disciplineId) => {
    setLoadingSubCategories(true);
    try {
      const response = await engineeringSubCategoryAPI.getByDiscipline(disciplineId);
      setSubCategoriesForDiscipline(response.data || []);
      setSelectedSubCategory(''); // Reset subcategory selection
    } catch (error) {
      toast.error('Failed to load subcategories for this discipline');
      console.error('Error loading subcategories:', error);
    } finally {
      setLoadingSubCategories(false);
    }
  };

  const loadCalculationsForSubCategory = async (subCategoryId) => {
    setLoadingCalculations(true);
    try {
      const response = await engineeringCalculationAPI.getBySubCategory(subCategoryId);
      setCalculationsForSubCategory(response.data || []);
    } catch (error) {
      toast.error('Failed to load calculations for this subcategory');
      console.error('Error loading calculations:', error);
    } finally {
      setLoadingCalculations(false);
    }
  };

  // Function to fetch calculations by hierarchy (discipline -> subcategory)
  const fetchCalculationsByHierarchy = async () => {
    // Only fetch if we have at least discipline selected
    if (!selectedDiscipline) {
      setHierarchyFilteredCalculations([]);
      return;
    }
    
    setLoadingHierarchyCalculations(true);
    try {
      const response = await engineeringCalculationAPI.getByHierarchy(
        selectedDiscipline,
        selectedSubCategory
      );
      setHierarchyFilteredCalculations(response.data || []);
    } catch (error) {
      console.error('Error fetching calculations by hierarchy:', error);
      toast.error('Failed to fetch calculations by hierarchy');
      setHierarchyFilteredCalculations([]);
    } finally {
      setLoadingHierarchyCalculations(false);
    }
  };

  const handleDisciplineChange = (e) => {
    setSelectedDiscipline(e.target.value);
    setSelectedSubCategory('');
    setHierarchyFilteredCalculations([]);
  };

  const handleSubCategoryChange = (e) => {
    setSelectedSubCategory(e.target.value);
    setHierarchyFilteredCalculations([]);
  };

  const handleSubmit = async (data) => {
    if (editingItem) {
      await updateEngineeringCalculation(editingItem._id, data);
      toast.success('Calculation updated successfully!');
    } else {
      await createEngineeringCalculation(data);
      toast.success('Calculation created successfully!');
    }
    // Refresh calculations for the current subcategory
    if (selectedSubCategory) {
      await loadCalculationsForSubCategory(selectedSubCategory);
    }
    handleCloseForm();
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this engineering calculation?')) {
      await deleteEngineeringCalculation(id);
      toast.success('Calculation deleted successfully!');
      // Refresh calculations for the current subcategory
      if (selectedSubCategory) {
        await loadCalculationsForSubCategory(selectedSubCategory);
      }
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  // Clear all filters function
  const clearAllFilters = () => {
    setSelectedDiscipline('');
    setSelectedSubCategory('');
    setSearchTerm('');
    setHierarchySearchTerm('');
    setSubCategoriesForDiscipline([]);
    setCalculationsForSubCategory([]);
    setHierarchyFilteredCalculations([]);
  };

  const getCalculationIcon = (calculationName) => {
    const name = calculationName.toLowerCase();
    if (name.includes('dialux') || name.includes('lighting')) return <Lightbulb className="w-4 h-4" />;
    if (name.includes('heat') || name.includes('load')) return <Flame className="w-4 h-4" />;
    if (name.includes('cable') || name.includes('electrical')) return <Zap className="w-4 h-4" />;
    if (name.includes('water') || name.includes('plumbing')) return <Droplets className="w-4 h-4" />;
    if (name.includes('hvac') || name.includes('air')) return <Wind className="w-4 h-4" />;
    if (name.includes('fire')) return <Flame className="w-4 h-4" />;
    return <Calculator className="w-4 h-4" />;
  };

  const getCalculationColor = (calculationName) => {
    const name = calculationName.toLowerCase();
    if (name.includes('dialux') || name.includes('lighting')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (name.includes('heat') || name.includes('load')) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (name.includes('cable') || name.includes('electrical')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (name.includes('water') || name.includes('plumbing')) return 'bg-cyan-100 text-cyan-800 border-cyan-200';
    if (name.includes('hvac') || name.includes('air')) return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    if (name.includes('fire')) return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-purple-100 text-purple-800 border-purple-200';
  };

  const getCalculationTypeIcon = (type) => {
    switch (type) {
      case 'Building': return <Building2 className="w-4 h-4" />;
      case 'Floor': return <Layers className="w-4 h-4" />;
      case 'Room': return <Home className="w-4 h-4" />;
      default: return <Crosshair className="w-4 h-4" />;
    }
  };

  const getStatusIcon = (isActive) => {
    return isActive !== false ? (
      <CheckCircle className="w-4 h-4 text-green-500" />
    ) : (
      <XCircle className="w-4 h-4 text-red-500" />
    );
  };

  const filteredCalculations = engineeringCalculationsFlat.filter(calculation =>
    calculation.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    calculation.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    calculation.calculation_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const mappedCalculations = filteredCalculations.filter(calc => calc.sub_category_id);
  const unmappedCalculations = filteredCalculations.filter(calc => !calc.sub_category_id);

  const tabs = [
    { id: 'mapped', label: '✅ Mapped', icon: <CheckCircle className="w-4 h-4" /> },
    { id: 'unmapped', label: '❓ Unmapped', icon: <AlertCircle className="w-4 h-4" /> },
    { id: 'templates', label: '📋 Templates', icon: <FileText className="w-4 h-4" /> }
  ];

  if (loading && engineeringCalculationsFlat.length === 0) {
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
              <h1 className="text-2xl font-bold text-gray-900">Engineering Calculations</h1>
              <p className="text-sm text-gray-600 mt-1">Manage engineering calculations and their configurations</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {viewMode === 'cards' ? <Settings className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                {viewMode === 'cards' ? 'Table View' : 'Card View'}
              </button>
              <button
                onClick={() => setIsFormOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Calculation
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
            <div className="flex flex-col min-w-[200px]">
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

            {/* Engineering SubCategory Dropdown */}
            <div className="flex flex-col min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Engineering SubCategory</label>
              <select
                value={selectedSubCategory}
                onChange={handleSubCategoryChange}
                disabled={!selectedDiscipline || loadingSubCategories}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All SubCategories</option>
                {subCategoriesForDiscipline.map(subCategory => (
                  <option key={subCategory._id} value={subCategory._id}>
                    {subCategory.name}
                  </option>
                ))}
              </select>
              {loadingSubCategories && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Calculation Type Dropdown */}
            <div className="flex flex-col min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Calculation Type</label>
              <select
                value={selectedCalculationType}
                onChange={(e) => setSelectedCalculationType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Types</option>
                <option value="Building">Building</option>
                <option value="Floor">Floor</option>
                <option value="Room">Room</option>
              </select>
            </div>

            {/* Search Field - Positioned to the right */}
            <div className="flex flex-col min-w-[250px] ml-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Calculations</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search calculations..."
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
                  <span className="text-gray-600">Total Calculations:</span>
                  <span className="font-medium text-gray-900">{filteredCalculations.length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Active:</span>
                  <span className="font-medium text-gray-900">{filteredCalculations.filter(calc => calc.is_active !== false).length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Discipline:</span>
                  <span className="font-medium text-gray-900">
                    {selectedDiscipline ? engineeringDisciplines.find(d => d._id === selectedDiscipline)?.name : 'All'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected SubCategory:</span>
                  <span className="font-medium text-gray-900">
                    {selectedSubCategory ? subCategoriesForDiscipline.find(sc => sc._id === selectedSubCategory)?.name : 'All'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {viewMode === 'cards' ? <Settings className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />}
                  {viewMode === 'cards' ? 'Table' : 'Cards'}
                </button>
                {(selectedDiscipline || selectedSubCategory || searchTerm) && (
                  <button
                    onClick={clearAllFilters}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="w-full">
          {activeTab === 'mapped' && (
            <div>
              {loadingCalculations ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredCalculations.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No calculations found</h3>
                  <p className="text-gray-600 mb-6">Get started by adding your first calculation or selecting a discipline and subcategory.</p>
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Calculation
                  </button>
                </div>
              ) : viewMode === 'cards' ? (
                /* Card View */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCalculations.map((calculation) => (
                    <div key={calculation._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {getCalculationIcon(calculation.name)}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{calculation.name}</h3>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCalculationColor(calculation.name)}`}>
                                {calculation.sub_category_id?.name || 'Unknown SubCategory'}
                              </span>
                            </div>
                          </div>
                          <div className="relative">
                            <button className="p-1 rounded-full hover:bg-gray-100">
                              <MoreVertical className="w-4 h-4 text-gray-400" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {calculation.description && (
                            <div className="flex items-center text-sm text-gray-600">
                              <FileText className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{calculation.description}</span>
                            </div>
                          )}
                          <div className="flex items-center text-sm text-gray-600">
                            {getCalculationTypeIcon(calculation.engineeringCalculationType)}
                            <span className="ml-2">{calculation.engineeringCalculationType} Level</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            {getStatusIcon(calculation.is_active !== false)}
                            <span className="ml-2">{calculation.is_active !== false ? 'Active' : 'Inactive'}</span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                {calculation.discipline_id?.name || 'Unknown'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleEdit(calculation)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit calculation"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(calculation._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete calculation"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Calculation</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Discipline</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SubCategory</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredCalculations.map((calculation) => (
                          <tr key={calculation._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getCalculationIcon(calculation.name)}
                                <div className="ml-3">
                                  <div className="text-sm font-medium text-gray-900">{calculation.name}</div>
                                  {calculation.description && (
                                    <div className="text-sm text-gray-500 truncate max-w-xs">{calculation.description}</div>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCalculationColor(calculation.name)}`}>
                                {calculation.discipline_id?.name || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {calculation.sub_category_id?.name || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center text-sm text-gray-900">
                                {getCalculationTypeIcon(calculation.engineeringCalculationType)}
                                <span className="ml-2">{calculation.engineeringCalculationType}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                calculation.is_active !== false 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {calculation.is_active !== false ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleEdit(calculation)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(calculation._id)}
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

          {/* Hierarchy-Based Calculation Display */}
          {selectedDiscipline && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Calculations by Hierarchy</h3>
                  <p className="text-sm text-gray-600">
                    {selectedDiscipline && (
                      <>
                        Discipline: <span className="font-medium">{engineeringDisciplines.find(d => d._id === selectedDiscipline)?.name}</span>
                        {selectedSubCategory && (
                          <> → SubCategory: <span className="font-medium">{subCategoriesForDiscipline.find(s => s._id === selectedSubCategory)?.name}</span></>
                        )}
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search calculations..."
                      value={hierarchySearchTerm}
                      onChange={(e) => setHierarchySearchTerm(e.target.value)}
                      className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                  <button
                    onClick={clearAllFilters}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>

              {loadingHierarchyCalculations ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Loading calculations...</span>
                </div>
              ) : hierarchyFilteredCalculations.length === 0 ? (
                <div className="text-center py-8">
                  <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No calculations found</h3>
                  <p className="text-gray-600">
                    {selectedDiscipline 
                      ? `No calculations found for the selected hierarchy. Try selecting a different discipline or subcategory.`
                      : 'Select an Engineering Discipline to view related calculations.'
                    }
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {hierarchyFilteredCalculations
                    .filter(calculation => 
                      !hierarchySearchTerm || 
                      calculation.name.toLowerCase().includes(hierarchySearchTerm.toLowerCase()) ||
                      calculation.description?.toLowerCase().includes(hierarchySearchTerm.toLowerCase()) ||
                      calculation.calculation_code?.toLowerCase().includes(hierarchySearchTerm.toLowerCase())
                    )
                    .map((calculation) => (
                    <div key={calculation._id} className="bg-gray-50 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {getCalculationIcon(calculation.name)}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{calculation.name}</h3>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCalculationColor(calculation.name)}`}>
                                {calculation.sub_category_id?.name || 'Unknown SubCategory'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {calculation.description && (
                            <div className="flex items-center text-sm text-gray-600">
                              <FileText className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{calculation.description}</span>
                            </div>
                          )}
                          <div className="flex items-center text-sm text-gray-600">
                            {getCalculationTypeIcon(calculation.engineeringCalculationType)}
                            <span className="ml-2">{calculation.engineeringCalculationType} Level</span>
                          </div>
                          <div className="flex items-center text-sm text-gray-600">
                            {getStatusIcon(calculation.is_active !== false)}
                            <span className="ml-2">{calculation.is_active !== false ? 'Active' : 'Inactive'}</span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                {calculation.discipline_id?.name || 'Unknown'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleEdit(calculation)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit calculation"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(calculation._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete calculation"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'unmapped' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Unmapped Calculations</h3>
              <p className="text-gray-600 mb-6">Calculations that haven't been assigned to specific disciplines or subcategories.</p>
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Calculation Templates</h3>
              <p className="text-gray-600 mb-6">Pre-defined calculation templates for common engineering tasks.</p>
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Calculation templates feature coming soon...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button */}
      {showFloatingButton && (
        <button
          onClick={() => setIsFormOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          title="Add Calculation"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingItem ? 'Edit Calculation' : 'Add New Calculation'}
              </h3>
              <DynamicForm
                fields={fields}
                initialData={editingItem}
                onSubmit={handleSubmit}
                onCancel={handleCloseForm}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EngineeringCalculations; 