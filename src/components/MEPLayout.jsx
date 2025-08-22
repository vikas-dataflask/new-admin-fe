import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Plus,
  List,
  Menu,
  X,
  Database,
  Zap,
  Flame,
  Droplets,
} from "lucide-react";

const MEPLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Add Equipment", href: "/equipment/new", icon: Plus },
    { name: "Equipment List", href: "/equipment", icon: List },
  ];

  const categories = [
    { name: "HVAC", icon: Database, color: "text-blue-600" },
    { name: "Electrical", icon: Zap, color: "text-yellow-600" },
    { name: "Fire", icon: Flame, color: "text-red-600" },
    { name: "Plumbing", icon: Droplets, color: "text-cyan-600" },
  ];

  const isActive = (path) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">MEP Equipment</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`sidebar-item ${
                    isActive(item.href) ? "active" : ""
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </div>

          <div className="mt-8">
            <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Equipment Categories
            </h3>
            <div className="mt-3 space-y-1">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <div
                    key={category.name}
                    className="flex items-center px-4 py-2 text-sm text-gray-700"
                  >
                    <Icon className={`h-4 w-4 mr-3 ${category.color}`} />
                    {category.name}
                  </div>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600"
            >
              <Menu className="h-6 w-6" />
            </button>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:block">
                <h2 className="text-lg font-medium text-gray-900">
                  {location.pathname === "/dashboard" && "Dashboard"}
                  {location.pathname === "/equipment/new" && "Add Equipment"}
                  {location.pathname === "/equipment" && "Equipment List"}
                  {location.pathname.startsWith("/equipment/edit/") &&
                    "Edit Equipment"}
                  {location.pathname.startsWith("/equipment/") &&
                    !location.pathname.startsWith("/equipment/edit/") &&
                    "Equipment Details"}
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default MEPLayout;
