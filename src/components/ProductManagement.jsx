import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Edit, Trash2, Search, ChevronDown, ChevronRight, Package, Zap, Grid, List, Upload, Download } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { productAPI, productCapacityAPI } from '../services/api';
import { useGetCapacitiesByProductQuery, useGetSubcategoriesByDisciplineQuery } from '../redux/api/apiSlice';
import DynamicForm from './DynamicForm';
import ProductForm from './ProductForm';
import toast from 'react-hot-toast';

const ProductManagement = () => {
  const { 
    engineeringDisciplines, 
    engineeringSubCategoriesFlat, 
    productsFlat,
    productCapacitiesFlat,
    createProduct, 
    updateProduct, 
    deleteProduct,
    createProductCapacity,
    updateProductCapacity,
    deleteProductCapacity,
    loading 
  } = useData();
  
  // State for cascading dropdowns
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [selectedCapacity, setSelectedCapacity] = useState('');
  const [productsForSubCategory, setProductsForSubCategory] = useState([]);
  const [serverFilteredProducts, setServerFilteredProducts] = useState([]);
  const [loadingFilteredProducts, setLoadingFilteredProducts] = useState(false);
  
  // New state for hierarchy-based product filtering
  const [hierarchyFilteredProducts, setHierarchyFilteredProducts] = useState([]);
  const [loadingHierarchyProducts, setLoadingHierarchyProducts] = useState(false);
  const [hierarchySearchTerm, setHierarchySearchTerm] = useState('');
  

  
  // State for forms and UI
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [isCapacityFormOpen, setIsCapacityFormOpen] = useState(false);
  const [isAddCapacityFormOpen, setIsAddCapacityFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCapacity, setEditingCapacity] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingSubCategories, setLoadingSubCategories] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // New state for view toggle
  const [viewMode, setViewMode] = useState('all'); // 'all' or 'filtered'
  const [allProductsSearchTerm, setAllProductsSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('products'); // 'products', 'capacities', 'import'

  // Tabs definition
  const tabs = [
    { id: 'products', label: '📦 Products', icon: <Package className="w-4 h-4" /> },
    { id: 'capacities', label: '⚡ Capacities', icon: <Zap className="w-4 h-4" /> },
    { id: 'import', label: '📥 Import', icon: <Upload className="w-4 h-4" /> }
  ];


  // RTK Query for Subcategories
  const { data: subcategories = [], isLoading: loadingSubcategoriesRTK } = useGetSubcategoriesByDisciplineQuery(
    selectedDiscipline || null,
    { skip: !selectedDiscipline }
  );

  // RTK Query for Capacities
  const { data: capacities = [], isLoading: loadingCapacitiesRTK } = useGetCapacitiesByProductQuery(
    selectedProduct || null,
    { skip: !selectedProduct }
  );

  // Handle form field updates when editing a product
  useEffect(() => {
    if (editingProduct) {
      // Set the discipline and subcategory when editing
      if (editingProduct.discipline_id) {
        const disciplineId = editingProduct.discipline_id._id || editingProduct.discipline_id;
        setSelectedDiscipline(disciplineId);
      }
      if (editingProduct.sub_category_id) {
        const subCategoryId = editingProduct.sub_category_id._id || editingProduct.sub_category_id;
        setSelectedSubCategory(subCategoryId);
      }
    }
  }, [editingProduct]);

  // Fetch filtered products when any filter changes
  useEffect(() => {
    fetchFilteredProducts();
  }, [selectedDiscipline, selectedSubCategory, selectedProduct, selectedManufacturer, selectedCapacity, searchTerm]);

  // Fetch products by hierarchy when discipline, subcategory, or product type changes
  useEffect(() => {
    fetchProductsByHierarchy();
  }, [selectedDiscipline, selectedSubCategory, selectedProduct]);





  // Capacity form fields
  const capacityFields = useMemo(() => [
    {
      name: 'product_id',
      label: 'Product',
      type: 'select',
      required: true,
      options: productsForSubCategory.map(product => ({
        value: product._id,
        label: product.name
      }))
    },
    {
      name: 'rating',
      label: 'Capacity Rating',
      type: 'text',
      required: true,
      placeholder: 'e.g., 18W, 2.0 TR, 1000 CFM'
    },
    {
      name: 'model_no',
      label: 'Model Number',
      type: 'text',
      placeholder: 'e.g., LED-18W-PANEL-001'
    },
    {
      name: 'manufacturer',
      label: 'Manufacturer',
      type: 'text',
      placeholder: 'e.g., Philips, Havells'
    },
    {
      name: 'voltage',
      label: 'Voltage',
      type: 'text',
      placeholder: 'e.g., 220V, 415V'
    },
    {
      name: 'current',
      label: 'Current',
      type: 'text',
      placeholder: 'e.g., 10A, 32A'
    },
    {
      name: 'power',
      label: 'Power',
      type: 'text',
      placeholder: 'e.g., 18W, 2.0 kW'
    },
    {
      name: 'dimensions',
      label: 'Dimensions',
      type: 'text',
      placeholder: 'e.g., 600x600mm, 12"x12"'
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Enter capacity description...'
    }
  ], [productsForSubCategory]);

  // New capacity form fields (for hierarchy-based creation)
  const newCapacityFields = useMemo(() => [
    {
      name: 'capacity_value',
      label: 'Capacity Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., 28W, 1.2 TR, 100 kVA'
    },
    {
      name: 'unit',
      label: 'Unit',
      type: 'select',
      required: false,
      options: [
        { value: 'W', label: 'Watt (W)' },
        { value: 'kW', label: 'Kilowatt (kW)' },
        { value: 'TR', label: 'Ton of Refrigeration (TR)' },
        { value: 'kVA', label: 'Kilovolt-Ampere (kVA)' },
        { value: 'CFM', label: 'Cubic Feet per Minute (CFM)' },
        { value: 'L/s', label: 'Liters per Second (L/s)' },
        { value: 'A', label: 'Ampere (A)' },
        { value: 'V', label: 'Volt (V)' },
        { value: 'mm', label: 'Millimeter (mm)' },
        { value: 'm', label: 'Meter (m)' },
        { value: 'Other', label: 'Other' }
      ]
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Enter capacity description (optional)...'
    }
  ], []);



  // Load products for selected subcategory
  const loadProductsForSubCategory = async (subCategoryId) => {
    if (!subCategoryId) {
      setProductsForSubCategory([]);
      return;
    }
    
    setLoadingProducts(true);
    try {
      const response = await productAPI.getBySubCategory(subCategoryId);
      setProductsForSubCategory(response.data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoadingProducts(false);
    }
  };



  // Function to fetch filtered products from server
  const fetchFilteredProducts = async () => {
    const filters = {};
    
    if (selectedDiscipline) filters.discipline_id = selectedDiscipline;
    if (selectedSubCategory) filters.sub_category_id = selectedSubCategory;
    if (selectedProduct) filters.product_type_id = selectedProduct;
    if (selectedManufacturer) filters.manufacturer_id = selectedManufacturer;
    if (selectedCapacity) filters.capacity_id = selectedCapacity;
    if (searchTerm) filters.search = searchTerm;
    
    // Only fetch if we have at least one filter
    if (Object.keys(filters).length === 0) {
      setServerFilteredProducts([]);
      return;
    }
    
    setLoadingFilteredProducts(true);
    try {
      const response = await productAPI.getFiltered(filters);
      setServerFilteredProducts(response.data || []);
    } catch (error) {
      console.error('Error fetching filtered products:', error);
      toast.error('Failed to fetch filtered products');
      setServerFilteredProducts([]);
    } finally {
      setLoadingFilteredProducts(false);
    }
  };

  // Function to fetch products by hierarchy (discipline -> subcategory -> product type)
  const fetchProductsByHierarchy = async () => {
    // Only fetch if we have at least discipline selected
    if (!selectedDiscipline) {
      setHierarchyFilteredProducts([]);
      return;
    }
    
    setLoadingHierarchyProducts(true);
    try {
      const response = await productAPI.getByHierarchy(
        selectedDiscipline,
        selectedSubCategory,
        selectedProduct
      );
      setHierarchyFilteredProducts(response.data || []);
    } catch (error) {
      console.error('Error fetching products by hierarchy:', error);
      toast.error('Failed to fetch products by hierarchy');
      setHierarchyFilteredProducts([]);
    } finally {
      setLoadingHierarchyProducts(false);
    }
  };

  // Event handlers
  const handleDisciplineChange = (e) => {
    const disciplineId = e.target.value;
    setSelectedDiscipline(disciplineId);
    setSelectedSubCategory('');
    setSelectedProduct('');
    setSelectedManufacturer('');
    setSelectedCapacity('');
    setProductsForSubCategory([]);
    setServerFilteredProducts([]);
    setHierarchyFilteredProducts([]);
  };

  const handleSubCategoryChange = (e) => {
    const subCategoryId = e.target.value;
    setSelectedSubCategory(subCategoryId);
    setSelectedProduct('');
    setSelectedManufacturer('');
    setSelectedCapacity('');
    loadProductsForSubCategory(subCategoryId);
    setServerFilteredProducts([]);
    setHierarchyFilteredProducts([]);
  };

  const handleProductChange = (e) => {
    setSelectedProduct(e.target.value);
    setSelectedManufacturer('');
    setSelectedCapacity('');
    setHierarchyFilteredProducts([]);
  };

  const handleManufacturerChange = (e) => {
    setSelectedManufacturer(e.target.value);
    setSelectedCapacity('');
  };

  const handleCapacityChange = (e) => {
    setSelectedCapacity(e.target.value);
  };

  // Clear all filters function
  const clearAllFilters = () => {
    setSelectedDiscipline('');
    setSelectedSubCategory('');
    setSelectedProduct('');
    setSelectedManufacturer('');
    setSelectedCapacity('');
    setSearchTerm('');
    setHierarchySearchTerm('');
    setProductsForSubCategory([]);
    setServerFilteredProducts([]);
    setHierarchyFilteredProducts([]);
  };

  // Form submission handlers
  const handleProductSubmit = async (data) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, data);
        toast.success('Product updated successfully');
      } else {
        await createProduct(data);
        toast.success('Product created successfully');
      }
      handleCloseProductForm();
      // Refresh both the filtered list and the subcategory-specific list
      // loadAllProducts(); // This line is removed as productsFlat is now in DataContext
      if (selectedSubCategory) {
        loadProductsForSubCategory(selectedSubCategory);
      }
    } catch (error) {
      console.error('Error submitting product:', error);
    }
  };

  const handleCapacitySubmit = async (data) => {
    try {
      if (editingCapacity) {
        await updateProductCapacity(editingCapacity._id, data);
        toast.success('Capacity updated successfully');
      } else {
        await createProductCapacity(data);
        toast.success('Capacity created successfully');
      }
      handleCloseCapacityForm();
    } catch (error) {
      console.error('Error submitting capacity:', error);
    }
  };

  const handleNewCapacitySubmit = async (data) => {
    try {
      // Add hierarchy context to the capacity data
      const capacityData = {
        ...data,
        product_id: selectedProduct,
        discipline_id: selectedDiscipline,
        sub_category_id: selectedSubCategory
      };
      
      await createProductCapacity(capacityData);
      toast.success(`Capacity '${data.capacity_value}' added successfully!`);
      
      // Close the form
      handleCloseAddCapacityForm();
      
      // Refresh the capacities dropdown by refetching
      // The RTK Query will automatically refetch when the cache is invalidated
      
    } catch (error) {
      console.error('Error creating new capacity:', error);
      toast.error('Failed to create capacity. Please try again.');
    }
  };

  // Edit and delete handlers
  const handleProductEdit = (item) => {
    setEditingProduct(item);
    setIsProductFormOpen(true);
  };

  const handleProductDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(id);
        toast.success('Product deleted successfully');
        // Refresh both the filtered list and the subcategory-specific list
        // loadAllProducts(); // This line is removed as productsFlat is now in DataContext
        if (selectedSubCategory) {
          loadProductsForSubCategory(selectedSubCategory);
        }
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleCapacityEdit = (item) => {
    setEditingCapacity(item);
    setIsCapacityFormOpen(true);
  };

  const handleCapacityDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product capacity?')) {
      try {
        await deleteProductCapacity(id);
        toast.success('Capacity deleted successfully');
      } catch (error) {
        console.error('Error deleting capacity:', error);
      }
    }
  };

  const handleCloseProductForm = () => {
    setIsProductFormOpen(false);
    setEditingProduct(null);
  };

  const handleCloseCapacityForm = () => {
    setIsCapacityFormOpen(false);
    setEditingCapacity(null);
  };

  const handleCloseAddCapacityForm = () => {
    setIsAddCapacityFormOpen(false);
  };

  // Filter capacities based on search term
  const filteredCapacities = (Array.isArray(capacities) ? capacities : []).filter(capacity =>
    capacity.rating.toLowerCase().includes(searchTerm.toLowerCase()) ||
    capacity.model_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    capacity.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter all products based on search term
  const filteredAllProducts = (Array.isArray(productsFlat) ? productsFlat : []).filter(product =>
    product.name.toLowerCase().includes(allProductsSearchTerm.toLowerCase()) ||
    product.description?.toLowerCase().includes(allProductsSearchTerm.toLowerCase()) ||
    product.mounting_type?.toLowerCase().includes(allProductsSearchTerm.toLowerCase()) ||
    product.application?.toLowerCase().includes(allProductsSearchTerm.toLowerCase())
  );

  // Use server-filtered products instead of client-side filtering
  const filteredProducts = serverFilteredProducts;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
              <p className="text-sm text-gray-600 mt-1">Define and manage products and their capacities</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setIsProductFormOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Enhanced Filter Bar - Horizontal Layout */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-wrap items-end gap-4">
            {/* Engineering Discipline Dropdown */}
            <div className="flex flex-col min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Engineering Discipline</label>
              <select
                value={selectedDiscipline}
                onChange={handleDisciplineChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Disciplines</option>
                {engineeringDisciplines.map(discipline => (
                  <option key={discipline._id} value={discipline._id}>
                    {discipline.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Engineering SubCategory Dropdown */}
            <div className="flex flex-col min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Engineering SubCategory</label>
              <select
                value={selectedSubCategory}
                onChange={handleSubCategoryChange}
                disabled={!selectedDiscipline || loadingSubcategoriesRTK}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All SubCategories</option>
                {(Array.isArray(subcategories) ? subcategories : []).map(subCategory => (
                  <option key={subCategory._id} value={subCategory._id}>
                    {subCategory.name}
                  </option>
                ))}
              </select>
              {loadingSubcategoriesRTK && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Product Dropdown */}
            <div className="flex flex-col min-w-[180px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Product</label>
              <select
                value={selectedProduct}
                onChange={handleProductChange}
                disabled={!selectedSubCategory || loadingProducts}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All Products</option>
                {productsForSubCategory.map(product => (
                  <option key={product._id} value={product._id}>
                    {product.name}
                  </option>
                ))}
              </select>
              {loadingProducts && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
            </div>

            {/* Manufacturer Dropdown */}
            <div className="flex flex-col min-w-[180px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Manufacturer</label>
              <select
                value={selectedManufacturer}
                onChange={handleManufacturerChange}
                disabled={!selectedProduct}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All Manufacturers</option>
                {Array.isArray(capacities) ? capacities
                  .filter(capacity => capacity.manufacturer)
                  .map(capacity => capacity.manufacturer)
                  .filter((manufacturer, index, arr) => arr.indexOf(manufacturer) === index)
                  .map(manufacturer => (
                    <option key={manufacturer} value={manufacturer}>
                      {manufacturer}
                    </option>
                  )) : []
                }
              </select>
            </div>

            {/* Capacity Dropdown */}
            <div className="flex flex-col min-w-[180px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
              <select
                value={selectedCapacity}
                onChange={handleCapacityChange}
                disabled={!selectedProduct || loadingCapacitiesRTK}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
              >
                <option value="">All Capacities</option>
                {(Array.isArray(capacities) ? capacities : []).map(capacity => (
                  <option key={capacity._id} value={capacity._id}>
                    {capacity.rating} - {capacity.model_no || 'No Model'}
                  </option>
                ))}
              </select>
              {loadingCapacitiesRTK && (
                <div className="mt-1 text-xs text-gray-500">Loading...</div>
              )}
              
              {/* Add New Capacity Button */}
              {selectedProduct && (
                <button
                  onClick={() => setIsAddCapacityFormOpen(true)}
                  className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add New Capacity
                </button>
              )}
            </div>

            {/* Search Field */}
            <div className="flex flex-col min-w-[250px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Reset Filters Button */}
            <div className="flex flex-col justify-end">
              <button
                onClick={() => {
                  setSelectedDiscipline('');
                  setSelectedSubCategory('');
                  setSelectedProduct('');
                  setSelectedManufacturer('');
                  setSelectedCapacity('');
                  setSearchTerm('');
                  setProductsForSubCategory([]);
                  setServerFilteredProducts([]);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Statistics Bar */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Total Products:</span>
                  <span className="font-medium text-gray-900">
                    {loadingFilteredProducts ? 'Loading...' : filteredProducts.length}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Discipline:</span>
                  <span className="font-medium text-gray-900">
                    {selectedDiscipline ? engineeringDisciplines.find(d => d._id === selectedDiscipline)?.name : 'All'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected SubCategory:</span>
                  <span className="font-medium text-gray-900">
                    {selectedSubCategory ? (Array.isArray(subcategories) ? subcategories : []).find(sc => sc._id === selectedSubCategory)?.name : 'All'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Product:</span>
                  <span className="font-medium text-gray-900">
                    {selectedProduct ? productsForSubCategory.find(p => p._id === selectedProduct)?.name : 'All'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Manufacturer:</span>
                  <span className="font-medium text-gray-900">
                    {selectedManufacturer || 'All'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600">Selected Capacity:</span>
                  <span className="font-medium text-gray-900">
                    {selectedCapacity ? (Array.isArray(capacities) ? capacities : []).find(c => c._id === selectedCapacity)?.rating : 'All'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode(viewMode === 'all' ? 'filtered' : 'all')}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {viewMode === 'all' ? <Grid className="w-3 h-3 mr-1" /> : <List className="w-3 h-3 mr-1" />}
                  {viewMode === 'all' ? 'Filtered' : 'All'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="w-full">
          {activeTab === 'products' && (
            <div>
              {loadingFilteredProducts ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Loading filtered products...</span>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                  <p className="text-gray-600 mb-6">
                    {selectedDiscipline || selectedSubCategory 
                      ? `No products found for the selected filters. Try adjusting your discipline and subcategory selections.`
                      : 'Select an Engineering Discipline and SubCategory to view related products, or add your first product.'
                    }
                  </p>
                  <div className="flex justify-center space-x-3">
                    <button
                      onClick={() => setIsProductFormOpen(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Product
                    </button>
                    {selectedDiscipline || selectedSubCategory || selectedProduct || selectedManufacturer || selectedCapacity ? (
                      <button
                        onClick={clearAllFilters}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Clear All Filters
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : (
                /* Product List */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <div key={product._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <Package className="w-6 h-6 text-blue-600" />
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {product.sub_category_id?.name || 'Unknown SubCategory'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {product.mounting_type && (
                            <div className="flex items-center text-sm text-gray-600">
                              <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-1 rounded">
                                {product.mounting_type}
                              </span>
                            </div>
                          )}
                          {product.description && (
                            <p className="text-sm text-gray-600">{product.description}</p>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
                                {product.discipline_id?.name || 'Unknown'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleProductEdit(product)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit product"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleProductDelete(product._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete product"
                              >
                                <Trash2 className="w-4 h-4" />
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
          )}

          {/* Hierarchy-Based Product Display */}
          {selectedDiscipline && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Products by Hierarchy</h3>
                  <p className="text-sm text-gray-600">
                    {selectedDiscipline && (
                      <>
                        Discipline: <span className="font-medium">{engineeringDisciplines.find(d => d._id === selectedDiscipline)?.name}</span>
                        {selectedSubCategory && (
                          <> → SubCategory: <span className="font-medium">{subcategories.find(s => s._id === selectedSubCategory)?.name}</span></>
                        )}
                        {selectedProduct && (
                          <> → Product: <span className="font-medium">{productsFlat.find(p => p._id === selectedProduct)?.name}</span></>
                        )}
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={hierarchySearchTerm}
                      onChange={(e) => setHierarchySearchTerm(e.target.value)}
                      className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                  <button
                    onClick={clearAllFilters}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>

              {loadingHierarchyProducts ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-gray-600">Loading products...</span>
                </div>
              ) : hierarchyFilteredProducts.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                  <p className="text-gray-600">
                    {selectedDiscipline 
                      ? `No products found for the selected hierarchy. Try selecting a different discipline, subcategory, or product type.`
                      : 'Select an Engineering Discipline to view related products.'
                    }
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {hierarchyFilteredProducts
                    .filter(product => 
                      !hierarchySearchTerm || 
                      product.name.toLowerCase().includes(hierarchySearchTerm.toLowerCase()) ||
                      product.description?.toLowerCase().includes(hierarchySearchTerm.toLowerCase()) ||
                      product.mounting_type?.toLowerCase().includes(hierarchySearchTerm.toLowerCase())
                    )
                    .map((product) => (
                    <div key={product._id} className="bg-gray-50 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <Package className="w-6 h-6 text-green-600" />
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                {product.sub_category_id?.name || 'Unknown SubCategory'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {product.mounting_type && (
                            <div className="flex items-center text-sm text-gray-600">
                              <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-1 rounded">
                                {product.mounting_type}
                              </span>
                            </div>
                          )}
                          {product.description && (
                            <p className="text-sm text-gray-600">{product.description}</p>
                          )}
                          {product.capacityCount > 0 && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Zap className="w-4 h-4 mr-1 text-yellow-500" />
                              <span>{product.capacityCount} capacity options</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                {product.discipline_id?.name || 'Unknown'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleProductEdit(product)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit product"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleProductDelete(product._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete product"
                              >
                                <Trash2 className="w-4 h-4" />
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
          )}

          {activeTab === 'capacities' && (
            <div>
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : capacities.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                  <Zap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No capacities found</h3>
                  <p className="text-gray-600 mb-6">Get started by adding your first capacity or selecting a product.</p>
                  <button
                    onClick={() => setIsCapacityFormOpen(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Capacity
                  </button>
                </div>
              ) : (
                /* Capacity List */
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {capacities.map((capacity) => (
                    <div key={capacity._id} className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <Zap className="w-6 h-6 text-yellow-600" />
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">{capacity.capacity_value}</h3>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                {capacity.unit || 'Unit'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {capacity.description && (
                            <p className="text-sm text-gray-600">{capacity.description}</p>
                          )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                                {capacity.product_id?.name || 'Unknown Product'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleCapacityEdit(capacity)}
                                className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                                title="Edit capacity"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleCapacityDelete(capacity._id)}
                                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                title="Delete capacity"
                              >
                                <Trash2 className="w-4 h-4" />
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
          )}

          {activeTab === 'import' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Import Products</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Upload CSV or Excel file</h3>
                <p className="text-gray-600 mb-6">Drag and drop your file here, or click to browse</p>
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <Download className="w-4 h-4 mr-2" />
                  Download Template
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Form Modals */}
        <ProductForm
          isOpen={isProductFormOpen}
          onClose={handleCloseProductForm}
          onSubmit={handleProductSubmit}
          initialData={editingProduct}
          title={editingProduct ? "Edit Product" : "Add New Product"}
          engineeringDisciplines={engineeringDisciplines}
          loading={loading}
        />

        <DynamicForm
          key={`capacity-form-${selectedProduct}`}
          isOpen={isCapacityFormOpen}
          onClose={handleCloseCapacityForm}
          onSubmit={handleCapacitySubmit}
          initialData={editingCapacity}
          title={editingCapacity ? "Edit Product Capacity" : "Add New Product Capacity"}
          fields={capacityFields}
          loading={loading}
        />

        {/* New Capacity Form Modal */}
        <DynamicForm
          key={`new-capacity-form-${selectedProduct}`}
          isOpen={isAddCapacityFormOpen}
          onClose={handleCloseAddCapacityForm}
          onSubmit={handleNewCapacitySubmit}
          initialData={null}
          title="Add New Capacity"
          fields={newCapacityFields}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default ProductManagement;