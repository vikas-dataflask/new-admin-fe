import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import DynamicForm from './DynamicForm';

const EngineeringParameters = () => {
  const { engineeringParameters, buildingTypes, rooms, createEngineeringParameter, updateEngineeringParameter, deleteEngineeringParameter, loading } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fields = [
    {
      name: 'city',
      label: 'City',
      type: 'text',
      required: true,
      placeholder: 'e.g., Mumbai, Delhi, Bangalore'
    },
    {
      name: 'building_type_id',
      label: 'Building Type',
      type: 'select',
      required: true,
      options: buildingTypes.map(type => ({
        value: type._id,
        label: type.name
      }))
    },
    {
      name: 'room_type_id',
      label: 'Room Type',
      type: 'select',
      required: true,
      options: rooms.map(room => ({
        value: room._id,
        label: `${room.name} (${room.building_type_id?.name || 'Unknown'})`
      }))
    },
    {
      name: 'service',
      label: 'Service',
      type: 'select',
      required: true,
      options: [
        { value: 'Lighting', label: 'Lighting' },
        { value: 'HVAC', label: 'HVAC' },
        { value: 'Fire', label: 'Fire' },
        { value: 'Plumbing', label: 'Plumbing' },
        { value: 'Electrical', label: 'Electrical' }
      ]
    },
    {
      name: 'lux_level',
      label: 'Lux Level',
      type: 'number',
      required: false,
      min: 0,
      placeholder: 'Enter lux level'
    },
    {
      name: 'ach',
      label: 'Air Changes per Hour (ACH)',
      type: 'number',
      required: false,
      min: 0,
      placeholder: 'Enter ACH'
    },
    {
      name: 'equipment_load_kw',
      label: 'Equipment Load (kW)',
      type: 'number',
      required: false,
      min: 0,
      step: 0.1,
      placeholder: 'Enter equipment load'
    },
    {
      name: 'sensible_load_kw',
      label: 'Sensible Load (kW)',
      type: 'number',
      required: false,
      min: 0,
      step: 0.1,
      placeholder: 'Enter sensible load'
    },
    {
      name: 'latent_load_kw',
      label: 'Latent Load (kW)',
      type: 'number',
      required: false,
      min: 0,
      step: 0.1,
      placeholder: 'Enter latent load'
    },
    {
      name: 'water_demand_lph',
      label: 'Water Demand (LPH)',
      type: 'number',
      required: false,
      min: 0,
      placeholder: 'Enter water demand'
    },
    {
      name: 'power_density_wsqm',
      label: 'Power Density (W/sqm)',
      type: 'number',
      required: false,
      min: 0,
      placeholder: 'Enter power density'
    },
    {
      name: 'diversity_factor',
      label: 'Diversity Factor',
      type: 'number',
      required: false,
      min: 0,
      max: 1,
      step: 0.01,
      placeholder: 'Enter diversity factor'
    },
    {
      name: 'fixture_type',
      label: 'Fixture Type',
      type: 'text',
      required: false,
      placeholder: 'e.g., LED, Fluorescent'
    },
    {
      name: 'cooling_type',
      label: 'Cooling Type',
      type: 'text',
      required: false,
      placeholder: 'e.g., Split AC, Central AC'
    }
  ];

  const handleSubmit = async (data) => {
    if (editingItem) {
      await updateEngineeringParameter(editingItem._id, data);
    } else {
      await createEngineeringParameter(data);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this engineering parameter?')) {
      await deleteEngineeringParameter(id);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const filteredParameters = engineeringParameters.filter(param =>
    param.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    param.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
    param.building_type_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    param.room_type_id?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Engineering Parameters</h1>
          <p className="text-gray-600">Manage engineering calculation parameters for different cities and building types</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>Add Parameter</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search parameters..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* Table */}
      {!loading && (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    City
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Building Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Room Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Key Parameters
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredParameters.map((param) => (
                  <tr key={param._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {param.city}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {param.building_type_id?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {param.room_type_id?.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {param.service}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        <div className="space-y-1">
                          {param.lux_level && <div>Lux: {param.lux_level}</div>}
                          {param.ach && <div>ACH: {param.ach}</div>}
                          {param.equipment_load_kw && <div>Equipment: {param.equipment_load_kw} kW</div>}
                          {param.power_density_wsqm && <div>Power: {param.power_density_wsqm} W/sqm</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEdit(param)}
                          className="text-primary-600 hover:text-primary-900 transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(param._id)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredParameters.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {searchTerm ? 'No parameters found matching your search.' : 'No engineering parameters found.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      <DynamicForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmit}
        initialData={editingItem}
        title="Engineering Parameter"
        fields={fields}
        loading={loading}
      />
    </div>
  );
};

export default EngineeringParameters; 