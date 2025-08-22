import React from 'react';
import { useGetEngineeringCalculationsQuery } from '../redux/api/testApiSlice';

const CalculationTest = () => {
  const { data: engineeringCalculationsResponse, isLoading, error } = useGetEngineeringCalculationsQuery();

  console.log('CalculationTest - engineeringCalculationsResponse:', engineeringCalculationsResponse);
  console.log('CalculationTest - isLoading:', isLoading);
  console.log('CalculationTest - error:', error);

  // Flatten engineering calculations from nested structure
  const engineeringCalculations = React.useMemo(() => {
    if (!engineeringCalculationsResponse || !Array.isArray(engineeringCalculationsResponse)) return [];
    return engineeringCalculationsResponse.flatMap(discipline => 
      discipline.subcategories?.flatMap(subcategory => 
        subcategory.calculations?.map(calc => ({
          ...calc,
          sub_category_id: subcategory.subcategory._id,
          discipline_id: discipline.discipline._id
        })) || []
      ) || []
    );
  }, [engineeringCalculationsResponse]);

  console.log('CalculationTest - flattened engineeringCalculations:', engineeringCalculations);

  // Test filtering
  const testSubCategoryId = "68886b0d58efabd4ef499879"; // LIGHTING subcategory
  const filteredCalculations = Array.isArray(engineeringCalculations) ? engineeringCalculations.filter(
    calc => calc?.sub_category_id === testSubCategoryId
  ) : [];

  console.log('CalculationTest - testSubCategoryId:', testSubCategoryId);
  console.log('CalculationTest - filteredCalculations:', filteredCalculations);

  if (isLoading) {
    return <div>Loading engineering calculations...</div>;
  }

  if (error) {
    return <div>Error loading engineering calculations: {JSON.stringify(error)}</div>;
  }

  return (
    <div>
      <h2>Engineering Calculations Test</h2>
      <p>Raw response length: {engineeringCalculationsResponse?.length || 0}</p>
      <p>Flattened calculations length: {engineeringCalculations?.length || 0}</p>
      <p>Filtered calculations for LIGHTING: {filteredCalculations?.length || 0}</p>
      
      <h3>All Flattened Calculations:</h3>
      <ul>
        {engineeringCalculations?.slice(0, 5).map(calc => (
          <li key={calc._id}>
            {calc.name} - SubCategory: {calc.sub_category_id} - Discipline: {calc.discipline_id}
          </li>
        ))}
      </ul>
      
      <h3>Filtered Calculations (LIGHTING):</h3>
      <ul>
        {filteredCalculations?.map(calc => (
          <li key={calc._id}>
            {calc.name} - {calc.description}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CalculationTest; 