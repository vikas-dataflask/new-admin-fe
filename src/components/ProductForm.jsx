import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Save, Info } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { engineeringSubCategoryAPI } from '../services/api';

const ProductForm = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  title,
  engineeringDisciplines = [],
  loading = false
}) => {
  const [formSubcategories, setFormSubcategories] = useState([]);
  const [loadingSubcategories, setLoadingSubcategories] = useState(false);
  const [selectedDiscipline, setSelectedDiscipline] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue
  } = useForm({
    defaultValues: {
      ...initialData
    }
  });

  // Watch the discipline field to trigger subcategory loading
  const watchedDiscipline = watch('discipline_id');

  // Load subcategories when discipline changes
  useEffect(() => {
    if (watchedDiscipline && watchedDiscipline !== selectedDiscipline) {
      setSelectedDiscipline(watchedDiscipline);
      // Extract _id if discipline is an object, otherwise use as is
      const disciplineId = typeof watchedDiscipline === 'object' ? watchedDiscipline._id : watchedDiscipline;
      loadSubcategories(disciplineId);
      // Clear subcategory selection when discipline changes
      setValue('sub_category_id', '');
    }
  }, [watchedDiscipline, selectedDiscipline, setValue]);

  // Load subcategories for form when discipline changes
  const loadSubcategories = async (disciplineId) => {
    if (!disciplineId) {
      setFormSubcategories([]);
      return;
    }
    
    // Ensure we have a valid string ID
    const validDisciplineId = typeof disciplineId === 'object' ? disciplineId._id : disciplineId;
    
    if (!validDisciplineId) {
      setFormSubcategories([]);
      return;
    }
    
    setLoadingSubcategories(true);
    try {
      const response = await engineeringSubCategoryAPI.getByDiscipline(validDisciplineId);
      setFormSubcategories(response.data || []);
    } catch (error) {
      console.error('Error loading form subcategories:', error);
      toast.error('Failed to load subcategories');
    } finally {
      setLoadingSubcategories(false);
    }
  };

  const handleFormSubmit = async (data) => {
    try {
      await onSubmit(data);
      reset();
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
    }
  };

  const handleClose = () => {
    reset();
    setFormSubcategories([]);
    setSelectedDiscipline('');
    onClose();
  };

  // Reset form when initialData changes
  useEffect(() => {
    if (initialData) {
      reset(initialData);
      if (initialData.discipline_id) {
        setSelectedDiscipline(initialData.discipline_id);
        // Extract _id if discipline is an object, otherwise use as is
        const disciplineId = typeof initialData.discipline_id === 'object' ? initialData.discipline_id._id : initialData.discipline_id;
        loadSubcategories(disciplineId);
      }
    } else {
      reset({});
      setFormSubcategories([]);
      setSelectedDiscipline('');
    }
  }, [initialData, reset]);

  if (!isOpen) return null;

  const renderField = (field) => {
    const { name, label, type = 'text', required = false, options = [], info, placeholder, disabled, ...rest } = field;

    const baseClasses = clsx(
      'w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
      errors[name] && 'border-red-500 focus:ring-red-500',
      disabled && 'bg-gray-100 cursor-not-allowed'
    );

    switch (type) {
      case 'select':
        return (
          <div key={name} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              {...register(name, { 
                required: required && !disabled && `${label} is required`
              })}
              className={baseClasses}
              disabled={disabled}
              {...rest}
            >
              <option value="">Select {label}</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {info && (
              <div className="flex items-center space-x-1 text-xs text-blue-600">
                <Info className="w-3 h-3" />
                <span>{info}</span>
              </div>
            )}
            {errors[name] && (
              <p className="text-sm text-red-600">{errors[name].message}</p>
            )}
          </div>
        );

      case 'textarea':
        return (
          <div key={name} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <textarea
              {...register(name, { required: required && !disabled && `${label} is required` })}
              className={baseClasses}
              rows={3}
              placeholder={placeholder}
              {...rest}
            />
            {errors[name] && (
              <p className="text-sm text-red-600">{errors[name].message}</p>
            )}
          </div>
        );

      default:
        return (
          <div key={name} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type={type}
              {...register(name, { required: required && !disabled && `${label} is required` })}
              className={baseClasses}
              placeholder={placeholder}
              disabled={disabled}
              {...rest}
            />
            {errors[name] && (
              <p className="text-sm text-red-600">{errors[name].message}</p>
            )}
          </div>
        );
    }
  };

  const fields = [
    {
      name: 'discipline_id',
      label: 'Engineering Discipline',
      type: 'select',
      required: true,
      options: engineeringDisciplines.map(discipline => ({
        value: discipline._id,
        label: discipline.name
      }))
    },
    {
      name: 'sub_category_id',
      label: 'Engineering SubCategory',
      type: 'select',
      required: true,
      disabled: loadingSubcategories,
      options: formSubcategories.map(subCategory => ({
        value: subCategory._id,
        label: subCategory.name
      }))
    },
    {
      name: 'name',
      label: 'Product Name',
      type: 'text',
      required: true,
      placeholder: 'e.g., LED Panel Light, LED Downlight'
    },
    {
      name: 'mounting_type',
      label: 'Mounting Type',
      type: 'select',
      options: [
        { value: 'surface', label: 'Surface Mount' },
        { value: 'recessed', label: 'Recessed' },
        { value: 'pendant', label: 'Pendant' },
        { value: 'track', label: 'Track Mount' },
        { value: 'wall', label: 'Wall Mount' },
        { value: 'ceiling', label: 'Ceiling Mount' }
      ]
    },
    {
      name: 'application',
      label: 'Application',
      type: 'select',
      required: true,
      options: [
        { value: 'indoor', label: 'Indoor' },
        { value: 'outdoor', label: 'Outdoor' },
        { value: 'both', label: 'Both' }
      ]
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Enter product description...'
    }
  ];

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {fields.map(renderField)}
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm; 