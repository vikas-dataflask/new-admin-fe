import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Download, 
  Trash2, 
  Database, 
  Zap, 
  Flame, 
  Droplets,
  Calendar,
  User,
  Hash,
  Tag
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const EquipmentView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchEquipment();
  }, [id]);

  const fetchEquipment = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/equipment/${id}`);
      setEquipment(response.data);
    } catch (error) {
      console.error('Error fetching equipment:', error);
      toast.error('Failed to load equipment');
      navigate('/equipment');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/equipment/${id}`);
      toast.success('Equipment deleted successfully');
      navigate('/equipment');
    } catch (error) {
      console.error('Error deleting equipment:', error);
      toast.error('Failed to delete equipment');
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(`/api/equipment/${id}/export`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${equipment.manufacturer}_${equipment.modelNumber}_${equipment.equipmentType}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Equipment exported successfully');
    } catch (error) {
      console.error('Error exporting equipment:', error);
      toast.error('Failed to export equipment');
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

  const renderSpecificationValue = (value) => {
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    if (typeof value === 'object' && value !== null) {
      return (
        <div className="ml-4 space-y-2">
          {Object.entries(value).map(([key, val]) => (
            <div key={key} className="flex justify-between">
              <span className="text-sm text-gray-600 capitalize">{key}:</span>
              <span className="text-sm font-medium">{val}</span>
            </div>
          ))}
        </div>
      );
    }
    return value;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Equipment not found</p>
        <Link to="/equipment" className="btn-primary mt-4">
          Back to Equipment List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            Equipment Details
          </h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExport}
            className="btn-secondary"
          >
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </button>
          <Link
            to={`/equipment/edit/${equipment._id}`}
            className="btn-primary"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="btn-danger"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Manufacturer</label>
                <p className="text-lg font-medium text-gray-900">{equipment.manufacturer}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Model Number</label>
                <p className="text-lg font-medium text-gray-900">{equipment.modelNumber}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Category</label>
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(equipment.category)}
                  <span className={`px-2 py-1 text-sm font-medium rounded-full ${getCategoryColor(equipment.category)}`}>
                    {equipment.category}
                  </span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Equipment Type</label>
                <p className="text-lg font-medium text-gray-900">{equipment.equipmentType}</p>
              </div>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="card">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Technical Specifications</h2>
            
            <div className="space-y-4">
              {Object.entries(equipment.technicalSpecifications).map(([key, value]) => (
                <div key={key} className="border-b border-gray-200 pb-4 last:border-b-0">
                  <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  <div className="text-sm text-gray-900">
                    {renderSpecificationValue(value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Metadata */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Metadata</h3>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Hash className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Version</p>
                  <p className="text-sm text-gray-500">v{equipment.version}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Created By</p>
                  <p className="text-sm text-gray-500">{equipment.createdBy}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Created</p>
                  <p className="text-sm text-gray-500">
                    {new Date(equipment.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Last Updated</p>
                  <p className="text-sm text-gray-500">
                    {new Date(equipment.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Tag className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Status</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    equipment.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {equipment.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <Link
                to={`/equipment/edit/${equipment._id}`}
                className="w-full btn-primary text-center"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Equipment
              </Link>
              
              <button
                onClick={handleExport}
                className="w-full btn-secondary text-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Export JSON
              </button>
              
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full btn-danger text-center"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Equipment
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Delete</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete "{equipment.manufacturer} {equipment.modelNumber}"? 
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EquipmentView;
