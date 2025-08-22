import React from "react";
import { Routes, Route } from "react-router-dom";
import { DataProvider } from "./contexts/DataContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";

import ProtectedRoute from "./components/ProtectedRoute";
import AuthRedirect from "./components/AuthRedirect";
import Locations from "./components/Locations";
import BuildingCategories from "./components/BuildingCategories";
import BuildingTypes from "./components/BuildingTypes";
import Floors from "./components/Floors";
import Rooms from "./components/Rooms";
import EngineeringServices from "./components/EngineeringServices";
// import EngineeringParameters from './components/EngineeringParameters';
import EngineeringDisciplines from "./components/EngineeringDisciplines";
import EngineeringSubCategories from "./components/EngineeringSubCategories";
import EngineeringCalculations from "./components/EngineeringCalculations";
import EngineeringDesignForm from "./components/EngineeringDesignForm";
import RefactoredEngineeringDesignForm from "./components/RefactoredEngineeringDesignForm";
import ProductManagement from "./components/ProductManagement";
import ProductDataForm from "./components/ProductDataForm";
import Manufacturers from "./components/Manufacturers";
import DisciplineTest from "./components/DisciplineTest";
import CalculationTest from "./components/CalculationTest";
import FloorFormTest from "./components/FloorFormTest";
import RoomFormTest from "./components/RoomFormTest";
import RoomAutoFillTest from "./components/RoomAutoFillTest";
import RoomManagementTest from "./components/RoomManagementTest";
import FloorManagementTest from "./components/FloorManagementTest";
import EngineeringDisciplineTest from "./components/EngineeringDisciplineTest";
import EngineeringSubCategoryTest from "./components/EngineeringSubCategoryTest";
import EngineeringSubCategoryAutoFillTest from "./components/EngineeringSubCategoryAutoFillTest";
import SubCategoryDebugTest from "./components/SubCategoryDebugTest";
import RoomDebugTest from "./components/RoomDebugTest";

import EquipmentForm from "./pages/EquipmentForm";
import EquipmentList from "./pages/EquipmentList";
import EquipmentView from "./pages/EquipmentView";
import "./index.css";
import Dashboard from "./pages/Dashboard";
function App() {
  return (
    <DataProvider>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected main application routes with Layout */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Locations />} />
                  <Route path="/locations" element={<Locations />} />
                  <Route
                    path="/building-categories"
                    element={<BuildingCategories />}
                  />
                  <Route path="/building-types" element={<BuildingTypes />} />
                  <Route path="/floors" element={<Floors />} />
                  <Route path="/rooms" element={<Rooms />} />
                  <Route
                    path="/engineering-services"
                    element={<EngineeringServices />}
                  />
                  {/* <Route path="/engineering-parameters" element={<EngineeringParameters />} /> */}
                  <Route
                    path="/engineering-disciplines"
                    element={<EngineeringDisciplines />}
                  />
                  <Route
                    path="/engineering-subcategories"
                    element={<EngineeringSubCategories />}
                  />
                  <Route
                    path="/engineering-calculations"
                    element={<EngineeringCalculations />}
                  />
                  {/* <Route
                    path="/engineering-design-form"
                    element={<EngineeringDesignForm />}
                  /> */}
                  <Route
                    path="/engineering-design-form"
                    element={<RefactoredEngineeringDesignForm />}
                  />
                  <Route
                    path="/product-management"
                    element={<ProductManagement />}
                  />
                  <Route
                    path="/product-data-form"
                    element={<ProductDataForm />}
                  />
                  <Route path="/manufacturers" element={<Manufacturers />} />
                  <Route path="/discipline-test" element={<DisciplineTest />} />
                  <Route
                    path="/calculation-test"
                    element={<CalculationTest />}
                  />
                  <Route path="/floor-form-test" element={<FloorFormTest />} />
                  <Route path="/room-form-test" element={<RoomFormTest />} />
                  <Route
                    path="/room-auto-fill-test"
                    element={<RoomAutoFillTest />}
                  />
                  <Route
                    path="/room-management-test"
                    element={<RoomManagementTest />}
                  />
                  <Route
                    path="/floor-management-test"
                    element={<FloorManagementTest />}
                  />
                  <Route
                    path="/engineering-discipline-test"
                    element={<EngineeringDisciplineTest />}
                  />
                  <Route
                    path="/engineering-subcategory-test"
                    element={<EngineeringSubCategoryTest />}
                  />
                  <Route
                    path="/engineering-subcategory-auto-fill-test"
                    element={<EngineeringSubCategoryAutoFillTest />}
                  />
                  <Route
                    path="/subcategory-debug-test"
                    element={<SubCategoryDebugTest />}
                  />
                  <Route path="/room-debug-test" element={<RoomDebugTest />} />
                  
                  {/* Equipment Management Routes - Keep in main Layout */}
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/equipment" element={<EquipmentList />} />
                  <Route path="/equipment/new" element={<EquipmentForm />} />
                  <Route
                    path="/equipment/edit/:id"
                    element={<EquipmentForm />}
                  />
                  <Route path="/equipment/:id" element={<EquipmentView />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Catch-all route - redirect to login if not authenticated */}
        <Route path="*" element={<AuthRedirect />} />
      </Routes>
    </DataProvider>
  );
}

export default App;
