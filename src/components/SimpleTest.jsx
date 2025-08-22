import React from 'react';
import { useGetEngineeringCalculationsQuery } from '../redux/api/apiSlice';

const SimpleTest = () => {
  const { data, isLoading, error } = useGetEngineeringCalculationsQuery();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.status}</div>;
  }

  return (
    <div>
      <h2>Engineering Calculations Test</h2>
      <p>Data loaded successfully!</p>
      <p>Response: {JSON.stringify(data).substring(0, 100)}...</p>
    </div>
  );
};

export default SimpleTest; 