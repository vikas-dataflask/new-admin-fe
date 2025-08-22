import React, { useState, useEffect } from 'react';
import { 
  buildingCategoryAPI, 
  buildingTypeAPI, 
  locationAPI 
} from '../services/api';
import { 
  useGetBuildingCategoriesQuery, 
  useCreateBuildingCategoryMutation 
} from '../redux/api/apiSlice';
import { 
  API_ENDPOINTS, 
  API_CONFIG, 
  buildUrlWithQuery,
  getAuthHeaders 
} from '../config/apiConfig';
import axios from 'axios';

/**
 * Example component demonstrating different ways to use centralized API routes
 */
const ExampleApiUsage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Redux RTK Query hooks
  const { 
    data: rtkCategories, 
    isLoading: rtkLoading, 
    error: rtkError 
  } = useGetBuildingCategoriesQuery();
  
  const [createCategory, { isLoading: createLoading }] = useCreateBuildingCategoryMutation();

  // Example 1: Using API Service Functions
  const fetchCategoriesWithService = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await buildingCategoryAPI.getAll();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Example 2: Using Redux RTK Query
  const handleCreateCategory = async (categoryData) => {
    try {
      await createCategory(categoryData);
    } catch (err) {
      console.error('Failed to create category:', err);
    }
  };

  // Example 3: Direct API calls with centralized endpoints
  const fetchBuildingTypes = async () => {
    try {
      const api = axios.create({
        baseURL: API_CONFIG.BASE_URL,
        headers: getAuthHeaders(localStorage.getItem('token'))
      });

      // Using centralized endpoints
      const response = await api.get(API_ENDPOINTS.BUILDING_TYPES.GET_ALL);
      console.log('Building Types:', response.data);

      // Using utility function for query parameters
      const buildingTypesByCategory = await api.get(
        buildUrlWithQuery(
          API_CONFIG.BASE_URL,
          API_ENDPOINTS.BUILDING_TYPES.GET_ALL,
          { category_id: 'some-category-id' }
        )
      );
      console.log('Building Types by Category:', buildingTypesByCategory.data);

    } catch (err) {
      console.error('Failed to fetch building types:', err);
    }
  };

  // Example 4: Using location API with centralized endpoints
  const fetchLocations = async () => {
    try {
      const locations = await locationAPI.getAll();
      console.log('Locations:', locations);

      const states = await locationAPI.getStatesByCountry('USA');
      console.log('States:', states);

      const cities = await locationAPI.getCitiesByState('California');
      console.log('Cities:', cities);
    } catch (err) {
      console.error('Failed to fetch locations:', err);
    }
  };

  useEffect(() => {
    fetchCategoriesWithService();
    fetchBuildingTypes();
    fetchLocations();
  }, []);

  return (
    <div className="example-api-usage">
      <h2>Centralized API Routes Usage Examples</h2>
      
      {/* Example 1: API Service Functions */}
      <section>
        <h3>1. API Service Functions</h3>
        <button onClick={fetchCategoriesWithService} disabled={loading}>
          {loading ? 'Loading...' : 'Fetch Categories (Service)'}
        </button>
        {error && <p className="error">Error: {error}</p>}
        {categories.length > 0 && (
          <div>
            <h4>Categories (Service):</h4>
            <ul>
              {categories.map(category => (
                <li key={category._id}>{category.name}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Example 2: Redux RTK Query */}
      <section>
        <h3>2. Redux RTK Query</h3>
        <button 
          onClick={() => handleCreateCategory({ name: 'New Category' })}
          disabled={createLoading}
        >
          {createLoading ? 'Creating...' : 'Create Category (RTK)'}
        </button>
        {rtkLoading && <p>Loading categories with RTK Query...</p>}
        {rtkError && <p className="error">RTK Error: {rtkError.message}</p>}
        {rtkCategories && (
          <div>
            <h4>Categories (RTK Query):</h4>
            <ul>
              {rtkCategories.map(category => (
                <li key={category._id}>{category.name}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Example 3: Direct API Calls */}
      <section>
        <h3>3. Direct API Calls with Centralized Endpoints</h3>
        <button onClick={fetchBuildingTypes}>
          Fetch Building Types (Direct)
        </button>
        <p>Check console for building types data</p>
      </section>

      {/* Example 4: Location API */}
      <section>
        <h3>4. Location API Examples</h3>
        <button onClick={fetchLocations}>
          Fetch Locations Data
        </button>
        <p>Check console for locations, states, and cities data</p>
      </section>

      {/* API Configuration Info */}
      <section>
        <h3>API Configuration</h3>
        <div>
          <p><strong>Base URL:</strong> {API_CONFIG.BASE_URL}</p>
          <p><strong>Timeout:</strong> {API_CONFIG.TIMEOUT}ms</p>
          <p><strong>Available Endpoints:</strong></p>
          <ul>
            <li>Building Categories: {API_ENDPOINTS.BUILDING_CATEGORIES.BASE}</li>
            <li>Building Types: {API_ENDPOINTS.BUILDING_TYPES.BASE}</li>
            <li>Locations: {API_ENDPOINTS.LOCATIONS.BASE}</li>
            <li>Products: {API_ENDPOINTS.PRODUCTS.BASE}</li>
            <li>Manufacturers: {API_ENDPOINTS.MANUFACTURERS.BASE}</li>
          </ul>
        </div>
      </section>

      <style jsx>{`
        .example-api-usage {
          padding: 20px;
          max-width: 800px;
          margin: 0 auto;
        }
        
        section {
          margin-bottom: 30px;
          padding: 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
        }
        
        h2 {
          color: #333;
          margin-bottom: 20px;
        }
        
        h3 {
          color: #666;
          margin-bottom: 15px;
        }
        
        h4 {
          color: #888;
          margin-bottom: 10px;
        }
        
        button {
          background-color: #007bff;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
          margin-right: 10px;
          margin-bottom: 10px;
        }
        
        button:hover {
          background-color: #0056b3;
        }
        
        button:disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
        
        .error {
          color: #dc3545;
          font-weight: bold;
        }
        
        ul {
          list-style-type: none;
          padding: 0;
        }
        
        li {
          padding: 5px 0;
          border-bottom: 1px solid #eee;
        }
        
        li:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
};

export default ExampleApiUsage; 