import React from 'react';
import {
  useGetDisciplinesQuery,
  useGetSubcategoriesQuery,
  useGetEngineeringCalculationsQuery,
  useGetBuildingCategoriesQuery,
  useGetBuildingTypesQuery,
  useGetLocationsQuery,
  useGetRoomsQuery,
  useGetProductsQuery
} from '../redux/api/apiSlice';

const RTKQueryDebug = () => {
  // Test all hooks
  const { data: disciplinesResponse, isLoading: loadingDisciplines, error: disciplinesError } = useGetDisciplinesQuery();
  const { data: subcategoriesResponse, isLoading: loadingSubcategories, error: subcategoriesError } = useGetSubcategoriesQuery();
  const { data: engineeringCalculationsResponse, isLoading: loadingCalculations, error: calculationsError } = useGetEngineeringCalculationsQuery();
  const { data: buildingCategories, isLoading: loadingCategories, error: categoriesError } = useGetBuildingCategoriesQuery();
  const { data: buildingTypes, isLoading: loadingTypes, error: typesError } = useGetBuildingTypesQuery();
  const { data: locations, isLoading: loadingLocations, error: locationsError } = useGetLocationsQuery();
  const { data: rooms, isLoading: loadingRooms, error: roomsError } = useGetRoomsQuery();
  const { data: products, isLoading: loadingProducts, error: productsError } = useGetProductsQuery();

  const allLoading = loadingDisciplines || loadingSubcategories || loadingCalculations || 
                    loadingCategories || loadingTypes || loadingLocations || 
                    loadingRooms || loadingProducts;

  const hasErrors = disciplinesError || subcategoriesError || calculationsError || 
                   categoriesError || typesError || locationsError || 
                   roomsError || productsError;

  if (allLoading) {
    return (
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">RTK Query Debug - Loading</h3>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-blue-700">Loading all data...</span>
        </div>
      </div>
    );
  }

  if (hasErrors) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-lg font-semibold text-red-900 mb-2">RTK Query Debug - Errors</h3>
        <div className="space-y-2 text-sm text-red-700">
          {disciplinesError && <p>Disciplines Error: {disciplinesError.status || 'Unknown'}</p>}
          {subcategoriesError && <p>Subcategories Error: {subcategoriesError.status || 'Unknown'}</p>}
          {calculationsError && <p>Calculations Error: {calculationsError.status || 'Unknown'}</p>}
          {categoriesError && <p>Categories Error: {categoriesError.status || 'Unknown'}</p>}
          {typesError && <p>Types Error: {typesError.status || 'Unknown'}</p>}
          {locationsError && <p>Locations Error: {locationsError.status || 'Unknown'}</p>}
          {roomsError && <p>Rooms Error: {roomsError.status || 'Unknown'}</p>}
          {productsError && <p>Products Error: {productsError.status || 'Unknown'}</p>}
        </div>
      </div>
    );
  }

  // Extract and flatten data
  const disciplines = disciplinesResponse?.data || [];
  const subcategories = subcategoriesResponse?.data || [];
  const engineeringCalculations = engineeringCalculationsResponse?.data || [];

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-lg font-semibold text-green-900 mb-2">RTK Query Debug - Success</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <span className="font-medium text-green-700">Disciplines:</span>
          <span className="ml-2 text-green-600">{disciplines.length}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Subcategories:</span>
          <span className="ml-2 text-green-600">{subcategories.length}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Calculations:</span>
          <span className="ml-2 text-green-600">{engineeringCalculations.length}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Categories:</span>
          <span className="ml-2 text-green-600">{buildingCategories?.length || 0}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Building Types:</span>
          <span className="ml-2 text-green-600">{buildingTypes?.length || 0}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Locations:</span>
          <span className="ml-2 text-green-600">{locations?.length || 0}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Rooms:</span>
          <span className="ml-2 text-green-600">{rooms?.length || 0}</span>
        </div>
        <div>
          <span className="font-medium text-green-700">Products:</span>
          <span className="ml-2 text-green-600">{products?.length || 0}</span>
        </div>
      </div>
      <p className="text-xs text-green-600 mt-2">
        ✅ All RTK Query hooks are working correctly!
      </p>
    </div>
  );
};

export default RTKQueryDebug; 