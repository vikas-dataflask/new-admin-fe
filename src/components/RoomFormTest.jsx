import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import DynamicForm from './DynamicForm';

const RoomFormTest = () => {
  const { buildingTypesFlat, floorsFlat, createRoom, loading } = useData();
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
      name: 'floor_id',
      label: 'Floor',
      type: 'select',
      required: true,
      options: floorsFlat.map(floor => ({
        value: floor._id,
        label: `${floor.floor_name} (${floor.building_type_id?.name || 'Unknown'})`
      }))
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
      placeholder: 'e.g., 0.1 (1 person per 10 sqm)'
    },
    {
      name: 'ventilation_type',
      label: 'Ventilation Type',
      type: 'select',
      required: false,
      options: [
        { value: 'Natural', label: 'Natural Ventilation' },
        { value: 'Mechanical', label: 'Mechanical Ventilation' },
        { value: 'Mixed', label: 'Mixed Mode' },
        { value: 'None', label: 'No Ventilation' }
      ]
    },
    {
      name: 'daylight_requirement',
      label: 'Daylight Requirement',
      type: 'select',
      required: false,
      options: [
        { value: 'High', label: 'High (Lots of natural light)' },
        { value: 'Medium', label: 'Medium (Moderate natural light)' },
        { value: 'Low', label: 'Low (Minimal natural light)' },
        { value: 'None', label: 'No daylight required' }
      ]
    }
  ];

  const handleSubmit = async (data) => {
    try {
      await createRoom(data);
      console.log('Room created successfully:', data);
    } catch (error) {
      console.error('Error creating room:', error);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Room Form Test</h2>
      
      <button
        onClick={() => setIsFormOpen(true)}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Open Room Form
      </button>

      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">Debug Info:</h3>
        <p>Building Types Available: {buildingTypesFlat?.length || 0}</p>
        <p>Floors Available: {floorsFlat?.length || 0}</p>
        <p>Form Open: {isFormOpen ? 'Yes' : 'No'}</p>
        <p>Loading: {loading ? 'Yes' : 'No'}</p>
      </div>

      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        title="Add New Room"
        fields={fields}
        loading={loading}
      />
    </div>
  );
};

export default RoomFormTest; 