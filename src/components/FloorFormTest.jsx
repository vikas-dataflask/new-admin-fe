import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import DynamicForm from './DynamicForm';

const FloorFormTest = () => {
  const { buildingTypesFlat, createFloor, loading } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fields = [
    {
      name: 'building_type_id',
      label: 'Building Type',
      type: 'select',
      required: true,
      options: buildingTypesFlat.map(type => ({
        value: type._id,
        label: type.name
      }))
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

  const handleSubmit = async (data) => {
    try {
      await createFloor(data);
      console.log('Floor created successfully:', data);
    } catch (error) {
      console.error('Error creating floor:', error);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Floor Form Test</h2>
      
      <button
        onClick={() => setIsFormOpen(true)}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Open Floor Form
      </button>

      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">Debug Info:</h3>
        <p>Building Types Available: {buildingTypesFlat?.length || 0}</p>
        <p>Form Open: {isFormOpen ? 'Yes' : 'No'}</p>
        <p>Loading: {loading ? 'Yes' : 'No'}</p>
      </div>

      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        title="Add New Floor"
        fields={fields}
        loading={loading}
      />
    </div>
  );
};

export default FloorFormTest; 