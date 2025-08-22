import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';
import { Wrench, Package, Plus, ArrowRight } from 'lucide-react';

const EngineeringSubCategoryAutoFillTest = () => {
  const { engineeringDisciplines, engineeringSubCategoriesFlat } = useData();
  const [selectedDiscipline, setSelectedDiscipline] = useState('');

  const handleDisciplineChange = (e) => {
    setSelectedDiscipline(e.target.value);
  };

  const getSelectedDiscipline = () => {
    return engineeringDisciplines.find(d => d._id === selectedDiscipline);
  };

  const getSubCategoriesForDiscipline = (disciplineId) => {
    if (!disciplineId) return [];
    return engineeringSubCategoriesFlat.filter(sc => sc.discipline_id._id === disciplineId);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Engineering SubCategory Auto-Fill Test</h2>
      <p className="text-gray-600 mb-6">
        This page tests the comprehensive Engineering SubCategory auto-fill functionality.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Selection Panel */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Selection Context</h3>
          
          <div className="space-y-4">
            {/* Engineering Discipline */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Engineering Discipline
              </label>
              <select
                value={selectedDiscipline}
                onChange={handleDisciplineChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Discipline</option>
                {engineeringDisciplines.map(discipline => (
                  <option key={discipline._id} value={discipline._id}>
                    {discipline.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Test Actions */}
          <div className="mt-6 space-y-3">
            <Link
              to="/engineering-subcategories"
              className={`w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                selectedDiscipline
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              <Plus className="w-4 h-4 mr-2" />
              Test Auto-Fill SubCategory Creation
            </Link>

            <Link
              to="/engineering-subcategories"
              className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Test Normal SubCategory Creation
            </Link>
          </div>
        </div>

        {/* Current Selection Display */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Selection</h3>
          
          <div className="space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-2 text-sm text-gray-600 p-3 bg-gray-50 rounded-lg border">
              <Wrench className="w-4 h-4" />
              {selectedDiscipline ? (
                <>
                  <span className="font-medium text-gray-900">{getSelectedDiscipline()?.name}</span>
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
                  {selectedDiscipline ? (
                    <div className="space-y-1">
                      <div>✅ Engineering Discipline: {getSelectedDiscipline()?.name}</div>
                      <div className="font-medium mt-2">Ready for auto-fill mode</div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <div>❌ Engineering Discipline: {selectedDiscipline ? 'Selected' : 'Not selected'}</div>
                      <div className="font-medium mt-2">Will use normal mode</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-sm font-medium text-green-900 mb-2">Expected Behavior</h4>
                <div className="text-sm text-green-800 space-y-1">
                  {selectedDiscipline ? (
                    <>
                      <div>• Engineering Discipline field will be auto-filled and locked</div>
                      <div>• Breadcrumb will show selection hierarchy</div>
                      <div>• Form submission will use correct discipline ID</div>
                    </>
                  ) : (
                    <>
                      <div>• All fields will be editable dropdowns</div>
                      <div>• No breadcrumb will be shown</div>
                      <div>• Standard form validation applies</div>
                    </>
                  )}
                </div>
              </div>

              {/* Current SubCategories */}
              {selectedDiscipline && (
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 className="text-sm font-medium text-purple-900 mb-2">Current SubCategories</h4>
                  <div className="text-sm text-purple-800">
                    {getSubCategoriesForDiscipline(selectedDiscipline).length > 0 ? (
                      <div className="space-y-1">
                        {getSubCategoriesForDiscipline(selectedDiscipline).map((sc, index) => (
                          <div key={sc._id} className="flex items-center space-x-2">
                            <Package className="w-3 h-3" />
                            <span>{sc.name}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div>No subcategories found for this discipline</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Test Instructions */}
      <div className="mt-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <h3 className="text-lg font-semibold text-yellow-900 mb-2">Test Instructions</h3>
        <div className="text-sm text-yellow-800 space-y-2">
          <div><strong>1. Auto-Fill Test:</strong> Select a Discipline, then click "Test Auto-Fill SubCategory Creation"</div>
          <div><strong>2. Normal Mode Test:</strong> Click "Test Normal SubCategory Creation" to test without pre-selection</div>
          <div><strong>3. Validation Test:</strong> Try submitting forms with different combinations to test backend validation</div>
          <div><strong>4. Navigation Test:</strong> Test the "Add SubCategory" button from the Engineering SubCategories page</div>
          <div><strong>5. Context Test:</strong> Verify that the discipline is auto-filled when you have a discipline selected</div>
        </div>
      </div>
    </div>
  );
};

export default EngineeringSubCategoryAutoFillTest; 