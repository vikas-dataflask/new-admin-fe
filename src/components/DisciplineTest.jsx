import React from 'react';
import { useGetDisciplinesQuery } from '../redux/api/apiSlice';

const DisciplineTest = () => {
  const { data: disciplines, isLoading, error } = useGetDisciplinesQuery();

  console.log('DisciplineTest - disciplines:', disciplines);
  console.log('DisciplineTest - isLoading:', isLoading);
  console.log('DisciplineTest - error:', error);

  if (isLoading) {
    return <div>Loading disciplines...</div>;
  }

  if (error) {
    return <div>Error loading disciplines: {JSON.stringify(error)}</div>;
  }

  return (
    <div>
      <h2>Engineering Disciplines Test</h2>
      <p>Number of disciplines: {disciplines?.length || 0}</p>
      <ul>
        {disciplines?.map(discipline => (
          <li key={discipline._id}>
            {discipline.name} - {discipline.description}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default DisciplineTest; 