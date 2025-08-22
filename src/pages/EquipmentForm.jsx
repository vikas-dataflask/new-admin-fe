import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Save, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const EquipmentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [equipmentTypes, setEquipmentTypes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedEquipmentType, setSelectedEquipmentType] = useState('');
  const [equipmentSchema, setEquipmentSchema] = useState(null);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const [formData, setFormData] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    fetchCategories();
    if (id) {
      setIsEditMode(true);
      fetchEquipment(id);
    }
  }, [id]);

  // Sync form values when state changes
  useEffect(() => {
    if (selectedCategory && selectedEquipmentType) {
      // Update form values when both category and equipment type are selected
      // This will be handled by the Formik enableReinitialize prop
    }
  }, [selectedCategory, selectedEquipmentType]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/schema/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const fetchEquipmentTypes = async (category) => {
    try {
      const response = await axios.get(`/api/schema/categories/${category}/equipment-types`);
      setEquipmentTypes(response.data);
    } catch (error) {
      console.error('Error fetching equipment types:', error);
      toast.error('Failed to load equipment types');
    }
  };

  const fetchEquipmentSchema = async (equipmentType) => {
    try {
      const response = await axios.get(`/api/schema/equipment-types/${equipmentType}`);
      setEquipmentSchema(response.data.schema);
    } catch (error) {
      console.error('Error fetching equipment schema:', error);
      toast.error('Failed to load equipment schema');
    }
  };

  const fetchEquipment = useCallback(async (equipmentId) => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/equipment/${equipmentId}`);
      const equipment = response.data;
      
      setSelectedCategory(equipment.category);
      setSelectedEquipmentType(equipment.equipmentType);
      await fetchEquipmentTypes(equipment.category);
      await fetchEquipmentSchema(equipment.equipmentType);
      
      setFormData({
        manufacturer: equipment.manufacturer,
        modelNumber: equipment.modelNumber,
        technicalSpecifications: equipment.technicalSpecifications
      });
    } catch (error) {
      console.error('Error fetching equipment:', error);
      toast.error('Failed to load equipment data');
      navigate('/equipment');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSelectedEquipmentType('');
    setEquipmentTypes([]);
    setEquipmentSchema(null);
    if (category) {
      fetchEquipmentTypes(category);
    }
  };

  const handleEquipmentTypeChange = (equipmentType) => {
    setSelectedEquipmentType(equipmentType);
    if (equipmentType) {
      fetchEquipmentSchema(equipmentType);
    }
  };

  const generateInitialValues = () => {
    if (!equipmentSchema) return {};
    
    const values = {};
    Object.keys(equipmentSchema).forEach(fieldName => {
      const field = equipmentSchema[fieldName];
      if (field.type === 'object') {
        values[fieldName] = {};
        Object.keys(field.fields).forEach(nestedField => {
          values[fieldName][nestedField] = '';
        });
      } else if (field.type === 'checkbox') {
        values[fieldName] = false;
      } else {
        values[fieldName] = '';
      }
    });
    
    return values;
  };

  const generateValidationSchema = () => {
    const validationFields = {
      category: Yup.string().required('Category is required'),
      equipmentType: Yup.string().required('Equipment type is required'),
      manufacturer: Yup.string().required('Manufacturer is required'),
      modelNumber: Yup.string().required('Model number is required')
    };
    
    // Only add technical specifications validation if schema is available
    if (equipmentSchema) {
      Object.keys(equipmentSchema).forEach(fieldName => {
        const field = equipmentSchema[fieldName];
        let fieldValidation;
        
        // Start with the appropriate Yup type
        if (field.type === 'number') {
          fieldValidation = Yup.number();
        } else if (field.type === 'text') {
          fieldValidation = Yup.string();
        } else if (field.type === 'checkbox') {
          fieldValidation = Yup.boolean();
        } else if (field.type === 'object') {
          const nestedValidation = {};
          Object.keys(field.fields).forEach(nestedField => {
            const nestedFieldConfig = field.fields[nestedField];
            if (nestedFieldConfig.required) {
              nestedValidation[nestedField] = Yup.number().required(`${nestedFieldConfig.label} is required`);
            } else {
              nestedValidation[nestedField] = Yup.number();
            }
          });
          fieldValidation = Yup.object(nestedValidation);
        } else {
          fieldValidation = Yup.mixed();
        }
        
        // Add required validation if needed
        if (field.required) {
          fieldValidation = fieldValidation.required(`${field.label} is required`);
        }
        
        validationFields[fieldName] = fieldValidation;
      });
    }
    
    return Yup.object(validationFields);
  };

  const renderField = (fieldName, field, values, setFieldValue) => {
    
    switch (field.type) {
      case 'text':
        return (
          <Field
            name={fieldName}
            type="text"
            className="input-field"
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );
        
      case 'number':
        return (
          <div className="relative">
            <Field
              name={fieldName}
              type="number"
              className="input-field pr-16"
              placeholder={`Enter ${field.label.toLowerCase()}`}
            />
            {field.unit && (
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                {field.unit}
              </span>
            )}
          </div>
        );
        
      case 'select':
        return (
          <Field
            name={fieldName}
            as="select"
            className="select-field"
          >
            <option value="">Select {field.label.toLowerCase()}</option>
            {field.options.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Field>
        );
        
      case 'checkbox':
        return (
          <div className="flex items-center">
            <Field
              name={fieldName}
              type="checkbox"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label className="ml-2 text-sm text-gray-700">
              {field.label}
            </label>
          </div>
        );
        
      case 'object':
        return (
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <label className="block text-sm font-medium text-gray-700">
              {field.label}
            </label>
            {Object.keys(field.fields).map(nestedField => {
              const nestedFieldConfig = field.fields[nestedField];
              return (
                <div key={nestedField} className="ml-4">
                  <label className="block text-sm text-gray-600 mb-1">
                    {nestedFieldConfig.label}
                  </label>
                  <Field
                    name={`${fieldName}.${nestedField}`}
                    type="number"
                    className="input-field pr-16"
                    placeholder={`Enter ${nestedFieldConfig.label.toLowerCase()}`}
                  />
                  {nestedFieldConfig.unit && (
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
                      {nestedFieldConfig.unit}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        );
        
      default:
        return null;
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setLoading(true);
      
      const equipmentData = {
        category: values.category,
        equipmentType: values.equipmentType,
        manufacturer: values.manufacturer,
        modelNumber: values.modelNumber,
        technicalSpecifications: values.technicalSpecifications
      };
      
      if (isEditMode) {
        await axios.put(`/api/equipment/${id}`, equipmentData);
        toast.success('Equipment updated successfully');
      } else {
        await axios.post('/api/equipment', equipmentData);
        toast.success('Equipment created successfully');
      }
      
      navigate('/equipment');
    } catch (error) {
      console.error('Error saving equipment:', error);
      toast.error(error.response?.data?.error || 'Failed to save equipment');
    } finally {
      setLoading(false);
      setSubmitting(false);
    }
  };

  const initialValues = {
    category: selectedCategory || '',
    equipmentType: selectedEquipmentType || '',
    manufacturer: formData?.manufacturer || '',
    modelNumber: formData?.modelNumber || '',
    technicalSpecifications: formData?.technicalSpecifications || generateInitialValues()
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? 'Edit Equipment' : 'Add New Equipment'}
          </h1>
        </div>
        
        <button
          onClick={() => setShowJsonPreview(!showJsonPreview)}
          className="btn-secondary"
        >
          {showJsonPreview ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
          {showJsonPreview ? 'Hide' : 'Show'} JSON Preview
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="space-y-6">
          <Formik
            initialValues={initialValues}
            validationSchema={generateValidationSchema()}
            onSubmit={handleSubmit}
            enableReinitialize
          >
            {({ values, setFieldValue, isValid, dirty }) => (
              <Form className="space-y-6">
                {/* Basic Information */}
                <div className="card">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <Field
                        name="category"
                        as="select"
                        className="select-field"
                        onChange={(e) => {
                          const value = e.target.value;
                          handleCategoryChange(value);
                          setFieldValue('category', value);
                          setFieldValue('equipmentType', '');
                        }}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map(category => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage name="category" component="div" className="text-red-500 text-sm mt-1" />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Equipment Type *
                      </label>
                      <Field
                        name="equipmentType"
                        as="select"
                        className="select-field"
                        onChange={(e) => {
                          const value = e.target.value;
                          handleEquipmentTypeChange(value);
                          setFieldValue('equipmentType', value);
                        }}
                        disabled={!values.category}
                        required
                      >
                        <option value="">Select Equipment Type</option>
                        {equipmentTypes.map(type => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage name="equipmentType" component="div" className="text-red-500 text-sm mt-1" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Manufacturer *
                      </label>
                      <Field
                        name="manufacturer"
                        type="text"
                        className="input-field"
                        placeholder="Enter manufacturer name"
                      />
                      <ErrorMessage name="manufacturer" component="div" className="text-red-500 text-sm mt-1" />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Model Number *
                      </label>
                      <Field
                        name="modelNumber"
                        type="text"
                        className="input-field"
                        placeholder="Enter model number"
                      />
                      <ErrorMessage name="modelNumber" component="div" className="text-red-500 text-sm mt-1" />
                    </div>
                  </div>
                </div>

                {/* Technical Specifications */}
                {equipmentSchema && (
                  <div className="card">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Technical Specifications</h2>
                    
                    <div className="space-y-4">
                      {Object.keys(equipmentSchema).map(fieldName => {
                        const field = equipmentSchema[fieldName];
                        return (
                          <div key={fieldName}>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              {field.label}
                              {field.required && <span className="text-red-500 ml-1">*</span>}
                            </label>
                            {renderField(fieldName, field, values, setFieldValue)}
                            <ErrorMessage name={fieldName} component="div" className="text-red-500 text-sm mt-1" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                                  <div className="flex justify-end">
                    <button
                    type="submit"
                    disabled={!isValid || !dirty || loading}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {loading ? 'Saving...' : (isEditMode ? 'Update Equipment' : 'Create Equipment')}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>

        {/* JSON Preview */}
        {showJsonPreview && (
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">JSON Preview</h2>
            <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
              {JSON.stringify({
                category: selectedCategory,
                equipmentType: selectedEquipmentType,
                manufacturer: formData?.manufacturer || '',
                modelNumber: formData?.modelNumber || '',
                technicalSpecifications: formData?.technicalSpecifications || generateInitialValues()
              }, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default EquipmentForm;
