import React, { useState } from 'react';
import { useGetDisciplinesQuery, useGetSubcategoriesQuery } from '../redux/api/apiSlice';

const SubCategoryDebugTest = () => {
  const { data: disciplinesResponse } = useGetDisciplinesQuery();
  const { data: subcategoriesResponse } = useGetSubcategoriesQuery();
  
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  
  // Use subcategories directly (they're already in flat structure)
  const subcategories = Array.isArray(subcategoriesResponse) ? subcategoriesResponse : [];
  const disciplines = Array.isArray(disciplinesResponse) ? disciplinesResponse : [];
  
  // Filtered data based on selections (with safety checks)
  const filteredSubCategories = Array.isArray(subcategories) ? subcategories.filter(
    sub => sub?.discipline_id?._id === selectedDiscipline
  ) : [];

  console.log('Debug Test - disciplines:', disciplines);
  console.log('Debug Test - subcategories:', subcategories);
  console.log('Debug Test - selectedDiscipline:', selectedDiscipline);
  console.log('Debug Test - filteredSubCategories:', filteredSubCategories);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">SubCategory Debug Test</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Discipline
        </label>
        <select
          value={selectedDiscipline}
          onChange={(e) => setSelectedDiscipline(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
        >
          <option value="">Select Discipline</option>
          {disciplines.map(discipline => (
            <option key={discipline._id} value={discipline._id}>
              {discipline.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Filtered SubCategories:</h3>
        <div className="bg-gray-100 p-4 rounded">
          {filteredSubCategories.length > 0 ? (
            <ul>
              {filteredSubCategories.map(sub => (
                <li key={sub._id} className="mb-1">
                  {sub.name} (ID: {sub._id})
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No subcategories found for selected discipline</p>
          )}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">All SubCategories:</h3>
        <div className="bg-gray-100 p-4 rounded max-h-60 overflow-y-auto">
          {subcategories.length > 0 ? (
            <ul>
              {subcategories.map(sub => (
                <li key={sub._id} className="mb-1">
                  {sub.name} - Discipline: {sub.discipline_id?.name} (ID: {sub.discipline_id?._id})
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No subcategories available</p>
          )}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Debug Info:</h3>
        <div className="bg-gray-100 p-4 rounded text-sm">
          <p><strong>Total SubCategories:</strong> {subcategories.length}</p>
          <p><strong>Selected Discipline:</strong> {selectedDiscipline}</p>
          <p><strong>Filtered Count:</strong> {filteredSubCategories.length}</p>
          <p><strong>SubCategories Structure:</strong> {subcategories.length > 0 ? 'Has discipline_id object' : 'Empty'}</p>
        </div>
      </div>
    </div>
  );
};

export default SubCategoryDebugTest; 