import React from 'react';
import { ChevronRight, Home, Building2, Layers, Bed } from 'lucide-react';

const Breadcrumb = ({ items = [] }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="flex items-center space-x-2 text-sm text-gray-600 mb-4 p-3 bg-gray-50 rounded-lg border">
      <Home className="w-4 h-4" />
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="w-4 h-4" />
          <div className="flex items-center space-x-1">
            {item.icon}
            <span className="font-medium text-gray-900">{item.label}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

export default Breadcrumb; 