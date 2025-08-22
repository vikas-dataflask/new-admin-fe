import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_CONFIG, API_ENDPOINTS, getAuthHeaders } from '../../config/apiConfig';

// Create the API slice
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ 
    baseUrl: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    prepareHeaders: (headers, { getState }) => {
      // Add auth token if available
      const token = localStorage.getItem('token');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),

  tagTypes: [
    'BuildingCategory', 
    'BuildingType', 
    'Product', 
    'Manufacturer', 
    'Location', 
    'Capacity',
    'Discipline',
    'Subcategory',
    'EngineeringCalculation',
    'Room'
  ],
  endpoints: (builder) => ({
    // Building Categories
    getBuildingCategories: builder.query({
      query: () => API_ENDPOINTS.BUILDING_CATEGORIES.GET_ALL,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['BuildingCategory'],
    }),
    
    createBuildingCategory: builder.mutation({
      query: (category) => ({
        url: API_ENDPOINTS.BUILDING_CATEGORIES.CREATE,
        method: 'POST',
        body: category,
      }),
      invalidatesTags: ['BuildingCategory'],
    }),

    // Building Types
    getBuildingTypes: builder.query({
      query: () => API_ENDPOINTS.BUILDING_TYPES.GET_ALL,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['BuildingType'],
    }),

    getBuildingTypeById: builder.query({
      query: (id) => API_ENDPOINTS.BUILDING_TYPES.GET_BY_ID(id),
      providesTags: (result, error, id) => [{ type: 'BuildingType', id }],
    }),

    getBuildingTypeLevels: builder.query({
      query: (id) => API_ENDPOINTS.BUILDING_TYPES.GET_LEVELS(id),
      providesTags: (result, error, id) => [{ type: 'BuildingType', id }],
    }),

    getBuildingTypeRooms: builder.query({
      query: (id) => API_ENDPOINTS.BUILDING_TYPES.GET_ROOMS(id),
      providesTags: (result, error, id) => [{ type: 'BuildingType', id }],
    }),

    getBuildingTypeLevelRooms: builder.query({
      query: ({ id, levelName }) => API_ENDPOINTS.BUILDING_TYPES.GET_LEVEL_ROOMS(id, levelName),
      providesTags: (result, error, { id }) => [{ type: 'BuildingType', id }],
    }),

    createBuildingType: builder.mutation({
      query: (buildingType) => ({
        url: API_ENDPOINTS.BUILDING_TYPES.CREATE,
        method: 'POST',
        body: buildingType,
      }),
      invalidatesTags: ['BuildingType'],
    }),

    updateBuildingType: builder.mutation({
      query: ({ id, ...buildingType }) => ({
        url: API_ENDPOINTS.BUILDING_TYPES.UPDATE(id),
        method: 'PUT',
        body: buildingType,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'BuildingType', id }],
    }),

    // Products
    getProducts: builder.query({
      query: () => '/products',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Product'],
    }),

    getProductsBySubcategory: builder.query({
      query: (subcategoryId) => `/products?sub_category_id=${subcategoryId}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Product'],
    }),

    getProductById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'Product', id }],
    }),

    createProduct: builder.mutation({
      query: (product) => ({
        url: '/products',
        method: 'POST',
        body: product,
      }),
      invalidatesTags: ['Product'],
    }),

    updateProduct: builder.mutation({
      query: ({ id, ...product }) => ({
        url: `/products/${id}`,
        method: 'PUT',
        body: product,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Product', id }],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product'],
    }),



    // Manufacturers
    getManufacturers: builder.query({
      query: () => '/manufacturers',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Manufacturer'],
    }),

    getManufacturersByDisciplineAndSubcategory: builder.query({
      query: ({ discipline, subcategory }) => `/manufacturers?discipline=${encodeURIComponent(discipline)}&subCategory=${encodeURIComponent(subcategory)}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: (result, error, { discipline, subcategory }) => [{ type: 'Manufacturer', id: `${discipline}-${subcategory}` }],
    }),

    createManufacturer: builder.mutation({
      query: (manufacturer) => ({
        url: '/manufacturers',
        method: 'POST',
        body: manufacturer,
      }),
      invalidatesTags: ['Manufacturer'],
    }),

    updateManufacturer: builder.mutation({
      query: ({ id, ...manufacturer }) => ({
        url: `/manufacturers/${id}`,
        method: 'PUT',
        body: manufacturer,
      }),
      invalidatesTags: ['Manufacturer'],
    }),

    deleteManufacturer: builder.mutation({
      query: (id) => ({
        url: `/manufacturers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Manufacturer'],
    }),

    // Locations
    getLocations: builder.query({
      query: () => '/locations',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Location'],
    }),

    getStatesByCountry: builder.query({
      query: (country) => `/locations/states/${encodeURIComponent(country)}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Location'],
    }),

    getCitiesByState: builder.query({
      query: (state) => `/locations/cities/${encodeURIComponent(state)}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Location'],
    }),

    createLocation: builder.mutation({
      query: (location) => ({
        url: '/locations',
        method: 'POST',
        body: location,
      }),
      invalidatesTags: ['Location'],
    }),

    // Capacities
    getCapacities: builder.query({
      query: () => '/product-capacities',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Capacity'],
    }),

    getCapacitiesByProduct: builder.query({
      query: (productId) => `/product-capacities?product_id=${productId}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: (result, error, productId) => [{ type: 'Capacity', id: productId }],
    }),

    createCapacity: builder.mutation({
      query: (capacity) => ({
        url: '/product-capacities',
        method: 'POST',
        body: capacity,
      }),
      invalidatesTags: ['Capacity'],
    }),

    // Disciplines
    getDisciplines: builder.query({
      query: () => '/engineering-disciplines',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Discipline'],
    }),

    createDiscipline: builder.mutation({
      query: (discipline) => ({
        url: '/disciplines',
        method: 'POST',
        body: discipline,
      }),
      invalidatesTags: ['Discipline'],
    }),

    // Subcategories
    getSubcategories: builder.query({
      query: () => '/engineering-subcategories',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Subcategory'],
    }),

    getSubcategoriesByDiscipline: builder.query({
      query: (disciplineId) => `/engineering-subcategories?discipline_id=${disciplineId}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Subcategory'],
    }),

    // Engineering Calculations
    getEngineeringCalculations: builder.query({
      query: () => '/engineering-calculations',
      providesTags: ['EngineeringCalculation'],
    }),

    getEngineeringCalculationsBySubcategory: builder.query({
      query: (subcategoryId) => `/engineering-calculations/subcategory/${subcategoryId}`,
      providesTags: ['EngineeringCalculation'],
    }),

    // Rooms
    getRooms: builder.query({
      query: () => '/rooms',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['Room'],
    }),

    getRoomsByBuildingType: builder.query({
      query: (buildingTypeId) => `/rooms/building-type/${buildingTypeId}`,
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: (result, error, buildingTypeId) => [{ type: 'Room', id: buildingTypeId }],
    }),

    createSubcategory: builder.mutation({
      query: (subcategory) => ({
        url: '/subcategories',
        method: 'POST',
        body: subcategory,
      }),
      invalidatesTags: ['Subcategory'],
    }),

    // Auth
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
  }),
});

// Export hooks for use in components
export const {
  // Building Categories
  useGetBuildingCategoriesQuery,
  useCreateBuildingCategoryMutation,
  
  // Building Types
  useGetBuildingTypesQuery,
  useGetBuildingTypeByIdQuery,
  useGetBuildingTypeLevelsQuery,
  useGetBuildingTypeRoomsQuery,
  useGetBuildingTypeLevelRoomsQuery,
  useCreateBuildingTypeMutation,
  useUpdateBuildingTypeMutation,
  
  // Products
  useGetProductsQuery,
  useGetProductsBySubcategoryQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  

  
  // Manufacturers
  useGetManufacturersQuery,
  useGetManufacturersByDisciplineAndSubcategoryQuery,
  useCreateManufacturerMutation,
  useUpdateManufacturerMutation,
  useDeleteManufacturerMutation,
  
  // Locations
  useGetLocationsQuery,
  useGetStatesByCountryQuery,
  useGetCitiesByStateQuery,
  useCreateLocationMutation,
  
  // Capacities
  useGetCapacitiesQuery,
  useGetCapacitiesByProductQuery,
  useCreateCapacityMutation,
  
  // Disciplines
  useGetDisciplinesQuery,
  useCreateDisciplineMutation,
  
  // Subcategories
  useGetSubcategoriesQuery,
  useGetSubcategoriesByDisciplineQuery,
  useCreateSubcategoryMutation,
  
  // Engineering Calculations
  useGetEngineeringCalculationsQuery,
  useGetEngineeringCalculationsBySubcategoryQuery,
  
  // Rooms
  useGetRoomsQuery,
  useGetRoomsByBuildingTypeQuery,
  
  // Auth
  useLoginMutation,
  useRegisterMutation,
} = apiSlice; 