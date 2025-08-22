import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Bed,
  Coffee,
  Car,
  Users,
  Upload,
  Download,
  Filter,
  MoreVertical,
  Eye,
  Settings,
  MapPin,
  Activity,
  Sun,
  FileText,
  Grid,
  List,
  Info
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { buildingTypeAPI, floorAPI, roomAPI } from '../services/api';
import DynamicForm from './DynamicForm';
import toast from 'react-hot-toast';

const Rooms = () => {
  const { buildingCategories, buildingTypesFlat, floorsFlat, createRoom, updateRoom, deleteRoom, loading } = useData();
  const [searchParams] = useSearchParams();
  
  // Get URL parameters for auto-fill
  const urlBuildingTypeId = searchParams.get('buildingTypeId');
  const urlFloorId = searchParams.get('floorId');
  
  // State for cascading dropdowns
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBuildingType, setSelectedBuildingType] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');
  const [buildingTypesForCategory, setBuildingTypesForCategory] = useState([]);
  const [floorsForBuildingType, setFloorsForBuildingType] = useState([]);
  const [roomsForFloor, setRoomsForFloor] = useState([]);
  
  // State for form and UI
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRooms, setExpandedRooms] = useState(new Set());
  const [loadingBuildingTypes, setLoadingBuildingTypes] = useState(false);
  const [loadingFloors, setLoadingFloors] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [activeTab, setActiveTab] = useState('assigned');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [groupBy, setGroupBy] = useState('floor'); // 'floor' or 'type'
  
  // Auto-fill state
  const [autoFilledCategory, setAutoFilledCategory] = useState(null);
  const [autoFilledBuildingType, setAutoFilledBuildingType] = useState(null);
  const [autoFilledFloor, setAutoFilledFloor] = useState(null);
  const [isAutoFillMode, setIsAutoFillMode] = useState(false);
  const [selectionContext, setSelectionContext] = useState({
    category: null,
    buildingType: null,
    floor: null
  });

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
      name: 'floor_id',
      label: 'Floor',
      type: isAutoFillMode ? 'text' : 'select',
      required: true,
      value: isAutoFillMode ? autoFilledFloor?.floor_name : undefined,
      disabled: isAutoFillMode,
      options: isAutoFillMode ? [] : floorsForBuildingType.map(floor => ({
        value: floor._id,
        label: floor.floor_name
      })),
      info: isAutoFillMode ? 'Auto-selected based on previous selection' : undefined
    },
    {
      name: 'name',
      label: 'Room Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., ICU, Conference Room, Server Room'
    },
    {
      name: 'typical_area_sqm',
      label: 'Typical Area (sqm)',
      type: 'number',
      required: false,
      min: 0,
      placeholder: 'Enter typical area'
    },
    {
      name: 'occupancy_density',
      label: 'Occupancy Density',
      type: 'number',
      required: false,
      min: 0,
      step: 0.01,
      placeholder: 'Enter occupancy density'
    },
    {
      name: 'ventilation_type',
      label: 'Ventilation Type',
      type: 'select',
      required: false,
      options: [
        { value: '', label: 'Select Ventilation Type' },
        { value: 'Natural', label: 'Natural' },
        { value: 'Mechanical', label: 'Mechanical' },
        { value: 'Mixed', label: 'Mixed' },
        { value: 'None', label: 'None' }
      ]
    },
    {
      name: 'daylight_requirement',
      label: 'Daylight Requirement',
      type: 'select',
      required: false,
      options: [
        { value: '', label: 'Select Daylight Requirement' },
        { value: 'High', label: 'High' },
        { value: 'Medium', label: 'Medium' },
        { value: 'Low', label: 'Low' },
        { value: 'None', label: 'None' }
      ]
    }
  ];

  // Handle URL parameters for auto-fill
  useEffect(() => {
    if (urlBuildingTypeId && urlFloorId && buildingTypesFlat.length > 0 && floorsFlat.length > 0) {
      const buildingType = buildingTypesFlat.find(bt => bt._id === urlBuildingTypeId);
      const floor = floorsFlat.find(f => f._id === urlFloorId);
      
      if (buildingType && floor) {
        // Find the category for this building type
        const category = buildingCategories.find(cat => 
          cat.building_types?.some(bt => bt._id === urlBuildingTypeId)
        );
        
        if (category) {
          setAutoFilledCategory(category);
          setAutoFilledBuildingType(buildingType);
          setAutoFilledFloor(floor);
          setIsAutoFillMode(true);
          
          // Set selection context for filtering
          setSelectionContext({
            category: category,
            buildingType: buildingType,
            floor: floor
          });
          
          // Auto-select for filtering
          setSelectedCategory(category._id);
          setSelectedBuildingType(urlBuildingTypeId);
          setSelectedFloor(urlFloorId);
          
          console.log('Auto-fill mode activated:', { 
            category: category.name,
            buildingType: buildingType.name, 
            floor: floor.floor_name,
            buildingTypeId: buildingType._id,
            floorId: floor._id
          });
        }
      } else {
        console.log('Auto-fill data not found:', {
          urlBuildingTypeId,
          urlFloorId,
          buildingTypesFound: buildingTypesFlat.length,
          floorsFound: floorsFlat.length,
          buildingTypeFound: !!buildingType,
          floorFound: !!floor
        });
      }
    }
  }, [urlBuildingTypeId, urlFloorId, buildingTypesFlat, floorsFlat, buildingCategories]);

  // Load building types when category changes
  useEffect(() => {
    if (selectedCategory) {
      loadBuildingTypesForCategory(selectedCategory);
    } else {
      setBuildingTypesForCategory([]);
      setSelectedBuildingType('');
      setFloorsForBuildingType([]);
      setSelectedFloor('');
      setRoomsForFloor([]);
    }
  }, [selectedCategory]);

  // Load floors when building type changes
  useEffect(() => {
    if (selectedBuildingType) {
      loadFloorsForBuildingType(selectedBuildingType);
    } else {
      setFloorsForBuildingType([]);
      setSelectedFloor('');
      setRoomsForFloor([]);
    }
  }, [selectedBuildingType]);

  // Load rooms when floor changes
  useEffect(() => {
    if (selectedFloor) {
      loadRoomsForFloor(selectedFloor);
    } else if (selectedBuildingType) {
      // If no floor is selected, load all rooms for the building type
      loadRoomsByBuildingType(selectedBuildingType);
    } else {
      setRoomsForFloor([]);
    }
  }, [selectedFloor, selectedBuildingType]);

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
      setSelectedFloor(''); // Reset floor selection
    } catch (error) {
      toast.error('Failed to load floors for this building type');
      console.error('Error loading floors:', error);
    } finally {
      setLoadingFloors(false);
    }
  };

  const loadRoomsForFloor = async (floorId) => {
    setLoadingRooms(true);
    try {
      const response = await roomAPI.getByFloor(floorId);
      setRoomsForFloor(response.data || []);
    } catch (error) {
      toast.error('Failed to load rooms for this floor');
      console.error('Error loading rooms:', error);
    } finally {
      setLoadingRooms(false);
    }
  };

  const loadRoomsByBuildingType = async (buildingTypeId) => {
    setLoadingRooms(true);
    try {
      const response = await roomAPI.getByBuildingType(buildingTypeId);
      setRoomsForFloor(response.data || []);
    } catch (error) {
      toast.error('Failed to load rooms for this building type');
      console.error('Error loading rooms by building type:', error);
    } finally {
      setLoadingRooms(false);
    }
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  const handleBuildingTypeChange = (e) => {
    setSelectedBuildingType(e.target.value);
  };

  const handleFloorChange = (e) => {
    setSelectedFloor(e.target.value);
  };

  const handleSubmit = async (data) => {
    console.log('Form submitted with data:', data);
    console.log('Auto-fill mode:', isAutoFillMode);
    console.log('Auto-filled category:', autoFilledCategory);
    console.log('Auto-filled building type:', autoFilledBuildingType);
    console.log('Auto-filled floor:', autoFilledFloor);
    
    // Clean up the data - remove empty strings for optional fields
    const cleanedData = { ...data };
    
    // Remove empty strings for optional fields
    if (cleanedData.ventilation_type === '') {
      delete cleanedData.ventilation_type;
    }
    if (cleanedData.daylight_requirement === '') {
      delete cleanedData.daylight_requirement;
    }
    if (cleanedData.typical_area_sqm === '') {
      delete cleanedData.typical_area_sqm;
    }
    if (cleanedData.occupancy_density === '') {
      delete cleanedData.occupancy_density;
    }
    
    // Ensure correct IDs are used in auto-fill mode
    const submitData = { ...cleanedData };
    
    if (isAutoFillMode) {
      submitData.buildingCategory = autoFilledCategory._id;
      submitData.building_type_id = autoFilledBuildingType._id;
      submitData.floor_id = autoFilledFloor._id;
      console.log('Using auto-filled IDs:', {
        buildingCategory: submitData.buildingCategory,
        building_type_id: submitData.building_type_id,
        floor_id: submitData.floor_id
      });
    }
    
    console.log('Final submit data:', submitData);
    
    if (editingItem) {
      await updateRoom(editingItem._id, submitData);
      toast.success('Room updated successfully!');
    } else {
      await createRoom(submitData);
      toast.success('Room created successfully!');
    }
    // Refresh rooms for the current floor
    if (selectedFloor) {
      await loadRoomsForFloor(selectedFloor);
    }
    handleCloseForm();
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      await deleteRoom(id);
      toast.success('Room deleted successfully!');
      // Refresh rooms for the current floor
      if (selectedFloor) {
        await loadRoomsForFloor(selectedFloor);
      }
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    // Don't reset auto-fill mode when closing form to maintain context
  };

  const handleAddRoom = () => {
    // Check if we have a current selection context
    if (selectedCategory && selectedBuildingType && selectedFloor) {
      const category = buildingCategories.find(cat => cat._id === selectedCategory);
      const buildingType = buildingTypesForCategory.find(bt => bt._id === selectedBuildingType);
      const floor = floorsForBuildingType.find(f => f._id === selectedFloor);
      
      if (category && buildingType && floor) {
        // Set up auto-fill mode from current selection
        setAutoFilledCategory(category);
        setAutoFilledBuildingType(buildingType);
        setAutoFilledFloor(floor);
        setIsAutoFillMode(true);
        
        console.log('Auto-fill mode activated from current selection:', {
          category: category.name,
          buildingType: buildingType.name,
          floor: floor.floor_name
        });
      }
    } else {
      // No current selection, use normal mode
      setIsAutoFillMode(false);
      setAutoFilledCategory(null);
      setAutoFilledBuildingType(null);
      setAutoFilledFloor(null);
    }
    
    setIsFormOpen(true);
  };

  const toggleRoom = (roomId) => {
    const newExpanded = new Set(expandedRooms);
    if (newExpanded.has(roomId)) {
      newExpanded.delete(roomId);
    } else {
      newExpanded.add(roomId);
    }
    setExpandedRooms(newExpanded);
  };

  const getRoomIcon = (roomName) => {
    const name = roomName.toLowerCase();
    if (name.includes('bed') || name.includes('room') || name.includes('suite')) return <Bed className="w-4 h-4" />;
    if (name.includes('kitchen') || name.includes('dining') || name.includes('cafeteria')) return <Coffee className="w-4 h-4" />;
    if (name.includes('parking') || name.includes('garage')) return <Car className="w-4 h-4" />;
    if (name.includes('office') || name.includes('conference') || name.includes('meeting')) return <Users className="w-4 h-4" />;
    if (name.includes('server') || name.includes('data') || name.includes('equipment')) return <Building2 className="w-4 h-4" />;
    return <Home className="w-4 h-4" />;
  };

  const getRoomColor = (roomName) => {
    const name = roomName.toLowerCase();
    if (name.includes('bed') || name.includes('room') || name.includes('suite')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (name.includes('kitchen') || name.includes('dining') || name.includes('cafeteria')) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (name.includes('parking') || name.includes('garage')) return 'bg-gray-100 text-gray-800 border-gray-200';
    if (name.includes('office') || name.includes('conference') || name.includes('meeting')) return 'bg-green-100 text-green-800 border-green-200';
    if (name.includes('server') || name.includes('data') || name.includes('equipment')) return 'bg-purple-100 text-purple-800 border-purple-200';
    return 'bg-indigo-100 text-indigo-800 border-indigo-200';
  };

  const getVentilationIcon = (type) => {
    switch (type) {
      case 'Natural': return <Sun className="w-4 h-4" />;
      case 'Mechanical': return <Activity className="w-4 h-4" />;
      case 'Mixed': return <Sun className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const filteredRooms = roomsForFloor.filter(room =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const tabs = [
    { id: 'assigned', label: '🛏️ Assigned to Floor', icon: <Layers className="w-4 h-4" /> },
    { id: 'by-type', label: '🏷️ By Type', icon: <Grid className="w-4 h-4" /> },
    { id: 'unmapped', label: '❓ Unmapped', icon: <List className="w-4 h-4" /> }
  ];

  if (loading && roomsForFloor.length === 0) {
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
              <h1 className="text-2xl font-bold text-gray-900">Room Management</h1>
              <p className="text-sm text-gray-600 mt-1">Manage rooms across building types and floors</p>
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
                onClick={handleAddRoom}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Room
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
            <div className="flex flex-col min-w-[180px]">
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
            <div className="flex flex-col min-w-[180px]">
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

            {/* Floor Dropdown */}
            <div className="flex flex-col min-w-[150px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Floor</label>
              <select
                value={selectedFloor}
                onChange={handleFloorChange}
                disabled={!selectedBuildingType || loadingFloors}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select Floor</option>
                {floorsForBuildingType.map(floor => (
                  <option key={floor._id} value={floor._id}>
                    {floor.floor_name}
                  </option>
                ))}
              </select>
              {loadingFloors && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Group By */}
            <div className="flex flex-col min-w-[120px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Group By</label>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="floor">Floor</option>
                <option value="type">Room Type</option>
              </select>
            </div>

            {/* Search Field - Positioned to the right */}
            <div className="flex flex-col min-w-[250px] ml-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Rooms</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search rooms..."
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
                  <span className="text-gray-600">Total Rooms:</span>
                  <span className="font-medium text-gray-900">{filteredRooms.length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Floor:</span>
                  <span className="font-medium text-gray-900">
                    {selectedFloor ? floorsForBuildingType.find(f => f._id === selectedFloor)?.floor_name : 'None'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Avg Area:</span>
                  <span className="font-medium text-gray-900">
                    {filteredRooms.length > 0 
                      ? Math.round(filteredRooms.reduce((sum, room) => sum + (room.typical_area_sqm || 0), 0) / filteredRooms.length)
                      : 0} sqm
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
          {activeTab === 'assigned' && (
            <div>
              {loadingRooms ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredRooms.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Bed className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No rooms found</h3>
                  <p className="text-gray-600 mb-6">Get started by adding your first room or selecting a building type and floor.</p>
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Room
                  </button>
                </div>
              ) : viewMode === 'cards' ? (
                /* Card View */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredRooms.map((room) => (
                    <div key={room._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {getRoomIcon(room.name)}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{room.name}</h3>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoomColor(room.name)}`}>
                                {room.floor_id?.floor_name || 'Unknown Floor'}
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
                          {room.typical_area_sqm && (
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{room.typical_area_sqm} sqm</span>
                            </div>
                          )}
                          {room.occupancy_density && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Users className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Density: {room.occupancy_density}</span>
                            </div>
                          )}
                          {room.ventilation_type && (
                            <div className="flex items-center text-sm text-gray-600">
                              {getVentilationIcon(room.ventilation_type)}
                              <span className="ml-2">{room.ventilation_type} Ventilation</span>
                            </div>
                          )}
                          {room.daylight_requirement && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Sun className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{room.daylight_requirement} Daylight</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
                                Active
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleEdit(room)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit room"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(room._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete room"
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
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Floor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Density</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ventilation</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Daylight</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredRooms.map((room) => (
                          <tr key={room._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {getRoomIcon(room.name)}
                                <div className="ml-3">
                                  <div className="text-sm font-medium text-gray-900">{room.name}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoomColor(room.name)}`}>
                                {room.floor_id?.floor_name || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {room.typical_area_sqm ? `${room.typical_area_sqm} sqm` : '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {room.occupancy_density || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {room.ventilation_type || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {room.daylight_requirement || '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex items-center justify-end space-x-2">
                                  <button
                                    onClick={() => handleEdit(room)}
                                    className="text-blue-600 hover:text-blue-900"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDelete(room._id)}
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

          {activeTab === 'by-type' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Group by Room Type</h3>
              <p className="text-gray-600 mb-6">This view will group rooms by their type (Bedroom, Office, etc.)</p>
              <div className="text-center py-8">
                <Grid className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Room type grouping feature coming soon...</p>
              </div>
            </div>
          )}

          {activeTab === 'unmapped' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Unmapped Rooms</h3>
              <p className="text-gray-600 mb-6">Rooms that haven't been assigned to specific floors or building types.</p>
              <div className="text-center py-8">
                <List className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No unmapped rooms found.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {console.log('Rendering DynamicForm with isOpen:', isFormOpen)}
      {console.log('Rendering DynamicForm with initialData:', editingItem || (isAutoFillMode ? {
        building_category_id: autoFilledCategory?._id,
        building_type_id: autoFilledBuildingType?._id,
        floor_id: autoFilledFloor?._id
      } : null))}
      
      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={editingItem || (isAutoFillMode ? {
          building_category_id: autoFilledCategory?._id,
          building_type_id: autoFilledBuildingType?._id,
          floor_id: autoFilledFloor?._id
        } : null)}
        title={editingItem ? 'Edit Room' : 'Add New Room'}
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
          if (autoFilledFloor) {
            breadcrumbItems.push({
              icon: <Layers className="w-4 h-4" />,
              label: autoFilledFloor.floor_name
            });
          }
          if (breadcrumbItems.length > 0) {
            breadcrumbItems.push({
              icon: <Bed className="w-4 h-4" />,
              label: 'New Room'
            });
          }
          return breadcrumbItems;
        })() : null}
      />
    </div>
  );
};

export default Rooms; 