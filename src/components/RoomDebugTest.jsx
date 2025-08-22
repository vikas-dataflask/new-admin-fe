import React, { useState } from 'react';
import { useGetRoomsQuery, useGetBuildingTypesQuery } from '../redux/api/apiSlice';

const RoomDebugTest = () => {
  const { data: roomsResponse } = useGetRoomsQuery();
  const { data: buildingTypesResponse } = useGetBuildingTypesQuery();
  
  const [selectedBuildingType, setSelectedBuildingType] = useState('');
  
  // Extract data from responses
  const rooms = Array.isArray(roomsResponse?.data) ? roomsResponse.data : [];
  const buildingTypes = React.useMemo(() => {
    if (!buildingTypesResponse || !Array.isArray(buildingTypesResponse)) return [];
    return buildingTypesResponse.flatMap(category => 
      category.building_types?.map(buildingType => ({
        ...buildingType,
        category_id: category.category._id
      })) || []
    );
  }, [buildingTypesResponse]);
  
  // Filter rooms by building type
  const filteredRooms = React.useMemo(() => {
    if (!selectedBuildingType) return [];
    
    const matchingItems = rooms.filter(item => {
      if (!item || !item.building_type) return false;
      return item.building_type._id === selectedBuildingType;
    });
    
    const allRooms = [];
    matchingItems.forEach(item => {
      if (item.rooms && Array.isArray(item.rooms)) {
        item.rooms.forEach(room => {
          const roomWithContext = {
            ...room,
            floor_name: item.floor?.floor_name || 'Unknown Floor',
            floor_id: item.floor?._id,
            building_type: item.building_type,
            building_type_name: item.building_type?.name
          };
          allRooms.push(roomWithContext);
        });
      }
    });
    
    return allRooms;
  }, [rooms, selectedBuildingType]);

  console.log('Debug Test - rooms:', rooms);
  console.log('Debug Test - buildingTypes:', buildingTypes);
  console.log('Debug Test - selectedBuildingType:', selectedBuildingType);
  console.log('Debug Test - filteredRooms:', filteredRooms);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Room Debug Test</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Building Type
        </label>
        <select
          value={selectedBuildingType}
          onChange={(e) => setSelectedBuildingType(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded"
        >
          <option value="">Select Building Type</option>
          {buildingTypes.map(buildingType => (
            <option key={buildingType._id} value={buildingType._id}>
              {buildingType.name} ({buildingType.category_id})
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Filtered Rooms:</h3>
        <div className="bg-gray-100 p-4 rounded">
          {filteredRooms.length > 0 ? (
            <ul>
              {filteredRooms.map((room, index) => (
                <li key={room._id} className="mb-2 p-2 bg-white rounded">
                  <strong>Room {index + 1}</strong> (ID: {room._id})<br/>
                  Area: {room.typical_area_sqm}m²<br/>
                  Occupancy Density: {room.occupancy_density}<br/>
                  Floor: {room.floor_name}<br/>
                  Building Type: {room.building_type_name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No rooms found for selected building type</p>
          )}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">All Room Items:</h3>
        <div className="bg-gray-100 p-4 rounded max-h-60 overflow-y-auto">
          {rooms.length > 0 ? (
            <ul>
              {rooms.map((item, index) => (
                <li key={index} className="mb-2 p-2 bg-white rounded">
                  <strong>Item {index + 1}</strong><br/>
                  Building Type: {item.building_type?.name} (ID: {item.building_type?._id})<br/>
                  Floor: {item.floor?.floor_name} (ID: {item.floor?._id})<br/>
                  Rooms: {item.rooms?.length || 0} rooms
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No room items available</p>
          )}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Debug Info:</h3>
        <div className="bg-gray-100 p-4 rounded text-sm">
          <p><strong>Total Room Items:</strong> {rooms.length}</p>
          <p><strong>Total Building Types:</strong> {buildingTypes.length}</p>
          <p><strong>Selected Building Type:</strong> {selectedBuildingType}</p>
          <p><strong>Filtered Rooms Count:</strong> {filteredRooms.length}</p>
          <p><strong>Rooms Structure:</strong> {rooms.length > 0 ? 'Has building_type, floor, rooms' : 'Empty'}</p>
        </div>
      </div>
    </div>
  );
};

export default RoomDebugTest; 