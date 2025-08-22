import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, List, Upload, Download, TrendingUp, Database, Zap, Flame, Droplets } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentEquipment, setRecentEquipment] = useState([]);
  const [loading, setLoading] = useState(true);

  // Debug logging
  console.log('🎯 Dashboard component rendered');
  console.log('📍 Current pathname:', window.location.pathname);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, equipmentRes] = await Promise.all([
        axios.get('/api/equipment/stats/summary'),
        axios.get('/api/equipment?limit=5')
      ]);
      
      setStats(statsRes.data);
      setRecentEquipment(equipmentRes.data.docs || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'HVAC':
        return <Database className="h-6 w-6 text-blue-600" />;
      case 'Electrical':
        return <Zap className="h-6 w-6 text-yellow-600" />;
      case 'Fire':
        return <Flame className="h-6 w-6 text-red-600" />;
      case 'Plumbing':
        return <Droplets className="h-6 w-6 text-cyan-600" />;
      default:
        return <Database className="h-6 w-6 text-gray-600" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'HVAC':
        return 'bg-blue-100 text-blue-800';
      case 'Electrical':
        return 'bg-yellow-100 text-yellow-800';
      case 'Fire':
        return 'bg-red-100 text-red-800';
      case 'Plumbing':
        return 'bg-cyan-100 text-cyan-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome to MEP Equipment Manager
        </h1>
        <p className="text-gray-600">
          Manage your mechanical, electrical, and plumbing equipment specifications with ease.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          to="/equipment/new"
          className="card hover:shadow-md transition-shadow duration-200 group"
        >
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg group-hover:bg-primary-200 transition-colors duration-200">
              <Plus className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <h3 className="font-medium text-gray-900">Add Equipment</h3>
              <p className="text-sm text-gray-500">Create new equipment entry</p>
            </div>
          </div>
        </Link>

        <Link
          to="/equipment"
          className="card hover:shadow-md transition-shadow duration-200 group"
        >
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors duration-200">
              <List className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h3 className="font-medium text-gray-900">View All</h3>
              <p className="text-sm text-gray-500">Browse equipment library</p>
            </div>
          </div>
        </Link>

        <div className="card hover:shadow-md transition-shadow duration-200 group cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors duration-200">
              <Upload className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h3 className="font-medium text-gray-900">Import JSON</h3>
              <p className="text-sm text-gray-500">Upload equipment files</p>
            </div>
          </div>
        </div>

        <div className="card hover:shadow-md transition-shadow duration-200 group cursor-pointer">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors duration-200">
              <Download className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <h3 className="font-medium text-gray-900">Export Data</h3>
              <p className="text-sm text-gray-500">Download specifications</p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Equipment</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalEquipment}</p>
              </div>
            </div>
          </div>

          {stats.categoryBreakdown?.map((category) => (
            <div key={category._id} className="card">
              <div className="flex items-center">
                <div className="p-3 bg-gray-100 rounded-lg">
                  {getCategoryIcon(category._id)}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{category._id}</p>
                  <p className="text-2xl font-bold text-gray-900">{category.count}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Equipment */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium text-gray-900">Recent Equipment</h2>
          <Link
            to="/equipment"
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            View all →
          </Link>
        </div>

        {recentEquipment.length === 0 ? (
          <div className="text-center py-8">
            <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No equipment added yet</p>
            <Link
              to="/equipment/new"
              className="btn-primary mt-4 inline-block"
            >
              Add Your First Equipment
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentEquipment.map((equipment) => (
              <div
                key={equipment._id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              >
                <div className="flex items-center space-x-4">
                  {getCategoryIcon(equipment.category)}
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {equipment.manufacturer} {equipment.modelNumber}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {equipment.equipmentType} • {equipment.category}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(equipment.category)}`}>
                    {equipment.category}
                  </span>
                  <Link
                    to={`/equipment/${equipment._id}`}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
