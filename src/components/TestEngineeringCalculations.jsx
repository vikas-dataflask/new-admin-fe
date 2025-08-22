import React from 'react';
import { useGetEngineeringCalculationsQuery } from '../redux/api/testApiSlice';

const TestEngineeringCalculations = () => {
  const { data, isLoading, error } = useGetEngineeringCalculationsQuery();

  if (isLoading) {
    return (
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Test Engineering Calculations</h3>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-blue-700">Loading engineering calculations...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-lg font-semibold text-red-900 mb-2">Test Engineering Calculations - Error</h3>
        <p className="text-red-700">Error: {error.status || 'Unknown error'}</p>
        <p className="text-sm text-red-600 mt-2">This test uses an isolated API slice.</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
      <h3 className="text-lg font-semibold text-green-900 mb-2">Test Engineering Calculations - Success</h3>
      <p className="text-green-700">✅ Engineering calculations loaded successfully!</p>
      <p className="text-sm text-green-600 mt-2">
        Data length: {data?.data?.length || 0} disciplines
      </p>
      <p className="text-xs text-green-600 mt-1">
        This test uses an isolated API slice and works correctly.
      </p>
    </div>
  );
};

export default TestEngineeringCalculations; 