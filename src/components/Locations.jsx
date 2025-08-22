import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, MapPin } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import DynamicForm from './DynamicForm';

const Locations = () => {
  const { locations, createLocation, updateLocation, deleteLocation, loading } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fields = [
    {
      name: 'country',
      label: 'Country',
      type: 'text',
      required: true,
      placeholder: 'e.g., India, USA, UK'
    },
    {
      name: 'state',
      label: 'State/Province',
      type: 'text',
      required: true,
      placeholder: 'e.g., Maharashtra, California'
    },
    {
      name: 'city',
      label: 'City',
      type: 'text',
      required: true,
      placeholder: 'e.g., Mumbai, Los Angeles'
    },
    {
      name: 'climate_zone',
      label: 'Climate Zone',
      type: 'select',
      required: false,
      options: [
        { value: 'Hot & Humid', label: 'Hot & Humid' },
        { value: 'Hot & Dry', label: 'Hot & Dry' },
        { value: 'Moderate', label: 'Moderate' },
        { value: 'Cold', label: 'Cold' },
        { value: 'Tropical', label: 'Tropical' },
        { value: 'Desert', label: 'Desert' },
        { value: 'Mediterranean', label: 'Mediterranean' }
      ]
    },
    {
      name: 'elevation_m',
      label: 'Elevation (meters)',
      type: 'number',
      required: false,
      placeholder: 'e.g., 14, 216, 920'
    },
    {
      name: 'ambient_temp_C',
      label: 'Ambient Temperature (°C)',
      type: 'number',
      required: false,
      placeholder: 'e.g., 35, 28, 42'
    },
    {
      name: 'relative_humidity',
      label: 'Relative Humidity (%)',
      type: 'number',
      required: false,
      placeholder: 'e.g., 75, 65, 45',
      min: 0,
      max: 100
    }
  ];

  const handleSubmit = async (data) => {
    if (editingItem) {
      await updateLocation(editingItem._id, data);
    } else {
      await createLocation(data);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      await deleteLocation(id);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const filteredLocations = locations.filter(location =>
    location.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.climate_zone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Location Management</h1>
          <p className="text-gray-600">Define and manage location data across the platform</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus size={16} />
          <span>Add New Location</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search locations by country, state, city, or climate zone..."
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

      {/* Locations Table */}
      {!loading && (
        <div className="card">
          {filteredLocations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Climate Zone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Elevation
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Temperature
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Humidity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredLocations.map((location) => (
                    <tr key={location._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {location.city}
                            </div>
                            <div className="text-sm text-gray-500">
                              {location.state}, {location.country}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {location.climate_zone || 'Not specified'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {location.elevation_m ? `${location.elevation_m}m` : 'Not specified'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {location.ambient_temp_C ? `${location.ambient_temp_C}°C` : 'Not specified'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {location.relative_humidity ? `${location.relative_humidity}%` : 'Not specified'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(location)}
                            className="text-primary-600 hover:text-primary-900 transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(location._id)}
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
          ) : (
            <div className="text-center py-8">
              <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {searchTerm ? 'No locations found matching your search.' : 'No locations found.'}
              </p>
              {!searchTerm && (
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="mt-4 btn btn-primary"
                >
                  Add First Location
                </button>
              )}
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
        title={editingItem ? "Edit Location" : "Add New Location"}
        fields={fields}
        loading={loading}
      />
    </div>
  );
};

export default Locations; 