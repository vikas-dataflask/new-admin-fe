import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const testApiSlice = createApi({
  reducerPath: 'testApi',
  baseQuery: fetchBaseQuery({ 
    baseUrl: '/api',
  }),
  tagTypes: ['EngineeringCalculation'],
  endpoints: (builder) => ({
    getEngineeringCalculations: builder.query({
      query: () => '/engineering-calculations',
      transformResponse: (response) => response.success ? response.data : response,
      providesTags: ['EngineeringCalculation'],
    }),
  }),
});

export const { useGetEngineeringCalculationsQuery } = testApiSlice; 