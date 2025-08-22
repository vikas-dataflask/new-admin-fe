import React from 'react';
import { useForm } from 'react-hook-form';
import { X, Save, Plus, Info } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import Breadcrumb from './Breadcrumb';

const DynamicForm = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  title,
  fields,
  loading = false,
  breadcrumb = null
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm({
    defaultValues: {
      engineeringCalculationType: 'Building',
      ...initialData
    }
  });

  const handleFormSubmit = async (data) => {
    // Ensure engineeringCalculationType has a value
    const processedData = {
      ...data,
      engineeringCalculationType: data.engineeringCalculationType || 'Building'
    };
    
    try {
      await onSubmit(processedData);
      reset();
      onClose();
    } catch (error) {
      // Error handling is done in the parent component
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  React.useEffect(() => {
    if (initialData) {
      // Ensure engineeringCalculationType has a default value if not present
      const dataWithDefaults = {
        ...initialData,
        engineeringCalculationType: initialData.engineeringCalculationType || 'Building'
      };
      reset(dataWithDefaults);
    } else {
      // Set default values for new forms
      const defaultValues = {
        engineeringCalculationType: 'Building'
      };
      reset(defaultValues);
    }
  }, [initialData, reset]);

  console.log('DynamicForm render - isOpen:', isOpen, 'title:', title);
  if (!isOpen) return null;

  const renderField = (field) => {
    const { name, label, type = 'text', required = false, options = [], info, value, disabled, ...rest } = field;

    const baseClasses = clsx(
      'input',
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
            {disabled ? (
              <input
                type="text"
                className={baseClasses}
                disabled={disabled}
                value={value || ''}
                readOnly
                {...rest}
              />
            ) : (
              <select
                {...register(name, { 
                  required: required && !disabled && `${label} is required`,
                  validate: (value) => {
                    if (name === 'engineeringCalculationType' && !value) {
                      return 'Engineering Calculation Type is required';
                    }
                    return true;
                  }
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
            )}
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
              {...rest}
            />
            {errors[name] && (
              <p className="text-sm text-red-600">{errors[name].message}</p>
            )}
          </div>
        );

      case 'number':
        return (
          <div key={name} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <input
              type="number"
              step="any"
              {...register(name, { 
                required: required && !disabled && `${label} is required`,
                min: rest.min && { value: rest.min, message: `${label} must be at least ${rest.min}` },
                max: rest.max && { value: rest.max, message: `${label} must be at most ${rest.max}` }
              })}
              className={baseClasses}
              disabled={disabled}
              {...rest}
            />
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

      case 'multiselect':
        return (
          <div key={name} className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              multiple
              {...register(name, { required: required && `${label} is required` })}
              className={baseClasses}
              {...rest}
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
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
            {disabled ? (
              <input
                type={type}
                className={baseClasses}
                disabled={disabled}
                value={value || ''}
                readOnly
                {...rest}
              />
            ) : (
              <input
                type={type}
                {...register(name, { required: required && !disabled && `${label} is required` })}
                className={baseClasses}
                disabled={disabled}
                {...rest}
              />
            )}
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
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {initialData ? 'Edit' : 'Add'} {title}
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Breadcrumb */}
        {breadcrumb && (
          <div className="px-6 pt-4">
            <Breadcrumb items={breadcrumb} />
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(renderField)}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex items-center space-x-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  {initialData ? <Save size={16} /> : <Plus size={16} />}
                  <span>{initialData ? 'Update' : 'Create'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DynamicForm; 