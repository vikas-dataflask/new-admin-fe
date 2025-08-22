import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  ArrowDown,
  Upload,
  Download,
  Filter,
  MoreVertical,
  Eye,
  Settings,
  Users,
  MapPin,
  Bed
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { buildingTypeAPI, floorAPI } from '../services/api';
import DynamicForm from './DynamicForm';
import toast from 'react-hot-toast';

const Floors = () => {
  const { buildingCategories, buildingTypesFlat, createFloor, updateFloor, deleteFloor, loading } = useData();
  const navigate = useNavigate();
  
  // State for cascading dropdowns
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBuildingType, setSelectedBuildingType] = useState('');
  const [buildingTypesForCategory, setBuildingTypesForCategory] = useState([]);
  const [floorsForBuildingType, setFloorsForBuildingType] = useState([]);
  
  // State for form and UI
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedFloors, setExpandedFloors] = useState(new Set());
  const [loadingBuildingTypes, setLoadingBuildingTypes] = useState(false);
  const [loadingFloors, setLoadingFloors] = useState(false);
  const [activeTab, setActiveTab] = useState('view-all');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  
  // Auto-fill state
  const [autoFilledCategory, setAutoFilledCategory] = useState(null);
  const [autoFilledBuildingType, setAutoFilledBuildingType] = useState(null);
  const [isAutoFillMode, setIsAutoFillMode] = useState(false);

  // Form fields with auto-fill support
  const fields = [
    {
      name: 'building_category_id',
      label: 'Building Category',
      type: isAutoFillMode ? 'text' : 'select',
      required: true,
      value: isAutoFillMode ? autoFilledCategory?.name : undefined,
      disabled: isAutoFillMode,
      options: isAutoFillMode ? [] : buildingCategories.map(category => ({
        value: category._id,
        label: category.name
      })),
      info: isAutoFillMode ? 'Auto-selected based on previous selection' : undefined
    },
    {
      name: 'building_type_id',
      label: 'Building Type',
      type: isAutoFillMode ? 'text' : 'select',
      required: true,
      value: isAutoFillMode ? autoFilledBuildingType?.name : undefined,
      disabled: isAutoFillMode,
      options: isAutoFillMode ? [] : buildingTypesForCategory.map(type => ({
        value: type._id,
        label: type.name
      })),
      info: isAutoFillMode ? 'Auto-selected based on previous selection' : undefined
    },
    {
      name: 'floor_name',
      label: 'Floor Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., Ground Floor, First Floor'
    },
    {
      name: 'typical_usage',
      label: 'Typical Usage',
      type: 'text',
      required: false,
      placeholder: 'e.g., Reception, Offices, Parking'
    },
    {
      name: 'floor_area_sqm',
      label: 'Floor Area (sqm)',
      type: 'number',
      required: false,
      min: 0,
      placeholder: 'Enter floor area'
    }
  ];

  // Load building types when category changes
  useEffect(() => {
    if (selectedCategory) {
      loadBuildingTypesForCategory(selectedCategory);
    } else {
      setBuildingTypesForCategory([]);
      setSelectedBuildingType('');
      setFloorsForBuildingType([]);
    }
  }, [selectedCategory]);

  // Load floors when building type changes
  useEffect(() => {
    if (selectedBuildingType) {
      loadFloorsForBuildingType(selectedBuildingType);
    } else {
      setFloorsForBuildingType([]);
    }
  }, [selectedBuildingType]);

  const loadBuildingTypesForCategory = async (categoryId) => {
    setLoadingBuildingTypes(true);
    try {
      const response = await buildingTypeAPI.getByCategory(categoryId);
      setBuildingTypesForCategory(response.data || []);
      setSelectedBuildingType(''); // Reset building type selection
    } catch (error) {
      toast.error('Failed to load building types for this category');
      console.error('Error loading building types:', error);
    } finally {
      setLoadingBuildingTypes(false);
    }
  };

  const loadFloorsForBuildingType = async (buildingTypeId) => {
    setLoadingFloors(true);
    try {
      const response = await floorAPI.getByBuildingType(buildingTypeId);
      setFloorsForBuildingType(response.data || []);
    } catch (error) {
      toast.error('Failed to load floors for this building type');
      console.error('Error loading floors:', error);
    } finally {
      setLoadingFloors(false);
    }
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  const handleBuildingTypeChange = (e) => {
    setSelectedBuildingType(e.target.value);
  };

  const handleSubmit = async (data) => {
    console.log('Form submitted with data:', data);
    console.log('Auto-fill mode:', isAutoFillMode);
    console.log('Auto-filled category:', autoFilledCategory);
    console.log('Auto-filled building type:', autoFilledBuildingType);
    
    // Clean up the data - remove empty strings for optional fields
    const cleanedData = { ...data };
    
    // Remove empty strings for optional fields
    if (cleanedData.typical_usage === '') {
      delete cleanedData.typical_usage;
    }
    if (cleanedData.floor_area_sqm === '') {
      delete cleanedData.floor_area_sqm;
    }
    
    // Ensure correct IDs are used in auto-fill mode
    const submitData = { ...cleanedData };
    
    if (isAutoFillMode) {
      submitData.buildingCategory = autoFilledCategory._id;
      submitData.building_type_id = autoFilledBuildingType._id;
      console.log('Using auto-filled IDs:', {
        buildingCategory: submitData.buildingCategory,
        building_type_id: submitData.building_type_id
      });
    }
    
    console.log('Final submit data:', submitData);
    
    if (editingItem) {
      await updateFloor(editingItem._id, submitData);
      toast.success('Floor updated successfully!');
    } else {
      await createFloor(submitData);
      toast.success('Floor created successfully!');
    }
    // Refresh floors for the current building type
    if (selectedBuildingType) {
      await loadFloorsForBuildingType(selectedBuildingType);
    }
    handleCloseForm();
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this floor?')) {
      await deleteFloor(id);
      toast.success('Floor deleted successfully!');
      // Refresh floors for the current building type
      if (selectedBuildingType) {
        await loadFloorsForBuildingType(selectedBuildingType);
      }
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    // Don't reset auto-fill mode when closing form to maintain context
  };

  const handleAddFloor = () => {
    // Check if we have a current selection context
    if (selectedCategory && selectedBuildingType) {
      const category = buildingCategories.find(cat => cat._id === selectedCategory);
      const buildingType = buildingTypesForCategory.find(bt => bt._id === selectedBuildingType);
      
      if (category && buildingType) {
        // Set up auto-fill mode from current selection
        setAutoFilledCategory(category);
        setAutoFilledBuildingType(buildingType);
        setIsAutoFillMode(true);
        
        console.log('Auto-fill mode activated from current selection:', {
          category: category.name,
          buildingType: buildingType.name
        });
      }
    } else {
      // No current selection, use normal mode
      setIsAutoFillMode(false);
      setAutoFilledCategory(null);
      setAutoFilledBuildingType(null);
    }
    
    setIsFormOpen(true);
  };

  const handleAddRoom = (floor) => {
    const params = new URLSearchParams({
      buildingTypeId: floor.building_type_id._id,
      floorId: floor._id
    });
    navigate(`/rooms?${params.toString()}`);
  };

  const toggleFloor = (floorId) => {
    const newExpanded = new Set(expandedFloors);
    if (newExpanded.has(floorId)) {
      newExpanded.delete(floorId);
    } else {
      newExpanded.add(floorId);
    }
    setExpandedFloors(newExpanded);
  };

  const getFloorIcon = (floorName) => {
    const name = floorName.toLowerCase();
    if (name.includes('ground') || name.includes('basement')) return <ArrowDown className="w-4 h-4" />;
    if (name.includes('podium') || name.includes('stilt')) return <Layers className="w-4 h-4" />;
    if (name.includes('roof') || name.includes('terrace')) return <Home className="w-4 h-4" />;
    return <Layers className="w-4 h-4" />;
  };

  const getFloorColor = (floorName) => {
    const name = floorName.toLowerCase();
    if (name.includes('ground')) return 'bg-green-100 text-green-800 border-green-200';
    if (name.includes('basement')) return 'bg-gray-100 text-gray-800 border-gray-200';
    if (name.includes('podium') || name.includes('stilt')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (name.includes('roof') || name.includes('terrace')) return 'bg-orange-100 text-orange-800 border-orange-200';
    return 'bg-purple-100 text-purple-800 border-purple-200';
  };

  const filteredFloors = floorsForBuildingType.filter(floor =>
    floor.floor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    floor.typical_usage?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const tabs = [
    { id: 'view-all', label: '🏢 View All', icon: <Eye className="w-4 h-4" /> },
    { id: 'add-new', label: '➕ Add New', icon: <Plus className="w-4 h-4" /> },
    { id: 'import', label: '📥 Import', icon: <Upload className="w-4 h-4" /> }
  ];

  if (loading && floorsForBuildingType.length === 0) {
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
              <h1 className="text-2xl font-bold text-gray-900">Floor Management</h1>
              <p className="text-sm text-gray-600 mt-1">Manage building floors and their configurations</p>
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
                onClick={handleAddFloor}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Floor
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
            {/* Building Category Dropdown */}
            <div className="flex flex-col min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Building Category</label>
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Category</option>
                {buildingCategories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Building Type Dropdown */}
            <div className="flex flex-col min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Building Type</label>
              <select
                value={selectedBuildingType}
                onChange={handleBuildingTypeChange}
                disabled={!selectedCategory || loadingBuildingTypes}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select Building Type</option>
                {buildingTypesForCategory.map(type => (
                  <option key={type._id} value={type._id}>
                    {type.name}
                  </option>
                ))}
              </select>
              {loadingBuildingTypes && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Search Field - Positioned to the right */}
            <div className="flex flex-col min-w-[250px] ml-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Floors</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search floors..."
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
                  <span className="text-gray-600">Total Floors:</span>
                  <span className="font-medium text-gray-900">{filteredFloors.length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Type:</span>
                  <span className="font-medium text-gray-900">
                    {selectedBuildingType ? buildingTypesForCategory.find(t => t._id === selectedBuildingType)?.name : 'None'}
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
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="w-full">
          {activeTab === 'view-all' && (
            <div>
              {loadingFloors ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredFloors.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No floors found</h3>
                  <p className="text-gray-600 mb-6">Get started by adding your first floor or selecting a building type.</p>
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Floor
                  </button>
                </div>
              ) : viewMode === 'cards' ? (
                /* Card View */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredFloors.map((floor) => (
                    <div key={floor._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {getFloorIcon(floor.floor_name)}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{floor.floor_name}</h3>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getFloorColor(floor.floor_name)}`}>
                                {floor.building_type_id?.name || 'Unknown Type'}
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
                          {floor.typical_usage && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Users className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{floor.typical_usage}</span>
                            </div>
                          )}
                          {floor.floor_area_sqm && (
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{floor.floor_area_sqm} sqm</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                {Math.floor(Math.random() * 20) + 1} rooms
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleAddRoom(floor)}
                                className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                                title="Add Room to this Floor"
                              >
                                <Bed className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEdit(floor)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit floor"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(floor._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete floor"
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Floor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Building Type</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rooms</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredFloors.map((floor) => (
                          <tr key={floor._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getFloorIcon(floor.floor_name)}
                                <div className="ml-3">
                                  <div className="text-sm font-medium text-gray-900">{floor.floor_name}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getFloorColor(floor.floor_name)}`}>
                                {floor.building_type_id?.name || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {floor.typical_usage || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {floor.floor_area_sqm ? `${floor.floor_area_sqm} sqm` : '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                {Math.floor(Math.random() * 20) + 1}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleAddRoom(floor)}
                                  className="text-green-600 hover:text-green-900 flex items-center space-x-1"
                                  title="Add Room to this Floor"
                                >
                                  <Bed className="w-4 h-4" />
                                  <span>Add Room</span>
                                </button>
                                <button
                                  onClick={() => handleEdit(floor)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(floor._id)}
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

          {activeTab === 'add-new' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Floor</h3>
              <p className="text-gray-600 mb-6">Use the "Add Floor" button in the header to create a new floor.</p>
            </div>
          )}

          {activeTab === 'import' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Import Floors</h3>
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
        building_category_id: autoFilledCategory?._id,
        building_type_id: autoFilledBuildingType?._id
      } : null))}
      
      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={editingItem || (isAutoFillMode ? {
          building_category_id: autoFilledCategory?._id,
          building_type_id: autoFilledBuildingType?._id
        } : null)}
        title={editingItem ? 'Edit Floor' : 'Add New Floor'}
        fields={fields}
        loading={loading}
        breadcrumb={isAutoFillMode ? (() => {
          const breadcrumbItems = [];
          if (autoFilledCategory) {
            breadcrumbItems.push({
              icon: <Building2 className="w-4 h-4" />,
              label: autoFilledCategory.name
            });
          }
          if (autoFilledBuildingType) {
            breadcrumbItems.push({
              icon: <Building2 className="w-4 h-4" />,
              label: autoFilledBuildingType.name
            });
          }
          if (breadcrumbItems.length > 0) {
            breadcrumbItems.push({
              icon: <Layers className="w-4 h-4" />,
              label: 'New Floor'
            });
          }
          return breadcrumbItems;
        })() : null}
      />
    </div>
  );
};

export default Floors; 