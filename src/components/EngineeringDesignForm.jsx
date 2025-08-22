import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { ChevronRight, ChevronLeft, Calculator, MapPin, Building } from 'lucide-react';
import toast from 'react-hot-toast';

const EngineeringDesignForm = () => {
  const {
    locations,
    buildingCategories,
    buildingTypesFlat,
    engineeringDisciplines,
    engineeringSubCategoriesFlat,
    engineeringCalculationsFlat,
    loading
  } = useData();

  // Step 1: Initial selections state
  const [selections, setSelections] = useState({
    discipline: '',
    subCategory: '',
    calculation: '',
    location: '',
    buildingCategory: '',
    buildingType: ''
  });

  // Step 2: Dynamic calculation fields state
  const [calculationFields, setCalculationFields] = useState([]);
  const [calculationData, setCalculationData] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoadingFields, setIsLoadingFields] = useState(false);

  // Filtered data based on selections
  const filteredSubCategories = engineeringSubCategoriesFlat.filter(
    sub => sub.discipline_id && sub.discipline_id._id === selections.discipline
  );

  const filteredCalculations = engineeringCalculationsFlat.filter(
    calc => calc.sub_category_id && calc.sub_category_id._id === selections.subCategory
  );

  const filteredBuildingTypes = buildingTypesFlat.filter(
    type => type.category_id && type.category_id._id === selections.buildingCategory
  );

  // Handle selection changes
  const handleSelectionChange = (field, value) => {
    setSelections(prev => {
      const newSelections = { ...prev, [field]: value };
      
      // Reset dependent fields
      if (field === 'discipline') {
        newSelections.subCategory = '';
        newSelections.calculation = '';
      } else if (field === 'subCategory') {
        newSelections.calculation = '';
      } else if (field === 'buildingCategory') {
        newSelections.buildingType = '';
      }
      
      return newSelections;
    });
  };

  // Check if all step 1 selections are complete
  const isStep1Complete = Object.values(selections).every(value => value !== '');

  // Load calculation fields when calculation is selected
  useEffect(() => {
    if (selections.calculation && currentStep === 2) {
      loadCalculationFields();
    }
  }, [selections.calculation, currentStep]);

  const loadCalculationFields = async () => {
    if (!selections.discipline || !selections.subCategory || !selections.calculation) return;

    setIsLoadingFields(true);
    try {
      // Get discipline and subcategory names
      const discipline = engineeringDisciplines.find(d => d._id === selections.discipline);
      const subCategory = engineeringSubCategoriesFlat.find(s => s._id === selections.subCategory);
      const calculation = engineeringCalculationsFlat.find(c => c._id === selections.calculation);

      if (!discipline || !subCategory || !calculation) {
        toast.error('Could not find calculation details');
        return;
      }

      const response = await fetch(
        `/api/calculation-field-templates/${encodeURIComponent(discipline.name)}/${encodeURIComponent(subCategory.name)}/${encodeURIComponent(calculation.name)}`
      );

      if (response.ok) {
        const result = await response.json();
        setCalculationFields(result.data.fields || []);
      } else {
        // If no template found, show default fields
        setCalculationFields([
          { label: 'Project Name', name: 'projectName', type: 'text', required: true },
          { label: 'Description', name: 'description', type: 'textarea', required: false }
        ]);
      }
    } catch (error) {
      console.error('Error loading calculation fields:', error);
      toast.error('Failed to load calculation fields');
    } finally {
      setIsLoadingFields(false);
    }
  };

  const handleNext = () => {
    if (isStep1Complete) {
      setCurrentStep(2);
      loadCalculationFields();
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
    setCalculationFields([]);
    setCalculationData({});
  };

  const handleCalculationFieldChange = (fieldName, value) => {
    setCalculationData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleSubmit = async () => {
    try {
      const formData = {
        ...selections,
        calculationData,
        timestamp: new Date().toISOString()
      };

      console.log('Engineering Design Form Data:', formData);
      toast.success('Engineering design form submitted successfully!');
      
      // Reset form
      setSelections({
        discipline: '',
        subCategory: '',
        calculation: '',
        location: '',
        buildingCategory: '',
        buildingType: ''
      });
      setCalculationData({});
      setCurrentStep(1);
      setCalculationFields([]);
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Failed to submit form');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading engineering design form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Engineering Design Form</h1>
        <p className="text-gray-600">Configure your engineering design parameters step by step</p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center space-x-2 ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              1
            </div>
            <span className="font-medium">Initial Setup</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
          <div className={`flex items-center space-x-2 ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              2
            </div>
            <span className="font-medium">Calculation Parameters</span>
          </div>
        </div>
      </div>

      {/* Step 1: Initial Selections */}
      {currentStep === 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Step 1: Project Configuration</h2>
            <p className="text-gray-600">Select the basic project parameters</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Engineering Discipline */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Engineering Discipline *
              </label>
              <select
                value={selections.discipline}
                onChange={(e) => handleSelectionChange('discipline', e.target.value)}
                className="w-full input"
                required
              >
                <option value="">Select Discipline</option>
                {engineeringDisciplines.map(discipline => (
                  <option key={discipline._id} value={discipline._id}>
                    {discipline.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Engineering SubCategory */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Engineering SubCategory *
              </label>
              <select
                value={selections.subCategory}
                onChange={(e) => handleSelectionChange('subCategory', e.target.value)}
                className="w-full input"
                disabled={!selections.discipline}
                required
              >
                <option value="">Select SubCategory</option>
                {filteredSubCategories.map(subCategory => (
                  <option key={subCategory._id} value={subCategory._id}>
                    {subCategory.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Engineering Calculation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Engineering Calculation *
              </label>
              <select
                value={selections.calculation}
                onChange={(e) => handleSelectionChange('calculation', e.target.value)}
                className="w-full input"
                disabled={!selections.subCategory}
                required
              >
                <option value="">Select Calculation</option>
                {filteredCalculations.map(calculation => (
                  <option key={calculation._id} value={calculation._id}>
                    {calculation.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <select
                value={selections.location}
                onChange={(e) => handleSelectionChange('location', e.target.value)}
                className="w-full input"
                required
              >
                <option value="">Select Location</option>
                {locations.map(location => (
                  <option key={location._id} value={location._id}>
                    {location.city}, {location.state}, {location.country}
                  </option>
                ))}
              </select>
            </div>

            {/* Building Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Building Category *
              </label>
              <select
                value={selections.buildingCategory}
                onChange={(e) => handleSelectionChange('buildingCategory', e.target.value)}
                className="w-full input"
                required
              >
                <option value="">Select Building Category</option>
                {buildingCategories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Building Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Building Type *
              </label>
              <select
                value={selections.buildingType}
                onChange={(e) => handleSelectionChange('buildingType', e.target.value)}
                className="w-full input"
                disabled={!selections.buildingCategory}
                required
              >
                <option value="">Select Building Type</option>
                {filteredBuildingTypes.map(type => (
                  <option key={type._id} value={type._id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Next Button */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleNext}
              disabled={!isStep1Complete}
              className="btn btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Dynamic Calculation Fields */}
      {currentStep === 2 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Step 2: Calculation Parameters</h2>
            <p className="text-gray-600">Configure the calculation-specific parameters</p>
          </div>

          {isLoadingFields ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading calculation fields...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {calculationFields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                      {field.unit && <span className="text-gray-500 ml-1">({field.unit})</span>}
                    </label>
                    
                    {field.type === 'textarea' ? (
                      <textarea
                        value={calculationData[field.name] || ''}
                        onChange={(e) => handleCalculationFieldChange(field.name, e.target.value)}
                        className="w-full input"
                        rows={3}
                        placeholder={field.placeholder}
                        required={field.required}
                      />
                    ) : field.type === 'select' ? (
                      <select
                        value={calculationData[field.name] || ''}
                        onChange={(e) => handleCalculationFieldChange(field.name, e.target.value)}
                        className="w-full input"
                        required={field.required}
                      >
                        <option value="">Select {field.label}</option>
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'checkbox' ? (
                      <input
                        type="checkbox"
                        checked={calculationData[field.name] || false}
                        onChange={(e) => handleCalculationFieldChange(field.name, e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        required={field.required}
                      />
                    ) : (
                      <input
                        type={field.type}
                        value={calculationData[field.name] || ''}
                        onChange={(e) => handleCalculationFieldChange(field.name, e.target.value)}
                        className="w-full input"
                        placeholder={field.placeholder}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex justify-between">
                <button
                  onClick={handleBack}
                  className="btn btn-secondary flex items-center space-x-2"
                >
                  <ChevronLeft size={16} />
                  <span>Back</span>
                </button>
                
                <button
                  onClick={handleSubmit}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Calculator size={16} />
                  <span>Submit Design</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default EngineeringDesignForm; 