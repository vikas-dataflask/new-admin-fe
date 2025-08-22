import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import {
  MapPin,
  Building2,
  Home,
  Layers,
  DoorOpen,
  Wrench,
  Settings,
  Database,
  Zap,
  FolderOpen,
  Calculator,
  Package,
  Factory,
  FileText,
  Code,
  ClipboardList,
  LogOut,
  User,
  Plus,
  List,
  Flame,
  Droplets,
  ArrowLeft,
} from "lucide-react";

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, adminUser } = useAuth();
  
  // Check if we're on equipment routes
  const isEquipmentRoute = location.pathname.startsWith('/equipment') || location.pathname === '/dashboard';

  const handleLogout = async () => {
    try {
      // Call backend logout endpoint
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: adminUser?.email }),
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      logout();
      toast.success("Logged out successfully!");
      navigate("/login");
    }
  };

  const navigation = [
    { name: "Location Management", href: "/locations", icon: MapPin },
    {
      name: "Building Categories",
      href: "/building-categories",
      icon: Building2,
    },
    { name: "Building Types", href: "/building-types", icon: Home },
    { name: "Floors", href: "/floors", icon: Layers },
    { name: "Rooms", href: "/rooms", icon: DoorOpen },
    {
      name: "Engineering Disciplines",
      href: "/engineering-disciplines",
      icon: Zap,
    },
    {
      name: "Engineering SubCategories",
      href: "/engineering-subcategories",
      icon: FolderOpen,
    },
    {
      name: "Engineering Calculations",
      href: "/engineering-calculations",
      icon: Calculator,
    },
    // {
    //   name: "DELETEDEngineering Design Form",
    //   href: "/engineering-design-form",
    //   icon: FileText,
    // },
    {
      name: "Engineering Design Form",
      href: "/engineering-design-form",
      icon: FileText,
    },
    { name: "Product Management", href: "/product-management", icon: Package },
    { name: "Manufacturers", href: "/manufacturers", icon: Factory },
    {
      name: "Product Data Form",
      href: "/product-data-form",
      icon: ClipboardList,
    },

    { name: "JSON DASHBOARD", href: "/dashboard", icon: Settings },
  ];

  // Equipment navigation items
  const equipmentNavigation = [
    { name: "Dashboard", href: "/dashboard", icon: Home },
    { name: "Add Equipment", href: "/equipment/new", icon: Plus },
    { name: "Equipment List", href: "/equipment", icon: List },
  ];

  // Equipment categories
  const equipmentCategories = [
    { name: "HVAC", icon: Database, color: "text-blue-600" },
    { name: "Electrical", icon: Zap, color: "text-yellow-600" },
    { name: "Fire", icon: Flame, color: "text-red-600" },
    { name: "Plumbing", icon: Droplets, color: "text-cyan-600" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-navy-700 shadow-lg flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-navy-600">
          <h1 className="text-xl font-bold text-white">
            {isEquipmentRoute ? "MEP Equipment" : "MEP Design"}
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 mt-6 px-3 overflow-y-auto">
          <div className="space-y-1">
            {/* Show equipment navigation when on equipment routes */}
            {isEquipmentRoute ? (
              <>
                {/* Back to Admin button in sidebar */}
                <button
                  onClick={() => navigate('/locations')}
                  className="flex items-center w-full px-4 py-2 text-sm font-medium text-gray-300 hover:bg-navy-600 hover:text-white rounded-lg transition-colors duration-200 mb-4"
                >
                  <ArrowLeft className="h-4 w-4 mr-3" />
                  <span>Back to Admin</span>
                </button>
                
                {equipmentNavigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href || 
                    (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
                  return (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      className={`sidebar-item ${isActive ? 'active' : ''}`}
                    >
                      <Icon className="h-5 w-5 mr-3" />
                      {item.name}
                    </NavLink>
                  );
                })}
                
                {/* Equipment Categories Section */}
                <div className="mt-8">
                  <h3 className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Equipment Categories
                  </h3>
                  <div className="mt-3 space-y-1">
                    {equipmentCategories.map((category) => {
                      const Icon = category.icon;
                      return (
                        <div
                          key={category.name}
                          className="flex items-center px-4 py-2 text-sm text-gray-300"
                        >
                          <Icon className={`h-4 w-4 mr-3 ${category.color}`} />
                          {category.name}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              /* Show regular navigation when not on equipment routes */
              navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-blue-600 text-white border-r-2 border-blue-400"
                          : "text-gray-200 hover:bg-navy-600 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })
            )}
          </div>
        </nav>

        {/* Bottom Section - User Info and Logout */}
        <div className="mt-auto border-t border-navy-600 bg-navy-600 p-4">
          {/* User Info */}
          <div className="flex items-center space-x-3 mb-3 p-2 rounded-lg bg-navy-500 shadow-sm">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {adminUser?.email || "Admin User"}
              </p>
              <p className="text-xs text-gray-100">Administrator</p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium text-red-200 bg-navy-500 border border-red-300 rounded-lg hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="ml-64">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block">
                <h2 className="text-lg font-medium text-gray-900">
                  {isEquipmentRoute && location.pathname === '/dashboard' && 'Dashboard'}
                  {location.pathname === '/equipment/new' && 'Add Equipment'}
                  {location.pathname === '/equipment' && 'Equipment List'}
                  {location.pathname.startsWith('/equipment/edit/') && 'Edit Equipment'}
                  {location.pathname.startsWith('/equipment/') && !location.pathname.startsWith('/equipment/edit/') && !location.pathname.endsWith('/new') && 'Equipment Details'}
                  {!isEquipmentRoute && 'MEP Design Admin'}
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

export default Layout;
