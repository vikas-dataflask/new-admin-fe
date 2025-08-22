import React from 'react';
import {
  useGetDisciplinesQuery,
  useGetBuildingCategoriesQuery,
  useGetLocationsQuery
} from '../redux/api/apiSlice';

const RTKQueryStatus = () => {
  const { data: disciplines, isLoading: loadingDisciplines, error: disciplinesError } = useGetDisciplinesQuery();
  const { data: buildingCategories, isLoading: loadingCategories, error: categoriesError } = useGetBuildingCategoriesQuery();
  const { data: locations, isLoading: loadingLocations, error: locationsError } = useGetLocationsQuery();

  const allLoading = loadingDisciplines || loadingCategories || loadingLocations;
  const hasErrors = disciplinesError || categoriesError || locationsError;

  if (allLoading) {
    return (
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">RTK Query Status</h3>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-blue-700">Loading data...</span>
        </div>
      </div>
    );
  }

  if (hasErrors) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-lg font-semibold text-red-900 mb-2">RTK Query Status - Errors</h3>
        <div className="space-y-2 text-sm text-red-700">
          {disciplinesError && <p>Disciplines Error: {disciplinesError.status || 'Unknown'}</p>}
          {categoriesError && <p>Categories Error: {categoriesError.status || 'Unknown'}</p>}
          {locationsError && <p>Locations Error: {locationsError.status || 'Unknown'}</p>}
        </div>
        <p className="text-xs text-red-600 mt-2">
          Make sure the backend server is running on port 5000
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-lg font-semibold text-green-900 mb-2">RTK Query Status - Success</h3>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <span className="font-medium text-green-700">Disciplines:</span>
          <span className="ml-2 text-green-600">{disciplines?.length || 0}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Categories:</span>
          <span className="ml-2 text-green-600">{buildingCategories?.length || 0}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Locations:</span>
          <span className="ml-2 text-green-600">{locations?.length || 0}</span>
        </div>
      </div>
      <p className="text-xs text-green-600 mt-2">
        ✅ RTK Query is working correctly and data is being fetched
      </p>
    </div>
  );
};

export default RTKQueryStatus; 