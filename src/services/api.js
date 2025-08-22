import axios from 'axios';
import { 
  API_CONFIG, 
  API_ENDPOINTS, 
  getDefaultHeaders, 
  getAuthHeaders,
  buildUrl,
  buildUrlWithQuery 
} from '../config/apiConfig';

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: getDefaultHeaders(),
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error.response?.data || error);
  }
);

// API Service Functions using centralized endpoints
export const locationAPI = {
  getAll: () => api.get(API_ENDPOINTS.LOCATIONS.GET_ALL),
  getById: (id) => api.get(API_ENDPOINTS.LOCATIONS.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.LOCATIONS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.LOCATIONS.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.LOCATIONS.DELETE(id)),
  getStatesByCountry: (country) => api.get(API_ENDPOINTS.LOCATIONS.GET_STATES_BY_COUNTRY(country)),
  getCitiesByState: (state) => api.get(API_ENDPOINTS.LOCATIONS.GET_CITIES_BY_STATE(state)),
};

export const buildingCategoryAPI = {
  getAll: () => api.get(API_ENDPOINTS.BUILDING_CATEGORIES.GET_ALL),
  getById: (id) => api.get(API_ENDPOINTS.BUILDING_CATEGORIES.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.BUILDING_CATEGORIES.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.BUILDING_CATEGORIES.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.BUILDING_CATEGORIES.DELETE(id)),
};

export const buildingTypeAPI = {
  getAll: () => api.get(API_ENDPOINTS.BUILDING_TYPES.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.BUILDING_TYPES.GET_ALL_FLAT),
  getByCategory: (categoryId) => api.get(buildUrlWithQuery(API_CONFIG.BASE_URL, API_ENDPOINTS.BUILDING_TYPES.GET_ALL, { category_id: categoryId })),
  getById: (id) => api.get(API_ENDPOINTS.BUILDING_TYPES.GET_BY_ID(id)),
  getByCategoryLegacy: (categoryId) => api.get(API_ENDPOINTS.BUILDING_TYPES.GET_BY_CATEGORY(categoryId)),
  create: (data) => api.post(API_ENDPOINTS.BUILDING_TYPES.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.BUILDING_TYPES.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.BUILDING_TYPES.DELETE(id)),
};

export const floorAPI = {
  getAll: () => api.get(API_ENDPOINTS.FLOORS.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.FLOORS.GET_ALL_FLAT),
  getByBuildingType: (buildingTypeId) => api.get(buildUrlWithQuery(API_CONFIG.BASE_URL, API_ENDPOINTS.FLOORS.GET_ALL, { building_type_id: buildingTypeId })),
  getById: (id) => api.get(API_ENDPOINTS.FLOORS.GET_BY_ID(id)),
  getByBuildingTypeLegacy: (buildingTypeId) => api.get(API_ENDPOINTS.FLOORS.GET_BY_BUILDING_TYPE(buildingTypeId)),
  create: (data) => api.post(API_ENDPOINTS.FLOORS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.FLOORS.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.FLOORS.DELETE(id)),
};

export const roomAPI = {
  getAll: () => api.get(API_ENDPOINTS.ROOMS.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.ROOMS.GET_ALL_FLAT),
  getByBuildingType: (buildingTypeId) => api.get(API_ENDPOINTS.ROOMS.GET_BY_BUILDING_TYPE(buildingTypeId)),
  getByFloor: (floorId) => api.get(API_ENDPOINTS.ROOMS.GET_BY_FLOOR(floorId)),
  getById: (id) => api.get(API_ENDPOINTS.ROOMS.GET_BY_ID(id)),
  getByBuildingTypeLegacy: (buildingTypeId) => api.get(API_ENDPOINTS.ROOMS.GET_BY_BUILDING_TYPE(buildingTypeId)),
  getByFloorLegacy: (floorId) => api.get(API_ENDPOINTS.ROOMS.GET_BY_FLOOR(floorId)),
  create: (data) => api.post(API_ENDPOINTS.ROOMS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.ROOMS.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.ROOMS.DELETE(id)),
};

export const engineeringDisciplineAPI = {
  getAll: () => api.get(API_ENDPOINTS.ENGINEERING_DISCIPLINES.GET_ALL),
  getById: (id) => api.get(API_ENDPOINTS.ENGINEERING_DISCIPLINES.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.ENGINEERING_DISCIPLINES.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.ENGINEERING_DISCIPLINES.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.ENGINEERING_DISCIPLINES.DELETE(id)),
};

export const engineeringSubCategoryAPI = {
  getAll: () => api.get(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.GET_ALL_FLAT),
  getByDiscipline: (disciplineId) => api.get(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.GET_BY_DISCIPLINE(disciplineId)),
  getById: (id) => api.get(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.ENGINEERING_SUBCATEGORIES.DELETE(id)),
};

export const engineeringCalculationAPI = {
  getAll: () => api.get(API_ENDPOINTS.ENGINEERING_CALCULATIONS.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.ENGINEERING_CALCULATIONS.GET_ALL_FLAT),
  getBySubCategory: (subCategoryId) => api.get(buildUrlWithQuery(API_CONFIG.BASE_URL, API_ENDPOINTS.ENGINEERING_CALCULATIONS.GET_ALL, { sub_category_id: subCategoryId })),
  getByDiscipline: (disciplineId) => api.get(buildUrlWithQuery(API_CONFIG.BASE_URL, API_ENDPOINTS.ENGINEERING_CALCULATIONS.GET_ALL, { discipline_id: disciplineId })),
  getByHierarchy: (disciplineId, subCategoryId) => 
    api.get(API_ENDPOINTS.ENGINEERING_CALCULATIONS.GET_BY_HIERARCHY(disciplineId, subCategoryId)),
  getById: (id) => api.get(API_ENDPOINTS.ENGINEERING_CALCULATIONS.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.ENGINEERING_CALCULATIONS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.ENGINEERING_CALCULATIONS.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.ENGINEERING_CALCULATIONS.DELETE(id)),
};

export const productAPI = {
  getAll: () => api.get(API_ENDPOINTS.PRODUCTS.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.PRODUCTS.GET_ALL_FLAT),
  getBySubCategory: (subCategoryId) => api.get(API_ENDPOINTS.PRODUCTS.GET_BY_SUBCATEGORY(subCategoryId)),
  getByDiscipline: (disciplineId) => api.get(API_ENDPOINTS.PRODUCTS.GET_BY_DISCIPLINE(disciplineId)),
  getFiltered: (filters) => api.get(API_ENDPOINTS.PRODUCTS.GET_FILTERED(filters)),
  getByHierarchy: (disciplineId, subCategoryId, productTypeId) => 
    api.get(API_ENDPOINTS.PRODUCTS.GET_BY_HIERARCHY(disciplineId, subCategoryId, productTypeId)),
  getById: (id) => api.get(API_ENDPOINTS.PRODUCTS.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.PRODUCTS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.PRODUCTS.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.PRODUCTS.DELETE(id)),
};

export const productCapacityAPI = {
  getAll: () => api.get(API_ENDPOINTS.PRODUCT_CAPACITIES.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.PRODUCT_CAPACITIES.GET_ALL_FLAT),
  getByProduct: (productId) => api.get(API_ENDPOINTS.PRODUCT_CAPACITIES.GET_BY_PRODUCT(productId)),
  getById: (id) => api.get(API_ENDPOINTS.PRODUCT_CAPACITIES.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.PRODUCT_CAPACITIES.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.PRODUCT_CAPACITIES.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.PRODUCT_CAPACITIES.DELETE(id)),
};

export const productSpecsAPI = {
  getByCombination: (disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId) => 
    api.get(API_ENDPOINTS.PRODUCT_SPECS.GET_BY_COMBINATION(disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId)),
  create: (data) => api.post(API_ENDPOINTS.PRODUCT_SPECS.CREATE, data),
  update: (data) => api.put(API_ENDPOINTS.PRODUCT_SPECS.UPDATE, data),
  uploadImage: (formData) => api.put(API_ENDPOINTS.PRODUCT_SPECS.UPLOAD_IMAGE, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  delete: (disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId) => 
    api.delete(API_ENDPOINTS.PRODUCT_SPECS.DELETE(disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId)),
  getHistory: (disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId) => 
    api.get(API_ENDPOINTS.PRODUCT_SPECS.GET_HISTORY(disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId)),
};

export const engineeringServiceAPI = {
  getAll: () => api.get(API_ENDPOINTS.ENGINEERING_SERVICES.GET_ALL),
  getById: (id) => api.get(API_ENDPOINTS.ENGINEERING_SERVICES.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.ENGINEERING_SERVICES.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.ENGINEERING_SERVICES.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.ENGINEERING_SERVICES.DELETE(id)),
};

export const engineeringParameterAPI = {
  getAll: () => api.get(API_ENDPOINTS.ENGINEERING_PARAMETERS.GET_ALL),
  getById: (id) => api.get(API_ENDPOINTS.ENGINEERING_PARAMETERS.GET_BY_ID(id)),
  getByCity: (city) => api.get(API_ENDPOINTS.ENGINEERING_PARAMETERS.GET_BY_CITY(city)),
  getByService: (service) => api.get(API_ENDPOINTS.ENGINEERING_PARAMETERS.GET_BY_SERVICE(service)),
  getByBuildingType: (buildingTypeId) => api.get(API_ENDPOINTS.ENGINEERING_PARAMETERS.GET_BY_BUILDING_TYPE(buildingTypeId)),
  create: (data) => api.post(API_ENDPOINTS.ENGINEERING_PARAMETERS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.ENGINEERING_PARAMETERS.UPDATE(id), data),
  delete: (id) => api.delete(API_ENDPOINTS.ENGINEERING_PARAMETERS.DELETE(id)),
};

export const manufacturersAPI = {
  getAll: () => api.get(API_ENDPOINTS.MANUFACTURERS.GET_ALL),
  getAllFlat: () => api.get(API_ENDPOINTS.MANUFACTURERS.GET_ALL_FLAT),
  getByDiscipline: (discipline) => api.get(buildUrlWithQuery(API_CONFIG.BASE_URL, API_ENDPOINTS.MANUFACTURERS.GET_ALL, { discipline })),
  getBySubCategory: (subCategory) => api.get(buildUrlWithQuery(API_CONFIG.BASE_URL, API_ENDPOINTS.MANUFACTURERS.GET_ALL, { subCategory })),
  getById: (id) => api.get(API_ENDPOINTS.MANUFACTURERS.GET_BY_ID(id)),
  create: (data) => api.post(API_ENDPOINTS.MANUFACTURERS.CREATE, data),
  update: (id, data) => api.put(API_ENDPOINTS.MANUFACTURERS.UPDATE(id), data),
  uploadLogo: (id, formData) => api.put(`/manufacturers/upload-logo/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  delete: (id) => api.delete(API_ENDPOINTS.MANUFACTURERS.DELETE(id)),
};

export default api; 