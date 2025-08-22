import React, { useState, useEffect, useCallback } from 'react';
import { 
  useGetManufacturersQuery, 
  useCreateManufacturerMutation, 
  useUpdateManufacturerMutation, 
  useDeleteManufacturerMutation,
  useGetDisciplinesQuery,
  useGetSubcategoriesByDisciplineQuery
} from '../redux/api/apiSlice';
import { manufacturersAPI } from '../services/api';
import toast from 'react-hot-toast';

const Manufacturers = () => {
  // RTK Query hooks
  const { data: manufacturers = [], isLoading: loadingManufacturers } = useGetManufacturersQuery();
  const { data: disciplines = [], isLoading: loadingDisciplines } = useGetDisciplinesQuery();
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    discipline: '',
    subCategory: '',
    description: '',
    website: '',
    country: 'India'
  });
  
  // UI states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filter states
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  
  // Logo upload states
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  
  // Get the discipline ID for the selected discipline name
  const selectedDisciplineId = selectedDiscipline && disciplines?.length > 0 
    ? disciplines.find(d => d.name === selectedDiscipline)?._id 
    : null;

  const { data: subcategoriesResponse = [], isLoading: loadingSubcategories } =
    useGetSubcategoriesByDisciplineQuery(
      selectedDisciplineId || 'no-discipline',
      { skip: !selectedDisciplineId }
    );

  // Mutations
  const [createManufacturer, { isLoading: creatingManufacturer }] = useCreateManufacturerMutation();
  const [updateManufacturer, { isLoading: updatingManufacturer }] = useUpdateManufacturerMutation();
  const [deleteManufacturer, { isLoading: deletingManufacturer }] = useDeleteManufacturerMutation();

  // Simple filtering without useEffect
  const filteredManufacturers = manufacturers.filter(m => {
    if (selectedDiscipline && m.discipline !== selectedDiscipline) return false;
    if (selectedSubCategory && m.subCategory !== selectedSubCategory) return false;
    return true;
  });

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleLogoUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please select a valid image file (JPG, JPEG, PNG, or GIF)');
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo size must be less than 2MB');
      return;
    }

    setSelectedLogo(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleLogoUploadSubmit = useCallback(async () => {
    if (!selectedLogo || !editingId) {
      toast.error('Please select a logo to upload');
      return;
    }

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('logo', selectedLogo);

      const response = await manufacturersAPI.uploadLogo(editingId, formData);
      
      if (response.data.success) {
        toast.success('Logo uploaded successfully!');
        // Refresh the manufacturers list
        window.location.reload();
        setLogoPreview(null);
        setSelectedLogo(null);
      }
    } catch (error) {
      console.error('Error uploading logo:', error);
      let errorMessage = 'Error uploading logo';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setUploadingLogo(false);
    }
  }, [selectedLogo, editingId]);

  const removeLogo = useCallback(() => {
    setSelectedLogo(null);
    setLogoPreview(null);
  }, []);

  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      discipline: '',
      subCategory: '',
      description: '',
      website: '',
      country: 'India'
    });
    setIsEditing(false);
    setEditingId(null);
    setError('');
    setSuccess('');
    setSelectedLogo(null);
    setLogoPreview(null);
  }, []);

  const openModal = useCallback((manufacturer = null) => {
    if (manufacturer) {
      setFormData({
        name: manufacturer.name,
        discipline: manufacturer.discipline,
        subCategory: manufacturer.subCategory,
        description: manufacturer.description || '',
        website: manufacturer.website || '',
        country: manufacturer.country || 'India'
      });
      setIsEditing(true);
      setEditingId(manufacturer._id);
      // Set logo preview if manufacturer has a logo
      if (manufacturer.logoUrl) {
        setLogoPreview(`http://localhost:3001${manufacturer.logoUrl}`);
      }
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  }, [resetForm]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    resetForm();
  }, [resetForm]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (isEditing) {
        await updateManufacturer({ id: editingId, ...formData }).unwrap();
        setSuccess('Manufacturer updated successfully!');
      } else {
        await createManufacturer(formData).unwrap();
        setSuccess('Manufacturer created successfully!');
      }
      
      closeModal();
    } catch (error) {
      setError(error.data?.message || error.message || 'Operation failed');
    }
  }, [isEditing, editingId, formData, updateManufacturer, createManufacturer, closeModal]);

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm('Are you sure you want to delete this manufacturer?')) {
      return;
    }

    try {
      await deleteManufacturer(id).unwrap();
      setSuccess('Manufacturer deleted successfully!');
    } catch (error) {
      setError(error.data?.message || error.message || 'Failed to delete manufacturer');
    }
  }, [deleteManufacturer]);

  const clearFilters = useCallback(() => {
    setSelectedDiscipline('');
    setSelectedSubCategory('');
  }, []);

  // Combined loading state
  const isLoading = loadingManufacturers || loadingDisciplines || loadingSubcategories;

  if (isLoading && (!manufacturers || manufacturers.length === 0)) {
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
              <h1 className="text-2xl font-bold text-gray-900">Manufacturers</h1>
              <p className="text-sm text-gray-600 mt-1">Manage manufacturers by discipline and subcategory</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => openModal()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Manufacturer
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">{success}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Engineering Discipline Dropdown */}
            <div className="flex flex-col min-w-[250px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Engineering Discipline</label>
              <select
                value={selectedDiscipline}
                onChange={(e) => setSelectedDiscipline(e.target.value)}
                disabled={loadingDisciplines}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All Disciplines</option>
                {disciplines.map(discipline => (
                  <option key={discipline._id} value={discipline.name}>
                    {discipline.name}
                  </option>
                ))}
              </select>
              {loadingDisciplines && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Engineering SubCategory Dropdown */}
            <div className="flex flex-col min-w-[250px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Engineering SubCategory</label>
              <select
                value={selectedSubCategory}
                onChange={(e) => setSelectedSubCategory(e.target.value)}
                disabled={!selectedDiscipline || loadingSubcategories}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All SubCategories</option>
                {subcategoriesResponse.map(subCategory => (
                  <option key={subCategory._id} value={subCategory.name}>
                    {subCategory.name}
                  </option>
                ))}
              </select>
              {loadingSubcategories && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Search Field - Positioned to the right */}
            <div className="flex flex-col min-w-[250px] ml-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Manufacturers</label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search manufacturers..."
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
                  <span className="text-gray-600">Total Manufacturers:</span>
                  <span className="font-medium text-gray-900">{filteredManufacturers.length}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Discipline:</span>
                  <span className="font-medium text-gray-900">
                    {selectedDiscipline || 'All'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected SubCategory:</span>
                  <span className="font-medium text-gray-900">
                    {selectedSubCategory || 'All'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="w-full">
          {loadingManufacturers ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredManufacturers.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No manufacturers found</h3>
              <p className="text-gray-600 mb-6">Get started by adding your first manufacturer or selecting a discipline and subcategory.</p>
              <button
                onClick={() => openModal()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add First Manufacturer
              </button>
            </div>
          ) : (
            /* Manufacturer List */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredManufacturers.map((manufacturer) => (
                <div key={manufacturer._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        {/* Logo Display */}
                        {manufacturer.logoUrl ? (
                          <img 
                            src={`http://localhost:3001${manufacturer.logoUrl}`}
                            alt={`${manufacturer.name} logo`}
                            className="w-8 h-8 object-contain rounded-md border border-gray-200"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div className={`w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold text-white ${!manufacturer.logoUrl ? 'bg-blue-500' : 'hidden'}`}>
                          {manufacturer.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{manufacturer.name}</h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {manufacturer.discipline || 'Unknown Discipline'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {manufacturer.description && (
                        <p className="text-sm text-gray-600">{manufacturer.description}</p>
                      )}
                      {manufacturer.website && (
                        <div className="flex items-center text-sm text-gray-600">
                          <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9" />
                          </svg>
                          <a href={manufacturer.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                            {manufacturer.website}
                          </a>
                        </div>
                      )}
                      {manufacturer.country && (
                        <div className="flex items-center text-sm text-gray-600">
                          <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{manufacturer.country}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-500">
                          <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
                            {manufacturer.subCategory || 'General'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openModal(manufacturer)}
                            className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit manufacturer"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(manufacturer._id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete manufacturer"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {isEditing ? 'Edit Manufacturer' : 'Add New Manufacturer'}
              </h3>
              
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Manufacturer Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Engineering Discipline *
                    </label>
                    <select
                      name="discipline"
                      value={formData.discipline}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Discipline</option>
                      {disciplines.map(discipline => (
                        <option key={discipline._id} value={discipline.name}>
                          {discipline.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sub Category *
                    </label>
                    <select
                      name="subCategory"
                      value={formData.subCategory}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={!formData.discipline}
                    >
                      <option value="">Select Sub Category</option>
                      {subcategoriesResponse
                        .filter(sub => !formData.discipline || sub.discipline_id?.name === formData.discipline)
                        .map(subCategory => (
                          <option key={subCategory._id} value={subCategory.name}>
                            {subCategory.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Website
                    </label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Logo Upload Section - Only show when editing */}
                  {isEditing && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Logo Upload
                      </label>
                      
                      {/* Logo Preview */}
                      {logoPreview && (
                        <div className="mb-3">
                          <img 
                            src={logoPreview} 
                            alt="Logo preview" 
                            className="w-16 h-16 object-contain border border-gray-300 rounded-md"
                          />
                        </div>
                      )}
                      
                      {/* Logo Upload Input */}
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="flex-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        {selectedLogo && (
                          <button
                            type="button"
                            onClick={removeLogo}
                            className="px-2 py-1 text-xs text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      
                      {/* Upload Button */}
                      {selectedLogo && (
                        <button
                          type="button"
                          onClick={handleLogoUploadSubmit}
                          disabled={uploadingLogo}
                          className="mt-2 w-full px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                        >
                          {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                        </button>
                      )}
                      
                      <p className="text-xs text-gray-500 mt-1">
                        Supported formats: JPG, JPEG, PNG, GIF. Max size: 2MB
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingManufacturer || updatingManufacturer}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {creatingManufacturer || updatingManufacturer ? 'Saving...' : (isEditing ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Manufacturers; 