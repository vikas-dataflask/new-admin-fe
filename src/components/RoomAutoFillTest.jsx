import React from 'react';
import { Link } from 'react-router-dom';

const RoomAutoFillTest = () => {
  // Sample data for testing
  const testCases = [
    {
      name: 'Hospital - Ground Floor',
      buildingTypeId: '68849f3291ffcfd74583f768',
      floorId: '68849f3291ffcfd74583f76e',
      description: 'Test auto-fill for Hospital Ground Floor'
    },
    {
      name: 'Hospital - First Floor',
      buildingTypeId: '68849f3291ffcfd74583f768',
      floorId: '68849f3291ffcfd74583f76f',
      description: 'Test auto-fill for Hospital First Floor'
    },
    {
      name: 'Apartment - Typical Upper Floors',
      buildingTypeId: '6884a3fa2f6bdd175a2c3ceb',
      floorId: '6884a882ffa4ccaed33ba6e1',
      description: 'Test auto-fill for Apartment Typical Upper Floors'
    }
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Room Auto-Fill Test</h2>
      <p className="text-gray-600 mb-6">
        This page tests the auto-fill functionality for the Room Creation form.
        Click on any test case to navigate to the Rooms page with pre-filled Building Type and Floor.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testCases.map((testCase, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{testCase.name}</h3>
            <p className="text-sm text-gray-600 mb-3">{testCase.description}</p>
            
            <div className="space-y-1 text-xs text-gray-500 mb-4">
              <div>Building Type ID: {testCase.buildingTypeId}</div>
              <div>Floor ID: {testCase.floorId}</div>
            </div>

            <Link
              to={`/rooms?buildingTypeId=${testCase.buildingTypeId}&floorId=${testCase.floorId}`}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              Test Auto-Fill
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Expected Behavior:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✅ Building Type and Floor fields should be auto-filled</li>
          <li>✅ Fields should be read-only (disabled)</li>
          <li>✅ Info icon should show "Auto-selected based on previous selection"</li>
          <li>✅ Form submission should use the correct IDs</li>
          <li>✅ Navigation should work from Floor Management page</li>
        </ul>
      </div>

      <div className="mt-4">
        <Link
          to="/rooms"
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Test Without Auto-Fill (Normal Mode)
        </Link>
      </div>
    </div>
  );
};

export default RoomAutoFillTest; 