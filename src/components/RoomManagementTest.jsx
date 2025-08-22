import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';
import { Building2, Layers, Bed, Plus, ArrowRight } from 'lucide-react';

const RoomManagementTest = () => {
  const { buildingCategories, buildingTypesFlat, floorsFlat } = useData();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBuildingType, setSelectedBuildingType] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setSelectedBuildingType('');
    setSelectedFloor('');
  };

  const handleBuildingTypeChange = (e) => {
    setSelectedBuildingType(e.target.value);
    setSelectedFloor('');
  };

  const handleFloorChange = (e) => {
    setSelectedFloor(e.target.value);
  };

  const getBuildingTypesForCategory = (categoryId) => {
    if (!categoryId) return [];
    const category = buildingCategories.find(cat => cat._id === categoryId);
    return category?.building_types || [];
  };

  const getFloorsForBuildingType = (buildingTypeId) => {
    if (!buildingTypeId) return [];
    return floorsFlat.filter(floor => 
      floor.building_type_id?._id === buildingTypeId
    );
  };

  const getSelectedCategory = () => {
    return buildingCategories.find(cat => cat._id === selectedCategory);
  };

  const getSelectedBuildingType = () => {
    const category = getSelectedCategory();
    return category?.building_types?.find(bt => bt._id === selectedBuildingType);
  };

  const getSelectedFloor = () => {
    return floorsFlat.find(floor => floor._id === selectedFloor);
  };

  const buildTestUrl = () => {
    if (selectedCategory && selectedBuildingType && selectedFloor) {
      const params = new URLSearchParams({
        buildingTypeId: selectedBuildingType,
        floorId: selectedFloor
      });
      return `/rooms?${params.toString()}`;
    }
    return '/rooms';
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Room Management Auto-Fill Test</h2>
      <p className="text-gray-600 mb-6">
        This page tests the comprehensive room management auto-fill functionality.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Selection Panel */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Selection Context</h3>
          
          <div className="space-y-4">
            {/* Building Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Building Category
              </label>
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

            {/* Building Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Building Type
              </label>
              <select
                value={selectedBuildingType}
                onChange={handleBuildingTypeChange}
                disabled={!selectedCategory}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select Building Type</option>
                {getBuildingTypesForCategory(selectedCategory).map(type => (
                  <option key={type._id} value={type._id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Floor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Floor
              </label>
              <select
                value={selectedFloor}
                onChange={handleFloorChange}
                disabled={!selectedBuildingType}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">Select Floor</option>
                {getFloorsForBuildingType(selectedBuildingType).map(floor => (
                  <option key={floor._id} value={floor._id}>
                    {floor.floor_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Test Actions */}
          <div className="mt-6 space-y-3">
            <Link
              to={buildTestUrl()}
              className={`w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                selectedCategory && selectedBuildingType && selectedFloor
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Test Auto-Fill Room Creation
            </Link>

            <Link
              to="/rooms"
              className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Test Normal Room Creation
            </Link>
          </div>
        </div>

        {/* Current Selection Display */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Selection</h3>
          
          <div className="space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-sm text-gray-600 p-3 bg-gray-50 rounded-lg border">
              <Building2 className="w-4 h-4" />
              {selectedCategory ? (
                <>
                  <span className="font-medium text-gray-900">{getSelectedCategory()?.name}</span>
                  {selectedBuildingType && (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      <Building2 className="w-4 h-4" />
                      <span className="font-medium text-gray-900">{getSelectedBuildingType()?.name}</span>
                    </>
                  )}
                  {selectedFloor && (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      <Layers className="w-4 h-4" />
                      <span className="font-medium text-gray-900">{getSelectedFloor()?.floor_name}</span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-gray-500">No selection</span>
              )}
            </div>

            {/* Selection Details */}
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Auto-Fill Status</h4>
                <div className="text-sm text-blue-800">
                  {selectedCategory && selectedBuildingType && selectedFloor ? (
                    <div className="space-y-1">
                      <div>✅ Building Category: {getSelectedCategory()?.name}</div>
                      <div>✅ Building Type: {getSelectedBuildingType()?.name}</div>
                      <div>✅ Floor: {getSelectedFloor()?.floor_name}</div>
                      <div className="font-medium mt-2">Ready for auto-fill mode</div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <div>❌ Building Category: {selectedCategory ? 'Selected' : 'Not selected'}</div>
                      <div>❌ Building Type: {selectedBuildingType ? 'Selected' : 'Not selected'}</div>
                      <div>❌ Floor: {selectedFloor ? 'Selected' : 'Not selected'}</div>
                      <div className="font-medium mt-2">Will use normal mode</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-sm font-medium text-green-900 mb-2">Expected Behavior</h4>
                <div className="text-sm text-green-800 space-y-1">
                  {selectedCategory && selectedBuildingType && selectedFloor ? (
                    <>
                      <div>• Building Category field will be auto-filled and locked</div>
                      <div>• Building Type field will be auto-filled and locked</div>
                      <div>• Floor field will be auto-filled and locked</div>
                      <div>• Breadcrumb will show selection hierarchy</div>
                      <div>• Form submission will use correct IDs</div>
                    </>
                  ) : (
                    <>
                      <div>• All fields will be editable dropdowns</div>
                      <div>• Cascading selection: Category → Type → Floor</div>
                      <div>• No breadcrumb will be shown</div>
                      <div>• Standard form validation applies</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Instructions */}
      <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Test Instructions</h3>
        <div className="text-sm text-yellow-800 space-y-2">
          <div><strong>1. Auto-Fill Test:</strong> Select a Category, Building Type, and Floor, then click "Test Auto-Fill Room Creation"</div>
          <div><strong>2. Normal Mode Test:</strong> Click "Test Normal Room Creation" to test without pre-selection</div>
          <div><strong>3. Validation Test:</strong> Try submitting forms with different combinations to test backend validation</div>
          <div><strong>4. Navigation Test:</strong> Test the "Add Room" buttons from the Floor Management page</div>
        </div>
      </div>
    </div>
  );
};

export default RoomManagementTest; 