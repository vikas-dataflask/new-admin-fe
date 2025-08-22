/**
 * Centralized API Configuration for Client-Side
 * This file contains all API endpoints, configurations, and utilities
 */

// API Base Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

// API Endpoints Configuration
export const API_ENDPOINTS = {
  // Core Building Management
  BUILDING_CATEGORIES: {
    BASE: '/building-categories',
    GET_ALL: '/building-categories',
    GET_BY_ID: (id) => `/building-categories/${id}`,
    CREATE: '/building-categories',
    UPDATE: (id) => `/building-categories/${id}`,
    DELETE: (id) => `/building-categories/${id}`,
  },

  BUILDING_TYPES: {
    BASE: '/building-types',
    GET_ALL: '/building-types',
    GET_ALL_FLAT: '/building-types/flat',
    GET_BY_ID: (id) => `/building-types/${id}`,
    GET_BY_CATEGORY: (categoryId) => `/building-types/category/${categoryId}`,
    GET_LEVELS: (id) => `/building-types/${id}/levels`,
    GET_ROOMS: (id) => `/building-types/${id}/rooms`,
    GET_LEVEL_ROOMS: (id, levelName) => `/building-types/${id}/levels/${levelName}/rooms`,
    CREATE: '/building-types',
    UPDATE: (id) => `/building-types/${id}`,
    DELETE: (id) => `/building-types/${id}`,
  },

  FLOORS: {
    BASE: '/floors',
    GET_ALL: '/floors',
    GET_ALL_FLAT: '/floors/flat',
    GET_BY_ID: (id) => `/floors/${id}`,
    GET_BY_BUILDING_TYPE: (buildingTypeId) => `/floors/building/${buildingTypeId}`,
    CREATE: '/floors',
    UPDATE: (id) => `/floors/${id}`,
    DELETE: (id) => `/floors/${id}`,
  },

  ROOMS: {
    BASE: '/rooms',
    GET_ALL: '/rooms',
    GET_ALL_FLAT: '/rooms/flat',
    GET_BY_ID: (id) => `/rooms/${id}`,
    GET_BY_BUILDING_TYPE: (buildingTypeId) => `/rooms/building-type/${buildingTypeId}`,
    GET_BY_FLOOR: (floorId) => `/rooms/floor/${floorId}`,
    CREATE: '/rooms',
    UPDATE: (id) => `/rooms/${id}`,
    DELETE: (id) => `/rooms/${id}`,
  },

  // Engineering Management
  ENGINEERING_DISCIPLINES: {
    BASE: '/engineering-disciplines',
    GET_ALL: '/engineering-disciplines',
    GET_BY_ID: (id) => `/engineering-disciplines/${id}`,
    CREATE: '/engineering-disciplines',
    UPDATE: (id) => `/engineering-disciplines/${id}`,
    DELETE: (id) => `/engineering-disciplines/${id}`,
  },

  ENGINEERING_SUBCATEGORIES: {
    BASE: '/engineering-subcategories',
    GET_ALL: '/engineering-subcategories',
    GET_ALL_FLAT: '/engineering-subcategories/flat',
    GET_BY_ID: (id) => `/engineering-subcategories/${id}`,
    GET_BY_DISCIPLINE: (disciplineId) => `/engineering-subcategories?discipline_id=${disciplineId}`,
    CREATE: '/engineering-subcategories',
    UPDATE: (id) => `/engineering-subcategories/${id}`,
    DELETE: (id) => `/engineering-subcategories/${id}`,
  },

  ENGINEERING_SERVICES: {
    BASE: '/engineering-services',
    GET_ALL: '/engineering-services',
    GET_BY_ID: (id) => `/engineering-services/${id}`,
    CREATE: '/engineering-services',
    UPDATE: (id) => `/engineering-services/${id}`,
    DELETE: (id) => `/engineering-services/${id}`,
  },

  ENGINEERING_PARAMETERS: {
    BASE: '/engineering-parameters',
    GET_ALL: '/engineering-parameters',
    GET_BY_ID: (id) => `/engineering-parameters/${id}`,
    GET_BY_CITY: (city) => `/engineering-parameters/city/${city}`,
    GET_BY_SERVICE: (service) => `/engineering-parameters/service/${service}`,
    GET_BY_BUILDING_TYPE: (buildingTypeId) => `/engineering-parameters/building/${buildingTypeId}`,
    CREATE: '/engineering-parameters',
    UPDATE: (id) => `/engineering-parameters/${id}`,
    DELETE: (id) => `/engineering-parameters/${id}`,
  },

  ENGINEERING_CALCULATIONS: {
    BASE: '/engineering-calculations',
    GET_ALL: '/engineering-calculations',
    GET_ALL_FLAT: '/engineering-calculations/flat',
    GET_BY_ID: (id) => `/engineering-calculations/${id}`,
    GET_BY_SUBCATEGORY: (subCategoryId) => `/engineering-calculations/subcategory/${subCategoryId}`,
    GET_BY_DISCIPLINE: (disciplineId) => `/engineering-calculations?discipline_id=${disciplineId}`,
    GET_BY_HIERARCHY: (disciplineId, subCategoryId) => {
      const params = new URLSearchParams();
      if (disciplineId) params.append('discipline_id', disciplineId);
      if (subCategoryId) params.append('sub_category_id', subCategoryId);
      return `/engineering-calculations/hierarchy?${params.toString()}`;
    },
    CREATE: '/engineering-calculations',
    UPDATE: (id) => `/engineering-calculations/${id}`,
    DELETE: (id) => `/engineering-calculations/${id}`,
  },

  CALCULATION_FIELD_TEMPLATES: {
    BASE: '/calculation-field-templates',
    GET_ALL: '/calculation-field-templates',
    GET_BY_ID: (id) => `/calculation-field-templates/${id}`,
    CREATE: '/calculation-field-templates',
    UPDATE: (id) => `/calculation-field-templates/${id}`,
    DELETE: (id) => `/calculation-field-templates/${id}`,
  },

  ENGINEERING_DESIGNS: {
    BASE: '/engineering-designs',
    GET_ALL: '/engineering-designs',
    GET_BY_ID: (id) => `/engineering-designs/${id}`,
    CREATE: '/engineering-designs',
    UPDATE: (id) => `/engineering-designs/${id}`,
    DELETE: (id) => `/engineering-designs/${id}`,
  },

  // Product Management
  PRODUCTS: {
    BASE: '/products',
    GET_ALL: '/products',
    GET_ALL_FLAT: '/products/flat',
    GET_BY_ID: (id) => `/products/${id}`,
    GET_BY_SUBCATEGORY: (subCategoryId) => `/products?sub_category_id=${subCategoryId}`,
    GET_BY_DISCIPLINE: (disciplineId) => `/products?discipline_id=${disciplineId}`,
    GET_FILTERED: (filters) => {
      const params = new URLSearchParams();
      if (filters.discipline_id) params.append('discipline_id', filters.discipline_id);
      if (filters.sub_category_id) params.append('sub_category_id', filters.sub_category_id);
      if (filters.product_type_id) params.append('product_type_id', filters.product_type_id);
      if (filters.manufacturer_id) params.append('manufacturer_id', filters.manufacturer_id);
      if (filters.capacity_id) params.append('capacity_id', filters.capacity_id);
      if (filters.search) params.append('search', filters.search);
      return `/products?${params.toString()}`;
    },
    GET_BY_HIERARCHY: (disciplineId, subCategoryId, productTypeId) => {
      const params = new URLSearchParams();
      if (disciplineId) params.append('discipline_id', disciplineId);
      if (subCategoryId) params.append('sub_category_id', subCategoryId);
      if (productTypeId) params.append('product_type_id', productTypeId);
      return `/products/hierarchy?${params.toString()}`;
    },
    CREATE: '/products',
    UPDATE: (id) => `/products/${id}`,
    DELETE: (id) => `/products/${id}`,
  },

  PRODUCT_CAPACITIES: {
    BASE: '/product-capacities',
    GET_ALL: '/product-capacities',
    GET_ALL_FLAT: '/product-capacities/flat',
    GET_BY_ID: (id) => `/product-capacities/${id}`,
    GET_BY_PRODUCT: (productId) => `/product-capacities?product_id=${productId}`,
    CREATE: '/product-capacities',
    UPDATE: (id) => `/product-capacities/${id}`,
    DELETE: (id) => `/product-capacities/${id}`,
  },

  MANUFACTURERS: {
    BASE: '/manufacturers',
    GET_ALL: '/manufacturers',
    GET_ALL_FLAT: '/manufacturers/flat',
    GET_BY_ID: (id) => `/manufacturers/${id}`,
    GET_BY_DISCIPLINE: (discipline) => `/manufacturers?discipline=${discipline}`,
    GET_BY_SUBCATEGORY: (subCategory) => `/manufacturers?subCategory=${subCategory}`,
    CREATE: '/manufacturers',
    UPDATE: (id) => `/manufacturers/${id}`,
    DELETE: (id) => `/manufacturers/${id}`,
  },

  SPEC_TEMPLATES: {
    BASE: '/spec-template',
    GET_ALL: '/spec-template',
    GET_BY_ID: (id) => `/spec-template/${id}`,
    CREATE: '/spec-template',
    UPDATE: (id) => `/spec-template/${id}`,
    DELETE: (id) => `/spec-template/${id}`,
  },

  PRODUCT_SPECIFICATIONS: {
    BASE: '/product-specifications',
    GET_ALL: '/product-specifications',
    GET_BY_ID: (id) => `/product-specifications/${id}`,
    CREATE: '/product-specifications',
    UPDATE: (id) => `/product-specifications/${id}`,
    DELETE: (id) => `/product-specifications/${id}`,
  },

  PRODUCT_SPECS: {
    BASE: '/product-specs',
    GET_BY_COMBINATION: (disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId) => {
      const params = new URLSearchParams();
      if (disciplineId) params.append('disciplineId', disciplineId);
      if (subCategoryId) params.append('subCategoryId', subCategoryId);
      if (productId) params.append('productId', productId);
      if (manufacturerId) params.append('manufacturerId', manufacturerId);
      if (locationId) params.append('locationId', locationId);
      if (capacityId) params.append('capacityId', capacityId);
      const url = `/product-specs?${params.toString()}`;
      return url;
    },
    CREATE: '/product-specs',
    UPDATE: '/product-specs',
    UPLOAD_IMAGE: '/product-specs/upload-image',
    DELETE: (disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId) => {
      const params = new URLSearchParams();
      if (disciplineId) params.append('disciplineId', disciplineId);
      if (subCategoryId) params.append('subCategoryId', subCategoryId);
      if (productId) params.append('productId', productId);
      if (manufacturerId) params.append('manufacturerId', manufacturerId);
      if (locationId) params.append('locationId', locationId);
      if (capacityId) params.append('capacityId', capacityId);
      return `/product-specs?${params.toString()}`;
    },
    GET_HISTORY: (disciplineId, subCategoryId, productId, manufacturerId, locationId, capacityId) => {
      const params = new URLSearchParams();
      if (disciplineId) params.append('disciplineId', disciplineId);
      if (subCategoryId) params.append('subCategoryId', subCategoryId);
      if (productId) params.append('productId', productId);
      if (manufacturerId) params.append('manufacturerId', manufacturerId);
      if (locationId) params.append('locationId', locationId);
      if (capacityId) params.append('capacityId', capacityId);
      return `/product-specs/history?${params.toString()}`;
    }
  },

  // Location Management
  LOCATIONS: {
    BASE: '/locations',
    GET_ALL: '/locations',
    GET_BY_ID: (id) => `/locations/${id}`,
    GET_STATES_BY_COUNTRY: (country) => `/locations/states/${country}`,
    GET_CITIES_BY_STATE: (state) => `/locations/cities/${state}`,
    CREATE: '/locations',
    UPDATE: (id) => `/locations/${id}`,
    DELETE: (id) => `/locations/${id}`,
  },

  // Equipment Management
  EQUIPMENT: {
    BASE: '/equipment',
    GET_ALL: '/equipment',
    GET_BY_ID: (id) => `/equipment/${id}`,
    GET_STATS: '/equipment/stats/summary',
    CREATE: '/equipment',
    UPDATE: (id) => `/equipment/${id}`,
    DELETE: (id) => `/equipment/${id}`,
    EXPORT: (id) => `/equipment/${id}/export`,
    UPLOAD: '/equipment/upload',
    GET_FILTERED: (filters) => {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.category) params.append('category', filters.category);
      if (filters.equipmentType) params.append('equipmentType', filters.equipmentType);
      if (filters.manufacturer) params.append('manufacturer', filters.manufacturer);
      if (filters.search) params.append('search', filters.search);
      return `/equipment?${params.toString()}`;
    },
  },

  // Equipment Schema Management
  EQUIPMENT_SCHEMA: {
    BASE: '/schema',
    GET_CATEGORIES: '/schema/categories',
    GET_EQUIPMENT_TYPES: (category) => `/schema/categories/${category}/equipment-types`,
    GET_SCHEMA: (equipmentType) => `/schema/equipment-types/${equipmentType}`,
    GET_COMPLETE: '/schema/complete',
    GET_FIELD_TYPES: '/schema/field-types',
    VALIDATE: '/schema/validate',
  },

  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    VERIFY: '/auth/verify',
  },

  // System
  SYSTEM: {
    HEALTH: '/health',
    DOCUMENTATION: '/',
  },
};

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  PATCH: 'PATCH',
};

// API Response Status Codes
export const API_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
};

// API Error Messages
export const API_ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error occurred. Please check your connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access forbidden.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION_ERROR: 'Validation error occurred.',
  SERVER_ERROR: 'Internal server error occurred.',
  UNKNOWN_ERROR: 'An unknown error occurred.',
};

// API Request Headers
export const getDefaultHeaders = () => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
});

// API Request Headers with Authorization
export const getAuthHeaders = (token) => ({
  ...getDefaultHeaders(),
  'Authorization': `Bearer ${token}`,
});

// Utility Functions
export const buildUrl = (baseUrl, endpoint) => {
  return `${baseUrl}${endpoint}`;
};

export const buildQueryString = (params) => {
  if (!params || Object.keys(params).length === 0) return '';
  
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      queryParams.append(key, value);
    }
  });
  
  return queryParams.toString();
};

export const buildUrlWithQuery = (baseUrl, endpoint, params) => {
  const url = buildUrl(baseUrl, endpoint);
  const queryString = buildQueryString(params);
  
  return queryString ? `${url}?${queryString}` : url;
};

// API Configuration Export
export default {
  API_CONFIG,
  API_ENDPOINTS,
  HTTP_METHODS,
  API_STATUS_CODES,
  API_ERROR_MESSAGES,
  getDefaultHeaders,
  getAuthHeaders,
  buildUrl,
  buildQueryString,
  buildUrlWithQuery,
}; 