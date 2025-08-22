// Test file to verify API slice imports
import { apiSlice, useGetEngineeringCalculationsQuery } from './redux/api/apiSlice.js';

console.log('API Slice imported successfully:', apiSlice);
console.log('Engineering Calculations hook:', useGetEngineeringCalculationsQuery);

// Test if the hook is a function
console.log('Hook is function:', typeof useGetEngineeringCalculationsQuery);

export { apiSlice, useGetEngineeringCalculationsQuery }; 