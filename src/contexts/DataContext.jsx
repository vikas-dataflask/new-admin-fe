import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  locationAPI,
  buildingCategoryAPI,
  buildingTypeAPI,
  floorAPI,
  roomAPI,
  engineeringServiceAPI,
  engineeringParameterAPI,
  engineeringDisciplineAPI,
  engineeringSubCategoryAPI,
  engineeringCalculationAPI,
  productAPI,
  productCapacityAPI
} from '../services/api';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [locations, setLocations] = useState([]);
  const [buildingCategories, setBuildingCategories] = useState([]);
  const [buildingTypes, setBuildingTypes] = useState([]);
  const [buildingTypesFlat, setBuildingTypesFlat] = useState([]);
  const [floors, setFloors] = useState([]);
  const [floorsFlat, setFloorsFlat] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [engineeringServices, setEngineeringServices] = useState([]);
  const [engineeringParameters, setEngineeringParameters] = useState([]);
  const [engineeringDisciplines, setEngineeringDisciplines] = useState([]);
  const [engineeringSubCategories, setEngineeringSubCategories] = useState([]);
  const [engineeringSubCategoriesFlat, setEngineeringSubCategoriesFlat] = useState([]);
  const [engineeringCalculations, setEngineeringCalculations] = useState([]);
  const [engineeringCalculationsFlat, setEngineeringCalculationsFlat] = useState([]);
  const [products, setProducts] = useState([]);
  const [productsFlat, setProductsFlat] = useState([]);
  const [productCapacities, setProductCapacities] = useState([]);
  const [productCapacitiesFlat, setProductCapacitiesFlat] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load all data
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [
        locationsRes,
        categoriesRes,
        typesRes,
        typesFlatRes,
        floorsRes,
        floorsFlatRes,
        roomsRes,
        servicesRes,
        parametersRes,
        disciplinesRes,
        subCategoriesRes,
        subCategoriesFlatRes,
        calculationsRes,
        calculationsFlatRes,
        productsRes,
        productsFlatRes,
        capacitiesRes,
        capacitiesFlatRes
      ] = await Promise.all([
        locationAPI.getAll(),
        buildingCategoryAPI.getAll(),
        buildingTypeAPI.getAll(),
        buildingTypeAPI.getAllFlat(),
        floorAPI.getAll(),
        floorAPI.getAllFlat(),
        roomAPI.getAll(),
        engineeringServiceAPI.getAll(),
        engineeringParameterAPI.getAll(),
        engineeringDisciplineAPI.getAll(),
        engineeringSubCategoryAPI.getAll(),
        engineeringSubCategoryAPI.getAllFlat(),
        engineeringCalculationAPI.getAll(),
        engineeringCalculationAPI.getAllFlat(),
        productAPI.getAll(),
        productAPI.getAllFlat(),
        productCapacityAPI.getAll(),
        productCapacityAPI.getAllFlat()
      ]);

      setLocations(locationsRes.data || []);
      setBuildingCategories(categoriesRes.data || []);
      setBuildingTypes(typesRes.data || []);
      setBuildingTypesFlat(typesFlatRes.data || []);
      setFloors(floorsRes.data || []);
      setFloorsFlat(floorsFlatRes.data || []);
      setRooms(roomsRes.data || []);
      setEngineeringServices(servicesRes.data || []);
      setEngineeringParameters(parametersRes.data || []);
      setEngineeringDisciplines(disciplinesRes.data || []);
      setEngineeringSubCategories(subCategoriesRes.data || []);
      setEngineeringSubCategoriesFlat(subCategoriesFlatRes.data || []);
      setEngineeringCalculations(calculationsRes.data || []);
      setEngineeringCalculationsFlat(calculationsFlatRes.data || []);
      setProducts(productsRes.data || []);
      setProductsFlat(productsFlatRes.data || []);
      setProductCapacities(capacitiesRes.data || []);
      setProductCapacitiesFlat(capacitiesFlatRes.data || []);
    } catch (error) {
      toast.error('Failed to load data');
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Locations
  const createLocation = async (data) => {
    try {
      const response = await locationAPI.create(data);
      setLocations(prev => [response.data, ...prev]);
      toast.success('Location created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create location');
      throw error;
    }
  };

  const updateLocation = async (id, data) => {
    try {
      const response = await locationAPI.update(id, data);
      setLocations(prev => 
        prev.map(location => location._id === id ? response.data : location)
      );
      toast.success('Location updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update location');
      throw error;
    }
  };

  const deleteLocation = async (id) => {
    try {
      await locationAPI.delete(id);
      setLocations(prev => prev.filter(location => location._id !== id));
      toast.success('Location deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete location');
      throw error;
    }
  };

  // Building Categories
  const createBuildingCategory = async (data) => {
    try {
      const response = await buildingCategoryAPI.create(data);
      setBuildingCategories(prev => [...prev, response.data]);
      toast.success('Building category created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create building category');
      throw error;
    }
  };

  const updateBuildingCategory = async (id, data) => {
    try {
      const response = await buildingCategoryAPI.update(id, data);
      setBuildingCategories(prev => 
        prev.map(cat => cat._id === id ? response.data : cat)
      );
      toast.success('Building category updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update building category');
      throw error;
    }
  };

  const deleteBuildingCategory = async (id) => {
    try {
      await buildingCategoryAPI.delete(id);
      setBuildingCategories(prev => prev.filter(cat => cat._id !== id));
      toast.success('Building category deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete building category');
      throw error;
    }
  };

  // Building Types
  const createBuildingType = async (data) => {
    try {
      const response = await buildingTypeAPI.create(data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Building type created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create building type');
      throw error;
    }
  };

  const updateBuildingType = async (id, data) => {
    try {
      const response = await buildingTypeAPI.update(id, data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Building type updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update building type');
      throw error;
    }
  };

  const deleteBuildingType = async (id) => {
    try {
      await buildingTypeAPI.delete(id);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Building type deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete building type');
      throw error;
    }
  };

  // Floors
  const createFloor = async (data) => {
    try {
      const response = await floorAPI.create(data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Floor created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create floor');
      throw error;
    }
  };

  const updateFloor = async (id, data) => {
    try {
      const response = await floorAPI.update(id, data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Floor updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update floor');
      throw error;
    }
  };

  const deleteFloor = async (id) => {
    try {
      await floorAPI.delete(id);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Floor deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete floor');
      throw error;
    }
  };

  // Rooms
  const createRoom = async (data) => {
    try {
      const response = await roomAPI.create(data);
      // Update hierarchical data
      await loadAllData();
      toast.success('Room created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create room');
      throw error;
    }
  };

  const updateRoom = async (id, data) => {
    try {
      const response = await roomAPI.update(id, data);
      // Update hierarchical data
      await loadAllData();
      toast.success('Room updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update room');
      throw error;
    }
  };

  const deleteRoom = async (id) => {
    try {
      await roomAPI.delete(id);
      // Update hierarchical data
      await loadAllData();
      toast.success('Room deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete room');
      throw error;
    }
  };

  // Engineering Disciplines
  const createEngineeringDiscipline = async (data) => {
    try {
      const response = await engineeringDisciplineAPI.create(data);
      setEngineeringDisciplines(prev => [...prev, response.data]);
      toast.success('Engineering discipline created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create engineering discipline');
      throw error;
    }
  };

  const updateEngineeringDiscipline = async (id, data) => {
    try {
      const response = await engineeringDisciplineAPI.update(id, data);
      setEngineeringDisciplines(prev => 
        prev.map(discipline => discipline._id === id ? response.data : discipline)
      );
      toast.success('Engineering discipline updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update engineering discipline');
      throw error;
    }
  };

  const deleteEngineeringDiscipline = async (id) => {
    try {
      await engineeringDisciplineAPI.delete(id);
      setEngineeringDisciplines(prev => prev.filter(discipline => discipline._id !== id));
      toast.success('Engineering discipline deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete engineering discipline');
      throw error;
    }
  };

  // Engineering SubCategories
  const createEngineeringSubCategory = async (data) => {
    try {
      const response = await engineeringSubCategoryAPI.create(data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Engineering subcategory created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create engineering subcategory');
      throw error;
    }
  };

  const updateEngineeringSubCategory = async (id, data) => {
    try {
      const response = await engineeringSubCategoryAPI.update(id, data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Engineering subcategory updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update engineering subcategory');
      throw error;
    }
  };

  const deleteEngineeringSubCategory = async (id) => {
    try {
      await engineeringSubCategoryAPI.delete(id);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Engineering subcategory deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete engineering subcategory');
      throw error;
    }
  };

  // Engineering Calculations
  const createEngineeringCalculation = async (data) => {
    try {
      const response = await engineeringCalculationAPI.create(data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Engineering calculation created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create engineering calculation');
      throw error;
    }
  };

  const updateEngineeringCalculation = async (id, data) => {
    try {
      const response = await engineeringCalculationAPI.update(id, data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Engineering calculation updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update engineering calculation');
      throw error;
    }
  };

  const deleteEngineeringCalculation = async (id) => {
    try {
      await engineeringCalculationAPI.delete(id);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Engineering calculation deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete engineering calculation');
      throw error;
    }
  };

  // Products
  const createProduct = async (data) => {
    try {
      const response = await productAPI.create(data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Product created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create product');
      throw error;
    }
  };

  const updateProduct = async (id, data) => {
    try {
      const response = await productAPI.update(id, data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Product updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update product');
      throw error;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await productAPI.delete(id);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Product deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete product');
      throw error;
    }
  };

  // Product Capacities
  const createProductCapacity = async (data) => {
    try {
      const response = await productCapacityAPI.create(data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Product capacity created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create product capacity');
      throw error;
    }
  };

  const updateProductCapacity = async (id, data) => {
    try {
      const response = await productCapacityAPI.update(id, data);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Product capacity updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update product capacity');
      throw error;
    }
  };

  const deleteProductCapacity = async (id) => {
    try {
      await productCapacityAPI.delete(id);
      // Update both hierarchical and flat data
      await loadAllData();
      toast.success('Product capacity deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete product capacity');
      throw error;
    }
  };

  // Engineering Services
  const createEngineeringService = async (data) => {
    try {
      const response = await engineeringServiceAPI.create(data);
      setEngineeringServices(prev => [...prev, response.data]);
      toast.success('Engineering service created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create engineering service');
      throw error;
    }
  };

  const updateEngineeringService = async (id, data) => {
    try {
      const response = await engineeringServiceAPI.update(id, data);
      setEngineeringServices(prev => 
        prev.map(service => service._id === id ? response.data : service)
      );
      toast.success('Engineering service updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update engineering service');
      throw error;
    }
  };

  const deleteEngineeringService = async (id) => {
    try {
      await engineeringServiceAPI.delete(id);
      setEngineeringServices(prev => prev.filter(service => service._id !== id));
      toast.success('Engineering service deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete engineering service');
      throw error;
    }
  };

  // Engineering Parameters
  const createEngineeringParameter = async (data) => {
    try {
      const response = await engineeringParameterAPI.create(data);
      setEngineeringParameters(prev => [...prev, response.data]);
      toast.success('Engineering parameter created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to create engineering parameter');
      throw error;
    }
  };

  const updateEngineeringParameter = async (id, data) => {
    try {
      const response = await engineeringParameterAPI.update(id, data);
      setEngineeringParameters(prev => 
        prev.map(param => param._id === id ? response.data : param)
      );
      toast.success('Engineering parameter updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.error || 'Failed to update engineering parameter');
      throw error;
    }
  };

  const deleteEngineeringParameter = async (id) => {
    try {
      await engineeringParameterAPI.delete(id);
      setEngineeringParameters(prev => prev.filter(param => param._id !== id));
      toast.success('Engineering parameter deleted successfully');
    } catch (error) {
      toast.error(error.error || 'Failed to delete engineering parameter');
      throw error;
    }
  };

  // Load data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const value = {
    // State
    locations,
    buildingCategories,
    buildingTypes,
    buildingTypesFlat,
    floors,
    floorsFlat,
    rooms,
    engineeringServices,
    engineeringParameters,
    engineeringDisciplines,
    engineeringSubCategories,
    engineeringSubCategoriesFlat,
    engineeringCalculations,
    engineeringCalculationsFlat,
    products,
    productsFlat,
    productCapacities,
    productCapacitiesFlat,
    loading,
    
    // Actions
    loadAllData,
    
    // Locations
    createLocation,
    updateLocation,
    deleteLocation,
    
    // Building Categories
    createBuildingCategory,
    updateBuildingCategory,
    deleteBuildingCategory,
    
    // Building Types
    createBuildingType,
    updateBuildingType,
    deleteBuildingType,
    
    // Floors
    createFloor,
    updateFloor,
    deleteFloor,
    
    // Rooms
    createRoom,
    updateRoom,
    deleteRoom,
    
    // Engineering Disciplines
    createEngineeringDiscipline,
    updateEngineeringDiscipline,
    deleteEngineeringDiscipline,
    
    // Engineering SubCategories
    createEngineeringSubCategory,
    updateEngineeringSubCategory,
    deleteEngineeringSubCategory,
    
    // Engineering Calculations
    createEngineeringCalculation,
    updateEngineeringCalculation,
    deleteEngineeringCalculation,
    
    // Products
    createProduct,
    updateProduct,
    deleteProduct,
    
    // Product Capacities
    createProductCapacity,
    updateProductCapacity,
    deleteProductCapacity,
    
    // Engineering Services
    createEngineeringService,
    updateEngineeringService,
    deleteEngineeringService,
    
    // Engineering Parameters
    createEngineeringParameter,
    updateEngineeringParameter,
    deleteEngineeringParameter,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}; 