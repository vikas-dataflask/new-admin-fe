import React from 'react';
import { useGetDisciplinesQuery, useGetManufacturersQuery } from '../redux/api/apiSlice';

const RTKQueryTest = () => {
  const { data: disciplines = [], isLoading: loadingDisciplines, error: disciplinesError } = useGetDisciplinesQuery();
  const { data: manufacturers = [], isLoading: loadingManufacturers, error: manufacturersError } = useGetManufacturersQuery();

  if (loadingDisciplines || loadingManufacturers) {
    return <div className="p-4">Loading test data...</div>;
  }

  if (disciplinesError || manufacturersError) {
    return (
      <div className="p-4 text-red-600">
        <h3>RTK Query Test - Errors:</h3>
        {disciplinesError && <p>Disciplines Error: {JSON.stringify(disciplinesError)}</p>}
        {manufacturersError && <p>Manufacturers Error: {JSON.stringify(manufacturersError)}</p>}
      </div>
    );
  }

  return (
    <div className="p-4 border rounded-lg bg-gray-50">
      <h3 className="text-lg font-semibold mb-4">RTK Query Test - Success!</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h4 className="font-medium mb-2">Disciplines ({disciplines.length})</h4>
          <ul className="text-sm space-y-1">
            {disciplines.slice(0, 5).map(discipline => (
              <li key={discipline._id} className="bg-white p-2 rounded">
                {discipline.name}
              </li>
            ))}
            {disciplines.length > 5 && <li className="text-gray-500">... and {disciplines.length - 5} more</li>}
          </ul>
        </div>
        
        <div>
          <h4 className="font-medium mb-2">Manufacturers ({manufacturers.length})</h4>
          <ul className="text-sm space-y-1">
            {manufacturers.slice(0, 5).map(manufacturer => (
              <li key={manufacturer._id} className="bg-white p-2 rounded">
                {manufacturer.name}
              </li>
            ))}
            {manufacturers.length > 5 && <li className="text-gray-500">... and {manufacturers.length - 5} more</li>}
          </ul>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-green-100 text-green-800 rounded">
        ✅ RTK Query is working correctly! Data is being fetched and cached automatically.
      </div>
    </div>
  );
};

export default RTKQueryTest; 