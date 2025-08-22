import React, { useState, useEffect } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Calculator,
  MapPin,
  Building,
  Home,
  Settings,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getCalculationConfig,
  getRoomTypesForBuilding,
  generateFieldName,
  getRoomSpecificDefaults,
  getPanelSpecificDefaults,
  getPipeDiameterDefaults,
  getRoomProductDefaults,
  getCondenserSegmentDefaults,
  getChillerSegmentDefaults,
  getOccupancyTypeDefaults,
  getBuildingTypeOccupancyDefaults,
  getRoomPlumbingDefaults,
  getRoomDrainageDefaults,
  getHeadLossDefaults,
  CALCULATION_FIELD_CONFIGS,
} from "./CalculationFieldConfigs";
import {
  useGetDisciplinesQuery,
  useGetSubcategoriesByDisciplineQuery,
  useGetBuildingCategoriesQuery,
  useGetBuildingTypesQuery,
  useGetLocationsQuery,
  useGetRoomsQuery,
  useGetProductsQuery,
} from "../redux/api/apiSlice";
import { useGetEngineeringCalculationsQuery } from "../redux/api/testApiSlice";
import { roomAPI } from "../services/api";
import { API_CONFIG, API_ENDPOINTS } from "../config/apiConfig";

const RefactoredEngineeringDesignForm = () => {
  // Helper function to safely initialize data objects
  const safeInit = (data, defaultValue = {}) => {
    return data || defaultValue;
  };

  // Step 1: Initial selections state (declare first)
  const [selections, setSelections] = useState({
    discipline: "",
    subCategory: "",
    calculation: "",
    location: "",
    buildingCategory: "",
    buildingType: "",
  });

  // RTK Query hooks (declare after state)
  const {
    data: disciplinesResponse,
    isLoading: loadingDisciplines,
    error: disciplinesError,
  } = useGetDisciplinesQuery();
  const {
    data: subcategoriesResponse,
    isLoading: loadingSubcategories,
    error: subcategoriesError,
  } = useGetSubcategoriesByDisciplineQuery(selections.discipline || null, {
    skip: !selections.discipline,
  });
  const {
    data: buildingCategoriesResponse,
    isLoading: loadingBuildingCategories,
    error: categoriesError,
  } = useGetBuildingCategoriesQuery();
  const {
    data: buildingTypesResponse,
    isLoading: loadingBuildingTypes,
    error: typesError,
  } = useGetBuildingTypesQuery();
  const {
    data: locationsResponse,
    isLoading: loadingLocations,
    error: locationsError,
  } = useGetLocationsQuery();
  const {
    data: engineeringCalculationsResponse,
    isLoading: loadingCalculations,
    error: calculationsError,
  } = useGetEngineeringCalculationsQuery();
  const {
    data: roomsResponse,
    isLoading: loadingRooms,
    error: roomsError,
  } = useGetRoomsQuery();
  const {
    data: productsResponse,
    isLoading: loadingProducts,
    error: productsError,
  } = useGetProductsQuery();

  // Extract data from nested responses and ensure they are arrays
  const disciplines = safeInit(Array.isArray(disciplinesResponse)
    ? disciplinesResponse
    : [], []);
  const buildingCategories = safeInit(Array.isArray(buildingCategoriesResponse)
    ? buildingCategoriesResponse
    : [], []);
  const locations = safeInit(Array.isArray(locationsResponse) ? locationsResponse : [], []);
  const rooms = safeInit(Array.isArray(roomsResponse?.data) ? roomsResponse.data : [], []);
  const products = safeInit(Array.isArray(productsResponse) ? productsResponse : [], []);

  // Flatten building types from nested structure
  const buildingTypes = React.useMemo(() => {
    if (!buildingTypesResponse || !Array.isArray(buildingTypesResponse))
      return [];
    return buildingTypesResponse.flatMap(
      (category) =>
        category.building_types?.map((buildingType) => ({
          ...buildingType,
          category_id: category.category._id,
        })) || []
    );
  }, [buildingTypesResponse]) || [];



  // Use subcategories directly (they're already filtered by discipline from API)
  const subcategories = safeInit(Array.isArray(subcategoriesResponse)
    ? subcategoriesResponse
    : [], []);

  // Flatten engineering calculations from nested structure
  const engineeringCalculations = React.useMemo(() => {
    if (
      !engineeringCalculationsResponse ||
      !Array.isArray(engineeringCalculationsResponse)
    )
      return [];
    return engineeringCalculationsResponse.flatMap(
      (discipline) =>
        discipline.subcategories?.flatMap(
          (subcategory) =>
            subcategory.calculations?.map((calc) => ({
              ...calc,
              sub_category_id: subcategory.subcategory._id,
              discipline_id: discipline.discipline._id,
            })) || []
        ) || []
    );
  }, [engineeringCalculationsResponse]) || [];



  // Combined loading state
  const loading =
    loadingDisciplines ||
    loadingSubcategories ||
    loadingBuildingCategories ||
    loadingBuildingTypes ||
    loadingLocations ||
    loadingCalculations ||
    loadingRooms ||
    loadingProducts;

  // Check for errors
  const hasErrors =
    disciplinesError ||
    subcategoriesError ||
    categoriesError ||
    typesError ||
    locationsError ||
    calculationsError ||
    roomsError ||
    productsError;

  // Step 2: Dynamic calculation fields state
  const [calculationFields, setCalculationFields] = useState([]);
  const [calculationData, setCalculationData] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoadingFields, setIsLoadingFields] = useState(false);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [factorRoomData, setFactorRoomData] = useState({}); // Factor-based room data - always an object
  const [expandedFactors, setExpandedFactors] = useState(new Set()); // Track expanded factors
  const [panelData, setPanelData] = useState({}); // Panel-based data for Breaker Sizing
  const [expandedPanels, setExpandedPanels] = useState(new Set()); // Track expanded panels
  const [pipeData, setPipeData] = useState({}); // Pipe-based data for Head Loss Calculation
  const [expandedPipes, setExpandedPipes] = useState(new Set()); // Track expanded pipes
  const [systemType, setSystemType] = useState(""); // System type for Head Loss Calculation
  const [productData, setProductData] = useState({}); // Product-based data for Power Requirement
  const [expandedRooms, setExpandedRooms] = useState(new Set()); // Track expanded rooms for product-based
  const [availableProducts, setAvailableProducts] = useState([]); // Available switch/socket products
  const [condenserData, setCondenserData] = useState({}); // Condenser-based data for Condenser Pressure Drop
  const [expandedCondenserSegments, setExpandedCondenserSegments] = useState(
    new Set()
  ); // Track expanded condenser segments
  const [chillerData, setChillerData] = useState({}); // Chiller-based data for Chiller Pressure Drop
  const [expandedChillerSegments, setExpandedChillerSegments] = useState(
    new Set()
  ); // Track expanded chiller segments
  const [waterDemandData, setWaterDemandData] = useState({}); // Water Demand Calculation data
  const [waterSupplyData, setWaterSupplyData] = useState({}); // Water Supply Pipe Sizing data
  const [expandedWaterSupplyRooms, setExpandedWaterSupplyRooms] = useState(
    new Set()
  ); // Track expanded rooms for water supply
  const [drainageData, setDrainageData] = useState({}); // Drainage Pipe Sizing data
  const [expandedDrainageRooms, setExpandedDrainageRooms] = useState(new Set()); // Track expanded rooms for drainage
  const [headLossData, setHeadLossData] = useState({}); // Head Loss Calculation data
  const [expandedHeadLossPipes, setExpandedHeadLossPipes] = useState(new Set()); // Track expanded pipes for head loss

  // Room caching to reduce network calls
  const [roomCache, setRoomCache] = useState({});

  // Filtered data based on selections (with safety checks)
  // Subcategories are now filtered by API, so we use them directly
  const filteredSubCategories = safeInit(subcategories, []);

  const filteredCalculations = safeInit(Array.isArray(engineeringCalculations)
    ? engineeringCalculations.filter(
        (calc) => calc?.sub_category_id === selections.subCategory
      )
    : [], []);

  const filteredBuildingTypes = safeInit(Array.isArray(buildingTypes)
    ? buildingTypes.filter(
        (type) => type?.category_id === selections.buildingCategory
      )
    : [], []);



  // Get current calculation for easier access throughout component
  const currentCalculation = safeInit(Array.isArray(engineeringCalculations)
    ? engineeringCalculations.find((c) => c?._id === selections.calculation)
    : null, null);
  const currentCalculationConfig = safeInit(currentCalculation
    ? getCalculationConfig(currentCalculation.name)
    : null, null);

  // Handle selection changes
  const handleSelectionChange = (field, value) => {
    try {
    setSelections((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Reset dependent fields when parent changes
    if (field === "discipline") {
      setSelections((prev) => ({ ...prev, subCategory: "", calculation: "" }));
    } else if (field === "subCategory") {
      setSelections((prev) => ({ ...prev, calculation: "" }));
    } else if (field === "buildingCategory") {
      setSelections((prev) => ({ ...prev, buildingType: "" }));
      }
    } catch (error) {
      console.error("Error in handleSelectionChange:", error);
      toast.error("Error updating selection");
    }
  };

  // Check if Step 1 is complete
  const isStep1Complete =
    selections.discipline &&
    selections.subCategory &&
    selections.calculation &&
    selections.location &&
    selections.buildingCategory &&
    selections.buildingType;

  // Load calculation fields when calculation is selected
  useEffect(() => {
    if (selections.calculation) {
      loadCalculationFields();
    } else {
      // Ensure factorRoomData is always an object when no calculation is selected
      setFactorRoomData({});
    }
  }, [selections.calculation]);

  // Load available rooms when building type changes
  useEffect(() => {
    if (selections.buildingType) {
      loadAvailableRooms();
    } else {
      // Clear rooms when no building type is selected
      setAvailableRooms([]);
      setFactorRoomData({});
      setExpandedFactors(new Set());
    }
  }, [selections.buildingType]);

  const loadCalculationFields = async () => {
    if (!selections.calculation) return;

    setIsLoadingFields(true);
    try {
      const calculation = currentCalculation;

      if (!calculation) {
        toast.error("Could not find calculation details");
        return;
      }



      // Get calculation configuration
      const config = getCalculationConfig(calculation.name);



      if (config) {

        setCalculationFields(config.sections || []);

        // Initialize defaults into state
        if (config?.sections?.length) {
          const defaults = {};
          for (const field of config.sections) {
            if (field?.name && field?.default !== undefined) {
              defaults[field.name] = field.default;
            }
          }
          setCalculationData(prev => ({ ...defaults, ...prev }));
        }

        // Check if this is a panel-based calculation
        if (config.isPanelBased) {
          // Initialize panel data for panel-based calculations
          const initialPanelData = {};
          if (config.panels) {
            config.panels.forEach((panel) => {
              const panelDefaults = getPanelSpecificDefaults(panel);
              initialPanelData[panel] = panelDefaults;
            });
          }
          setPanelData(initialPanelData);

          // Expand first panel by default
          if (config.panels && config.panels.length > 0) {
            setExpandedPanels(new Set([config.panels[0]]));
          }

          // Clear room-based data for panel-based calculations
          setAvailableRooms([]);
          setFactorRoomData({});
          setExpandedFactors(new Set());
          // Clear room cache for panel-based calculations
          setRoomCache({});
        } else if (config.isPipeBased) {
          // Initialize pipe data for pipe-based calculations
          const initialPipeData = {};
          if (config.pipeDiameters) {
            config.pipeDiameters.forEach((pipe) => {
              const pipeDefaults = getPipeDiameterDefaults(
                pipe,
                systemType || "Hydrant System"
              );
              initialPipeData[pipe] = pipeDefaults;
            });
          }
          setPipeData(initialPipeData);

          // Expand first pipe by default
          if (config.pipeDiameters && config.pipeDiameters.length > 0) {
            setExpandedPipes(new Set([config.pipeDiameters[0]]));
          }

          // Clear other data for pipe-based calculations
          setAvailableRooms([]);
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setRoomCache({});
        } else if (config.isProductBased) {
          // Load both products and rooms for product-based calculations
          await Promise.all([loadAvailableProducts(), loadAvailableRooms()]);

          // Clear other data for product-based calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
        } else if (config.isCondenserBased) {
          // Initialize condenser data for condenser-based calculations
          const initialCondenserData = {};
          if (config.condenserSegments) {
            config.condenserSegments.forEach((segment) => {
              const segmentDefaults = getCondenserSegmentDefaults(segment);
              initialCondenserData[segment] = segmentDefaults;
            });
          }
          setCondenserData(initialCondenserData);

          // Expand first segment by default
          if (config.condenserSegments && config.condenserSegments.length > 0) {
            setExpandedCondenserSegments(
              new Set([config.condenserSegments[0]])
            );
          }

          // Clear other data for condenser-based calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
        } else if (config.isChillerBased) {
          // Initialize chiller data for chiller-based calculations
          const initialChillerData = {};
          if (config.chillerSegments) {
            config.chillerSegments.forEach((segment) => {
              const segmentDefaults = getChillerSegmentDefaults(segment);
              initialChillerData[segment] = segmentDefaults;
            });
          }
          setChillerData(initialChillerData);

          // Expand first segment by default
          if (config.chillerSegments && config.chillerSegments.length > 0) {
            setExpandedChillerSegments(new Set([config.chillerSegments[0]]));
          }

          // Clear other data for chiller-based calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
        } else if (config.isWaterDemandBased) {
          // Initialize water demand data
          setWaterDemandData({
            occupancy: [],
            carpetArea: 0,
            gardeningArea: 0,
            coolingTowerMakeup: 0,
            specialFactors: [],
          });

          // Clear other data for water demand calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
          setChillerData(null);
          setExpandedChillerSegments(new Set());
          setWaterSupplyData(null);
          setExpandedWaterSupplyRooms(new Set());
        } else if (config.isWaterSupplyBased) {
          // Load rooms for water supply calculations
          await loadAvailableRooms();

          // Clear other data for water supply calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
          setChillerData(null);
          setExpandedChillerSegments(new Set());
          setWaterDemandData(null);
        } else if (config.isDrainageBased) {
          // Load rooms for drainage calculations
          await loadAvailableRooms();

          // Clear other data for drainage calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
          setChillerData(null);
          setExpandedChillerSegments(new Set());
          setWaterDemandData(null);
          setWaterSupplyData(null);
          setExpandedWaterSupplyRooms(new Set());
        } else if (config.isHeadLossBased) {
          // No need to load rooms for head loss calculations
          // Clear other data for head loss calculations
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
          setChillerData(null);
          setExpandedChillerSegments(new Set());
          setWaterDemandData(null);
          setWaterSupplyData(null);
          setExpandedWaterSupplyRooms(new Set());
          setDrainageData(null);
          setExpandedDrainageRooms(new Set());
        } else if (config.isBuildingTypeBased) {
          // Building type-based calculations (like PUMP SIZING)
          // No need to load rooms, but need to initialize factor data
          setAvailableRooms([]);
          setFactorRoomData({});
          setExpandedFactors(new Set());
          setPanelData(null);
          setExpandedPanels(new Set());
          setPipeData(null);
          setExpandedPipes(new Set());
          setProductData(null);
          setExpandedRooms(new Set());
          setAvailableProducts([]);
          setCondenserData(null);
          setExpandedCondenserSegments(new Set());
          setChillerData(null);
          setExpandedChillerSegments(new Set());
          setWaterDemandData(null);
          setWaterSupplyData(null);
          setExpandedWaterSupplyRooms(new Set());
          setDrainageData(null);
          setExpandedDrainageRooms(new Set());
          setHeadLossData(null);
          setExpandedHeadLossPipes(new Set());
        } else {
          // Load rooms for room-based calculations
          await loadAvailableRooms();
        }
      } else {
        console.warn(
          "No configuration found for calculation:",
          calculation.name
        );
        // Fallback to default fields
        setCalculationFields([
          {
            name: "projectName",
            label: "Project Name",
            type: "text",
            required: true,
          },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            required: false,
          },
        ]);
        toast(
          `No field configuration found for calculation: ${calculation.name}`,
          {
            icon: "⚠️",
            style: {
              background: "#fef3c7",
              color: "#92400e",
              border: "1px solid #f59e0b",
            },
          }
        );
      }
    } catch (error) {
      console.error("Error loading calculation fields:", error);
      toast.error("Failed to load calculation fields");
    } finally {
      setIsLoadingFields(false);
    }
  };

  const loadAvailableRooms = async () => {
    try {
      if (!selections.buildingType) {
        setAvailableRooms([]);
        return;
      }

      // Check if rooms are already cached for this building type
      if (roomCache[selections.buildingType]) {
        setAvailableRooms(roomCache[selections.buildingType]);
        return;
      }

      // Fetch rooms from the API using the proper endpoint
      const response = await roomAPI.getByBuildingType(selections.buildingType);
      const fetchedRooms = response.data || [];

      if (fetchedRooms.length === 0) {
        toast("No rooms found for the selected building type.", {
          icon: "⚠️",
          style: {
            background: "#fef3c7",
            color: "#92400e",
            border: "1px solid #f59e0b",
          },
        });
        setAvailableRooms([]);
        setFactorRoomData({});
        setExpandedFactors(new Set());
        return;
      }

      // Cache the rooms for this building type
      setRoomCache((prev) => ({
        ...prev,
        [selections.buildingType]: fetchedRooms,
      }));

      // Filter out rooms with null names before setting state
      const validRooms = fetchedRooms.filter(room => room && room.name);

      setAvailableRooms(validRooms);

              // Initialize factor-based room data structure after calculation fields are loaded
        if (calculationFields.length > 0) {
          const initialFactorRoomData = {};
          
          // Get the current calculation configuration to filter out removed factors
          const currentConfig = currentCalculation ? getCalculationConfig(currentCalculation.name) : null;
          const validFactorNames = currentConfig?.sections?.map(section => section.name) || [];
          
          console.log("🔍 Section 2 Data: Valid factor names from config:", validFactorNames);
          
          // Add null safety for calculation fields and filter out removed factors
          calculationFields.forEach((factor) => {
            if (!factor || !factor.name) {
              console.warn("⚠️ Skipping invalid factor:", factor);
              return;
            }
            
            // Only include factors that are still defined in the current configuration
            if (!validFactorNames.includes(factor.name)) {
              console.log(`⚠️ Skipping removed factor: ${factor.name}`);
              return;
            }
            
            initialFactorRoomData[factor.name] = {};
            
            // Add null safety for rooms
            validRooms.forEach((room) => {
              if (!room || !room._id) {
                console.warn("⚠️ Skipping room without _id:", room);
                return;
              }

              // Initialize with default values based on calculation type and room name
              const roomDefaults = getRoomSpecificDefaults(
                currentCalculation?.name || "DIALUX", // calculation type (e.g., 'DIALUX')
                room.room_type || "general" // room type/name
              );
              
              // Ensure roomDefaults is an object
              if (roomDefaults && typeof roomDefaults === 'object') {
                initialFactorRoomData[factor.name][room.name] = roomDefaults; // Use room name instead of ID
              } else {
                console.warn(`⚠️ Invalid room defaults for ${room.name} - ${factor.name}:`, roomDefaults);
                initialFactorRoomData[factor.name][room.name] = {}; // Use room name instead of ID
              }
            });
          });
        
        // Initialize factorRoomData with Section 2 defaults
        console.log("🔍 Section 2 Data: Initializing factorRoomData with defaults for", calculationFields.length, "factors and", validRooms.length, "rooms");
        
        // Ensure we never set factorRoomData to null
        if (initialFactorRoomData && Object.keys(initialFactorRoomData).length > 0) {
        setFactorRoomData(initialFactorRoomData);
        } else {
          console.warn("⚠️ No valid factor room data to initialize, setting empty object");
          setFactorRoomData({});
        }

        // Expand first factor by default if there are rooms
        if (calculationFields.length > 0) {
          setExpandedFactors(new Set([calculationFields[0].name]));
        }
      }
    } catch (error) {
      console.error("Error loading rooms:", error);
      toast.error("Failed to load rooms for the selected building type");
      setAvailableRooms([]);
    }
  };

  const loadAvailableProducts = async () => {
    try {

      // Get the calculation configuration to determine discipline and subcategory
      const calculation = engineeringCalculations.find(
        (c) => c._id === selections.calculation
      );
      if (!calculation) {
        throw new Error("Calculation not found");
      }

      const config = getCalculationConfig(calculation.name);
      if (!config) {
        throw new Error("Calculation configuration not found");
      }



      // Find the discipline based on config
      const targetDiscipline = disciplines.find(
        (d) =>
          d.name &&
          d.name.toLowerCase().includes(config.discipline.toLowerCase())
      );

      if (!targetDiscipline) {
        setAvailableProducts(products);
        return;
      }

      // Find the subcategory based on config
      const targetSubcategory = subcategories.find(
        (s) =>
          s.discipline_id === targetDiscipline._id &&
          s.name &&
          s.name.toLowerCase().includes(config.subcategory.toLowerCase())
      );

      if (!targetSubcategory) {
        setAvailableProducts(products);
        return;
      }

      // Filter products based on subcategory
      let filteredProducts = products.filter((product) => {
        return product.sub_category_id === targetSubcategory._id;
      });

      // Additional filtering based on product category if specified
      if (config.productCategory && filteredProducts.length > 0) {
        const categoryFilteredProducts = filteredProducts.filter((product) => {
          if (!product || typeof product !== "object") return false;

          const productName = (product.name || "").toLowerCase();

          // Different filtering logic based on product category
          if (config.productCategory === "Switch and Socket") {
            const isSwitchOrSocket =
              productName.includes("switch") ||
              productName.includes("socket") ||
              productName.includes("outlet") ||
              productName.includes("point");


            return isSwitchOrSocket;
          } else if (config.productCategory === "Fire Extinguisher") {
            const isFireExtinguisher =
              productName.includes("fire") ||
              productName.includes("extinguisher") ||
              productName.includes("sprinkler");


            return isFireExtinguisher;
          } else if (config.productCategory === "Lighting") {
            const isLighting =
              productName.includes("light") ||
              productName.includes("lamp") ||
              productName.includes("bulb") ||
              productName.includes("fixture") ||
              productName.includes("luminaire");


            return isLighting;
          } else if (config.productCategory === "Cable") {
            const isCable =
              productName.includes("cable") ||
              productName.includes("wire") ||
              productName.includes("conductor");


            return isCable;
          }

          return true; // Default to include all products
        });

        filteredProducts = categoryFilteredProducts;
      }

      if (filteredProducts.length === 0) {
        // Fallback: show all products if no filtered products found
        setAvailableProducts(products);
        toast(
          `No specific ${
            config.productCategory || "matching"
          } products found. Showing all available products.`,
          {
            icon: "⚠️",
            style: {
              background: "#fef3c7",
              color: "#92400e",
              border: "1px solid #f59e0b",
            },
          }
        );
      } else {
        setAvailableProducts(filteredProducts);
        toast.success(
          `Loaded ${filteredProducts.length} ${
            config.productCategory || "matching"
          } products`
        );
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error(`Failed to load products: ${error.message}`);
      setAvailableProducts([]);
    }
  };

  const toggleFactorExpansion = (factorName) => {
    const newExpandedFactors = new Set(expandedFactors);
    if (newExpandedFactors.has(factorName)) {
      newExpandedFactors.delete(factorName);
    } else {
      newExpandedFactors.add(factorName);
    }
    setExpandedFactors(newExpandedFactors);
  };

  const togglePanelExpansion = (panelName) => {
    const newExpandedPanels = new Set(expandedPanels);
    if (newExpandedPanels.has(panelName)) {
      newExpandedPanels.delete(panelName);
    } else {
      newExpandedPanels.add(panelName);
    }
    setExpandedPanels(newExpandedPanels);
  };

  const handleFactorRoomFieldChange = (factorName, roomId, value) => {
    // Add null safety checks
    if (!factorName || !roomId) {
      console.warn("⚠️ handleFactorRoomFieldChange called with invalid parameters:", { factorName, roomId, value });
      return;
    }
    
    // Find the room name from the room ID
    const room = availableRooms.find(r => r._id === roomId);
    const roomName = room?.name || roomId; // Fallback to ID if name not found
    
    console.log(`📝 Section 2 Data: Updating ${factorName}.${roomName} (ID: ${roomId}) = ${value}`);
    
    setFactorRoomData((prev) => {
      // Ensure prev is an object
      const safePrev = prev || {};
      
      const newData = {
        ...safePrev,
        [factorName]: {
          ...(safePrev[factorName] || {}),
          [roomName]: value, // Use room name instead of ID
        },
      };
      return newData;
    });
  };

  const handlePanelFieldChange = (panelName, fieldName, value) => {
    setPanelData((prev) => ({
      ...prev,
      [panelName]: {
        ...prev[panelName],
        [fieldName]: value,
      },
    }));
  };

  const togglePipeExpansion = (pipeName) => {
    const newExpandedPipes = new Set(expandedPipes);
    if (newExpandedPipes.has(pipeName)) {
      newExpandedPipes.delete(pipeName);
    } else {
      newExpandedPipes.add(pipeName);
    }
    setExpandedPipes(newExpandedPipes);
  };

  const handlePipeFieldChange = (pipeName, fieldName, value) => {
    setPipeData((prev) => ({
      ...prev,
      [pipeName]: {
        ...prev[pipeName],
        [fieldName]: value,
      },
    }));
  };

  const handleSystemTypeChange = (newSystemType) => {
    setSystemType(newSystemType);
    // Reinitialize pipe data with new system type defaults
    const config = currentCalculationConfig;
    if (config && config.isPipeBased && config.pipeDiameters) {
      const initialPipeData = {};
      config.pipeDiameters.forEach((pipe) => {
        const pipeDefaults = getPipeDiameterDefaults(pipe, newSystemType);
        initialPipeData[pipe] = pipeDefaults;
      });
      setPipeData(initialPipeData);
    }
  };

  const toggleRoomExpansion = (roomName) => {
    // Add null safety
    if (!roomName || typeof roomName !== 'string') {
      console.warn("⚠️ toggleRoomExpansion called with invalid roomName:", roomName);
      return;
    }
    
    const newExpandedRooms = new Set(expandedRooms);
    if (newExpandedRooms.has(roomName)) {
      newExpandedRooms.delete(roomName);
    } else {
      newExpandedRooms.add(roomName);
    }
    setExpandedRooms(newExpandedRooms);
  };

  const addProductToRoom = (roomName) => {
    // Add null safety
    if (!roomName || typeof roomName !== 'string') {
      console.warn("⚠️ addProductToRoom called with invalid roomName:", roomName);
      return;
    }
    
    setProductData((prev) => ({
      ...prev,
      [roomName]: [
        ...(prev[roomName] || []),
        { productId: "", quantity: 1, productName: "" },
      ],
    }));
  };

  const removeProductFromRoom = (roomName, index) => {
    // Add null safety
    if (!roomName || typeof roomName !== 'string') {
      console.warn("⚠️ removeProductFromRoom called with invalid roomName:", roomName);
      return;
    }
    
    setProductData((prev) => ({
      ...prev,
      [roomName]: prev[roomName].filter((_, i) => i !== index),
    }));
  };

  const updateProductInRoom = (roomName, index, field, value) => {
    // Add null safety
    if (!roomName || typeof roomName !== 'string') {
      console.warn("⚠️ updateProductInRoom called with invalid roomName:", roomName);
      return;
    }
    
    setProductData((prev) => ({
      ...prev,
      [roomName]: prev[roomName].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const initializeRoomWithDefaults = (roomName) => {
    // Add null safety
    if (!roomName || typeof roomName !== 'string') {
      console.warn("⚠️ initializeRoomWithDefaults called with invalid roomName:", roomName);
      return;
    }
    
    const calculation = currentCalculation;
    const calculationType = calculation?.name || "POWER REQUIREMENT";
    const defaults = getRoomProductDefaults(roomName, calculationType);

    setProductData((prev) => ({
      ...prev,
      [roomName]: defaults,
    }));
  };

  const toggleCondenserSegmentExpansion = (segmentName) => {
    setExpandedCondenserSegments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(segmentName)) {
        newSet.delete(segmentName);
      } else {
        newSet.add(segmentName);
      }
      return newSet;
    });
  };

  const handleCondenserSegmentFieldChange = (segmentName, fieldName, value) => {
    setCondenserData((prev) => ({
      ...prev,
      [segmentName]: {
        ...prev[segmentName],
        [fieldName]: value,
      },
    }));
  };

  const initializeCondenserSegmentWithDefaults = (segmentName) => {
    const defaults = getCondenserSegmentDefaults(segmentName);

    setCondenserData((prev) => ({
      ...prev,
      [segmentName]: defaults,
    }));
  };

  const toggleChillerSegmentExpansion = (segmentName) => {
    setExpandedChillerSegments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(segmentName)) {
        newSet.delete(segmentName);
      } else {
        newSet.add(segmentName);
      }
      return newSet;
    });
  };

  const handleChillerSegmentFieldChange = (segmentName, fieldName, value) => {
    setChillerData((prev) => ({
      ...prev,
      [segmentName]: {
        ...prev[segmentName],
        [fieldName]: value,
      },
    }));
  };

  const initializeChillerSegmentWithDefaults = (segmentName) => {
    const defaults = getChillerSegmentDefaults(segmentName);

    setChillerData((prev) => ({
      ...prev,
      [segmentName]: defaults,
    }));
  };

  // Water Demand helper functions
  const addOccupancyType = () => {
    setWaterDemandData((prev) => ({
      ...prev,
      occupancy: [
        ...prev.occupancy,
        { type: "", count: 0, lpcd: 45, totalDemand: 0 },
      ],
    }));
  };

  const removeOccupancyType = (index) => {
    setWaterDemandData((prev) => ({
      ...prev,
      occupancy: prev.occupancy.filter((_, i) => i !== index),
    }));
  };

  const updateOccupancyType = (index, field, value) => {
    setWaterDemandData((prev) => {
      const updatedOccupancy = [...prev.occupancy];
      updatedOccupancy[index] = {
        ...updatedOccupancy[index],
        [field]: value,
      };

      // Auto-calculate total demand
      if (field === "count" || field === "lpcd") {
        const count = field === "count" ? value : updatedOccupancy[index].count;
        const lpcd = field === "lpcd" ? value : updatedOccupancy[index].lpcd;
        updatedOccupancy[index].totalDemand = count * lpcd;
      }

      return {
        ...prev,
        occupancy: updatedOccupancy,
      };
    });
  };

  const addSpecialFactor = () => {
    setWaterDemandData((prev) => ({
      ...prev,
      specialFactors: [...prev.specialFactors, { name: "", usage: 0 }],
    }));
  };

  const removeSpecialFactor = (index) => {
    setWaterDemandData((prev) => ({
      ...prev,
      specialFactors: prev.specialFactors.filter((_, i) => i !== index),
    }));
  };

  const updateSpecialFactor = (index, field, value) => {
    setWaterDemandData((prev) => {
      const updatedFactors = [...prev.specialFactors];
      updatedFactors[index] = {
        ...updatedFactors[index],
        [field]: value,
      };

      return {
        ...prev,
        specialFactors: updatedFactors,
      };
    });
  };

  const initializeWaterDemandWithDefaults = () => {
    const buildingType = buildingTypes.find(
      (b) => b._id === selections.buildingType
    );
    const defaults = getBuildingTypeOccupancyDefaults(buildingType?.name);


    setWaterDemandData((prev) => ({
      ...prev,
      occupancy: defaults.map((item) => ({
        ...item,
        totalDemand: item.count * item.lpcd,
      })),
    }));
  };

  const calculateTotalWaterDemand = () => {
    const occupancyTotal = waterDemandData.occupancy.reduce(
      (sum, item) => sum + (item.totalDemand || 0),
      0
    );
    const gardeningDemand = waterDemandData.gardeningArea * 5; // 5 L/day per sqm for gardening
    const coolingTowerDemand = waterDemandData.coolingTowerMakeup || 0;
    const specialFactorsTotal = waterDemandData.specialFactors.reduce(
      (sum, item) => sum + (item.usage || 0),
      0
    );

    return (
      occupancyTotal +
      gardeningDemand +
      coolingTowerDemand +
      specialFactorsTotal
    );
  };

  // Water Supply Pipe Sizing helper functions
  const toggleWaterSupplyRoomExpansion = (roomName) => {
    setExpandedWaterSupplyRooms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(roomName)) {
        newSet.delete(roomName);
      } else {
        newSet.add(roomName);
      }
      return newSet;
    });
  };

  const handleWaterSupplyFieldChange = (roomName, fieldName, value) => {
    setWaterSupplyData((prev) => ({
      ...prev,
      [roomName]: {
        ...prev[roomName],
        [fieldName]: parseInt(value) || 0,
      },
    }));
  };

  const initializeWaterSupplyRoomWithDefaults = (roomName) => {
    const defaults = getRoomPlumbingDefaults(roomName);

    setWaterSupplyData((prev) => ({
      ...prev,
      [roomName]: defaults,
    }));
  };

  const calculateRoomTotalFixtures = (roomName) => {
    const roomData = waterSupplyData[roomName] || {};
    return Object.values(roomData).reduce(
      (sum, count) => sum + (count || 0),
      0
    );
  };

  const calculateTotalFixtures = () => {
    if (!waterSupplyData) return 0;
    return Object.keys(waterSupplyData).reduce((total, roomName) => {
      return total + calculateRoomTotalFixtures(roomName);
    }, 0);
  };

  // Drainage Pipe Sizing helper functions
  const toggleDrainageRoomExpansion = (roomName) => {
    setExpandedDrainageRooms((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(roomName)) {
        newSet.delete(roomName);
      } else {
        newSet.add(roomName);
      }
      return newSet;
    });
  };

  const handleDrainageFieldChange = (roomName, fieldName, value) => {
    setDrainageData((prev) => ({
      ...prev,
      [roomName]: {
        ...prev[roomName],
        [fieldName]: parseInt(value) || 0,
      },
    }));
  };

  const initializeDrainageRoomWithDefaults = (roomName) => {
    const defaults = getRoomDrainageDefaults(roomName);

    setDrainageData((prev) => ({
      ...prev,
      [roomName]: defaults,
    }));
  };

  const calculateRoomTotalDrainageFixtures = (roomName) => {
    const roomData = drainageData[roomName] || {};
    return Object.values(roomData).reduce(
      (sum, count) => sum + (count || 0),
      0
    );
  };

  const calculateTotalDrainageFixtures = () => {
    if (!drainageData) return 0;
    return Object.keys(drainageData).reduce((total, roomName) => {
      return total + calculateRoomTotalDrainageFixtures(roomName);
    }, 0);
  };

  // Head Loss Calculation helper functions
  const toggleHeadLossPipeExpansion = (pipeDiameter) => {
    setExpandedHeadLossPipes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(pipeDiameter)) {
        newSet.delete(pipeDiameter);
      } else {
        newSet.add(pipeDiameter);
      }
      return newSet;
    });
  };

  const handleHeadLossFieldChange = (pipeDiameter, fieldName, value) => {
    setHeadLossData((prev) => ({
      ...prev,
      [pipeDiameter]: {
        ...prev[pipeDiameter],
        [fieldName]:
          fieldName === "pipeMaterial" ? value : parseFloat(value) || 0,
      },
    }));
  };

  const initializeHeadLossPipeWithDefaults = (pipeDiameter) => {
    const defaults = getHeadLossDefaults(pipeDiameter);

    setHeadLossData((prev) => ({
      ...prev,
      [pipeDiameter]: defaults,
    }));
  };

  const calculatePipeTotalFittings = (pipeDiameter) => {
    const pipeData = headLossData[pipeDiameter] || {};
    const fittingFields = [
      "SE90",
      "SE45",
      "WE90",
      "GV",
      "BFV",
      "NRV",
      "GLV",
      "ballValve",
    ];
    return fittingFields.reduce(
      (sum, field) => sum + (pipeData[field] || 0),
      0
    );
  };

  const calculateTotalFittings = () => {
    return Object.keys(headLossData).reduce((total, pipeDiameter) => {
      return total + calculatePipeTotalFittings(pipeDiameter);
    }, 0);
  };

  const handleNext = () => {
    if (isStep1Complete) {
      setCurrentStep(2);
      loadCalculationFields();
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
    setCalculationFields([]);
            setCalculationData(null);
    setFactorRoomData({});
        setPanelData(null);
    setPipeData(null);
    setProductData(null);
    setCondenserData(null);
    setChillerData(null);
    setWaterDemandData(null);
    setWaterSupplyData(null);
    setDrainageData(null);
    setHeadLossData(null);
    setExpandedFactors(new Set());
    setExpandedPanels(new Set());
    setExpandedPipes(new Set());
    setExpandedRooms(new Set());
    setExpandedCondenserSegments(new Set());
    setExpandedChillerSegments(new Set());
    setExpandedWaterSupplyRooms(new Set());
    setExpandedDrainageRooms(new Set());
    setExpandedHeadLossPipes(new Set());
    setSystemType(null);
    setAvailableProducts([]);
  };

  const handleCalculationFieldChange = (fieldName, value) => {
    setCalculationData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const buildPayload = ({
    selections,
    calculationData,
    factorRoomData,
    panelData,
    pipeData,
    productData,
    condenserData,
    chillerData,
    waterDemandData,
    waterSupplyData,
    drainageData,
    headLossData,
    systemType,
    calculationConfig,
    currentCalculation,
    buildingTypes,
    locations
  }) => {
    const relevantData = {
      discipline: selections.discipline,
      subCategory: selections.subCategory,
      calculation: selections.calculation,
      location: selections.location,
      buildingCategory: selections.buildingCategory,
      buildingType: selections.buildingType,
    };

    // normalize calculation name for backend filtering
    relevantData.calculationName = (currentCalculation?.name?.toUpperCase?.() || currentCalculation?.name || '');

    // include calculationData if present
    if (calculationData && Object.keys(calculationData).length > 0) {
      relevantData.calculationData = calculationData;
    }

    // Always include relevant Section 2 buckets when enabled by config
    if (calculationConfig?.isRoomBased) {
      // Ensure factorRoomData is always an object
      const safeFactorRoomData = factorRoomData || {};
      
      console.log("🔍 Section 2 Data: buildPayload checking factorRoomData with", Object.keys(safeFactorRoomData).length, "factors");
      
      // Filter out empty factors to avoid saving blank data
      const filteredFactorRoomData = {};
      Object.entries(safeFactorRoomData).forEach(([factorName, rooms]) => {
        if (rooms && Object.keys(rooms).length > 0) {
          // Check if any room has non-empty values for this factor
          const hasData = Object.values(rooms).some(value => 
            value !== null && value !== undefined && value !== '' && value !== 0
          );
          if (hasData) {
            filteredFactorRoomData[factorName] = rooms;
          }
        }
      });
      
      // Only include factorRoomData if it has actual data
      if (Object.keys(filteredFactorRoomData).length > 0) {
        relevantData.factorRoomData = filteredFactorRoomData;
        console.log("✅ Section 2 Data: Including filtered factorRoomData in payload (room-based calculation)");
      } else {
        console.log("⚠️ Section 2 Data: No valid factorRoomData to include, skipping");
      }
    }
    if (calculationConfig?.isPanelBased) {
      // Always include panelData for panel-based calculations to maintain structure
      relevantData.panelData = panelData || {};
      console.log("✅ Section 2 Data: Including panelData in payload (panel-based calculation)");
    }
    if (calculationConfig?.isPipeBased) {
      // Always include pipeData for pipe-based calculations to maintain structure
      relevantData.pipeData = pipeData || {};
      console.log("✅ Section 2 Data: Including pipeData in payload (pipe-based calculation)");
      if (systemType) relevantData.systemType = systemType;
    }
    if (calculationConfig?.isProductBased) {
      // Always include productData for product-based calculations to maintain structure
      relevantData.productData = productData || {};
      console.log("✅ Section 2 Data: Including productData in payload (product-based calculation)");
    }
    if (calculationConfig?.isCondenserBased) {
      // Always include condenserData for condenser-based calculations to maintain structure
      relevantData.condenserData = condenserData || {};
      console.log("✅ Section 2 Data: Including condenserData in payload (condenser-based calculation)");
    }
    if (calculationConfig?.isChillerBased) {
      // Always include chillerData for chiller-based calculations to maintain structure
      relevantData.chillerData = chillerData || {};
      console.log("✅ Section 2 Data: Including chillerData in payload (chiller-based calculation)");
    }
    if (calculationConfig?.isWaterDemandBased) {
      // Always include waterDemandData for water demand-based calculations to maintain structure
      relevantData.waterDemandData = waterDemandData || {};
      console.log("✅ Section 2 Data: Including waterDemandData in payload (water demand-based calculation)");
    }
    if (calculationConfig?.isWaterSupplyBased) {
      // Always include waterSupplyData for water supply-based calculations to maintain structure
      relevantData.waterSupplyData = waterSupplyData || {};
      console.log("✅ Section 2 Data: Including waterSupplyData in payload (water supply-based calculation)");
    }
    if (calculationConfig?.isDrainageBased) {
      // Always include drainageData for drainage-based calculations to maintain structure
      relevantData.drainageData = drainageData || {};
      console.log("✅ Section 2 Data: Including drainageData in payload (drainage-based calculation)");
    }
    if (calculationConfig?.isHeadLossBased) {
      // Always include headLossData for head loss-based calculations to maintain structure
      relevantData.headLossData = headLossData || {};
      console.log("✅ Section 2 Data: Including headLossData in payload (head loss-based calculation)");
    }
    if (calculationConfig?.isBuildingTypeBased) {
      // Always include factorRoomData for building type-based calculations to maintain structure
      const safeFactorRoomData = factorRoomData || {};
      relevantData.factorRoomData = safeFactorRoomData;
      console.log("✅ Section 2 Data: Including factorRoomData in payload (building type-based calculation)");
    }

    // Generated metadata (unchanged)
    const calc = currentCalculation;
    const buildingType = buildingTypes.find(b => b._id === selections.buildingType);
    const location = locations.find(l => l._id === selections.location);
    relevantData.projectName = `${calc?.name || "Engineering"} Design - ${buildingType?.name || "Building"} - ${location?.city || "Location"}`;
    relevantData.description = `Engineering design for ${calc?.name} calculation on ${buildingType?.name} building in ${location?.city}, ${location?.state}`;

          console.log("📤 Final payload (normalized):", JSON.stringify(relevantData, null, 2));
      console.log("🔍 Section 2 Data: Payload summary:", {
        hasFactorRoomData: !!relevantData.factorRoomData,
        hasPanelData: !!relevantData.panelData,
        hasPipeData: !!relevantData.pipeData,
        hasProductData: !!relevantData.productData,
        hasCondenserData: !!relevantData.condenserData,
        hasChillerData: !!relevantData.chillerData,
        hasWaterDemandData: !!relevantData.waterDemandData,
        hasWaterSupplyData: !!relevantData.waterSupplyData,
        hasDrainageData: !!relevantData.drainageData,
        hasHeadLossData: !!relevantData.headLossData,
        calculationName: relevantData.calculationName
      });
      
      // Log the new room name structure
      if (relevantData.factorRoomData) {
        console.log("🔍 Section 2 Data: Room name mapping in factorRoomData:");
        Object.entries(relevantData.factorRoomData).forEach(([factorName, rooms]) => {
          if (rooms && typeof rooms === 'object') {
            console.log(`  ${factorName}:`, Object.keys(rooms));
          }
        });
      }
      return relevantData;
  };

  const handleSubmit = async () => {
    try {
      const calculation = currentCalculation;
      const buildingType = buildingTypes.find(
        (b) => b._id === selections.buildingType
      );
      const location = locations.find((l) => l._id === selections.location);
      const config = getCalculationConfig(calculation?.name);

      // Get calculation configuration to determine what data is relevant
      const calculationConfig = getCalculationConfig(calculation?.name);
      
      // Debug: Log current Section 2 state before building payload
      console.log("🔍 Section 2 Data: Current factorRoomData has", factorRoomData ? Object.keys(factorRoomData).length : 0, "factors");
      if (factorRoomData && Object.keys(factorRoomData).length > 0) {
        Object.entries(factorRoomData).forEach(([factorName, rooms]) => {
          const roomCount = rooms ? Object.keys(rooms).length : 0;
          console.log(`🔍 Section 2 Data: Factor "${factorName}" has ${roomCount} rooms with data`);
          if (rooms && Object.keys(rooms).length > 0) {
            console.log(`🔍 Section 2 Data: Rooms for ${factorName}:`, Object.keys(rooms));
          }
        });
      }
      
      // Build payload using centralized helper
      const formData = buildPayload({
        selections,
        calculationData,
        factorRoomData,
        panelData,
        pipeData,
        productData,
        condenserData,
        chillerData,
        waterDemandData,
        waterSupplyData,
        drainageData,
        headLossData,
        systemType,
        calculationConfig,
        currentCalculation: calculation,
        buildingTypes,
        locations
      });

      // Validate that we have the minimum required data
      const hasRequiredData = formData.discipline && 
                             formData.subCategory && 
                             formData.calculation && 
                             formData.location && 
                             formData.buildingCategory && 
                             formData.buildingType;
      
      if (!hasRequiredData) {
        throw new Error("Missing required selections. Please complete Step 1 before submitting.");
      }
      
      // Check if we have any actual calculation data
      const hasCalculationData = formData.calculationData || 
                                formData.factorRoomData || 
                                formData.panelData || 
                                formData.pipeData || 
                                formData.productData || 
                                formData.condenserData || 
                                formData.chillerData || 
                                formData.waterDemandData || 
                                formData.waterSupplyData || 
                                formData.drainageData || 
                                formData.headLossData;
      
      if (!hasCalculationData) {
        toast("No calculation data entered. Please fill in the required fields before submitting.", {
          icon: "⚠️",
          style: {
            background: "#fef3c7",
            color: "#92400e",
            border: "1px solid #f59e0b",
          },
        });
        return;
      }

      // Use proper API configuration
      const apiUrl = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ENGINEERING_DESIGNS.CREATE}`;
      
      console.log("📦 Section 2 Data: Final payload being submitted with", Object.keys(formData).length, "fields");
      console.log("🔍 Section 2 Data: Payload contains factorRoomData:", !!formData.factorRoomData);
      
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        console.log("✅ Section 2 Data: Engineering design submitted successfully!");
        toast.success("Engineering design form submitted successfully!");

        // Reset form
        setSelections({
          discipline: "",
          subCategory: "",
          calculation: "",
          location: "",
          buildingCategory: "",
          buildingType: "",
        });
        setCalculationData(null);
        setFactorRoomData({});
        setPanelData(null);
        setPipeData(null);
        setProductData(null);
        setCondenserData(null);
        setChillerData(null);
        setWaterDemandData(null);
        setWaterSupplyData(null);
        setDrainageData(null);
        setHeadLossData(null);
        setCurrentStep(1);
        setCalculationFields([]);
        setAvailableRooms([]);
        setAvailableProducts([]);
        setExpandedFactors(new Set());
        setExpandedPanels(new Set());
        setExpandedPipes(new Set());
        setExpandedRooms(new Set());
        setExpandedCondenserSegments(new Set());
        setExpandedChillerSegments(new Set());
        setExpandedWaterSupplyRooms(new Set());
        setExpandedDrainageRooms(new Set());
        setExpandedHeadLossPipes(new Set());
        setSystemType(null);
      } else {
        throw new Error(result.error || result.message || "Failed to submit form");
      }
    } catch (error) {
      console.error("❌ Section 2 Data: Error submitting form:", error);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        toast.error("Network error: Could not connect to the server. Please check your connection.");
      } else if (error.message.includes('Failed to fetch')) {
        toast.error("Server error: Could not reach the backend server. Please try again later.");
      } else {
      toast.error(`Failed to submit form: ${error.message}`);
      }
    }
  };

  // Helper function to get unit tooltip text
  const getUnitTooltip = (unit) => {
    const unitTooltips = {
      lux: "Lux (illuminance)",
      sqm: "Square meters (area)",
      m: "Meters (length)",
      "m²": "Square meters (area)",
      "m³": "Cubic meters (volume)",
      "m³/h": "Cubic meters per hour (flow rate)",
      LPM: "Liters per minute (flow rate)",
      mm: "Millimeters (length)",
      "mm²": "Square millimeters (cross-sectional area)",
      kW: "Kilowatts (power)",
      W: "Watts (power)",
      V: "Volts (voltage)",
      A: "Amperes (current)",
      Amps: "Amperes (current)",
      "°C": "Degrees Celsius (temperature)",
      TR: "Tons of Refrigeration (cooling capacity)",
      Bar: "Bar (pressure)",
      Pa: "Pascal (pressure)",
      ACH: "Air Changes per Hour (ventilation)",
      "CFM/sft": "Cubic feet per minute per square foot (ventilation rate per area)",
      "CFM/Person": "Cubic feet per minute per person (ventilation rate per person)",
      persons: "Number of persons",
      pcs: "Pieces (count)",
      count: "Count (quantity)",
      units: "Units (quantity)",
      cores: "Cores (cable specification)",
      "%": "Percentage",
      kVAR: "Kilovolt-ampere reactive (reactive power)",
      "W/m²K": "Watts per square meter per Kelvin (heat transfer coefficient)",
      "W/m²": "Watts per square meter (heat flux)",
      kg: "Kilograms (mass)",
      ltr: "Liters (volume)",
      day: "Days (time)",
      h: "Hours (time)",
      min: "Minutes (time)",
      s: "Seconds (time)",
      ratio: "Dimensionless ratio (0-1)",
      zone: "Zone classification",
      type: "Type classification",
      direction: "Directional orientation",
      name: "Equipment name",
      product: "Product selection",
    };
    return unitTooltips[unit] || unit;
  };

  const renderField = (field, value, onChange, prefix = "") => {
    // Add null safety checks
    if (!field || !field.name) {
      console.warn("⚠️ renderField called with invalid field:", field);
      return <div className="text-red-500 text-xs">Error: Invalid field configuration</div>;
    }
    
    // Check if this field is still valid for the current calculation
    const currentConfig = currentCalculation ? getCalculationConfig(currentCalculation.name) : null;
    const validFactorNames = currentConfig?.sections?.map(section => section.name) || [];
    
    if (!validFactorNames.includes(field.name)) {
      console.log(`⚠️ Skipping rendering of removed factor: ${field.name}`);
      return null; // Don't render removed factors
    }
    
    const fieldName = prefix ? `${prefix}.${field.name}` : field.name;
    const fieldValue = (value ?? field.default ?? "");
    const hasUnit = field.unit && field.unit.trim() !== "";

    // Enhanced label with unit display
    const renderLabel = () => (
      <div className="flex items-center justify-between mb-1">
        <label className="block text-sm font-medium text-gray-700">
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {hasUnit && (
          <div className="flex items-center space-x-1">
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {field.unit}
            </span>
            <div className="relative group">
              <span className="text-xs text-blue-500 cursor-help">ⓘ</span>
              <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                {getUnitTooltip(field.unit)}
                <div className="absolute top-full right-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    );

    switch (field.type) {
      case "textarea":
        return (
          <div>
            {renderLabel()}
            <textarea
              value={fieldValue}
              onChange={(e) => onChange(fieldName, e.target.value)}
              className="w-full input"
              rows={3}
              placeholder={field.description}
              required={field.required}
            />
          </div>
        );
      case "select":
        return (
          <div>
            {renderLabel()}
            <select
              value={fieldValue}
              onChange={(e) => onChange(fieldName, e.target.value)}
              className="w-full input"
              required={field.required}
            >
              <option value="">Select {field.label}</option>
              {field.options?.map((option, index) => (
                <option
                  key={option.value || `option-${index}`}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );
      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={fieldValue}
              onChange={(e) => onChange(fieldName, e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              required={field.required}
            />
            {renderLabel()}
          </div>
        );
      default:
        return (
          <div>
            {renderLabel()}
            <input
              type={field.type}
              value={fieldValue}
              onChange={(e) => onChange(fieldName, e.target.value)}
              className="w-full input"
              placeholder={field.description}
              min={field.min}
              max={field.max}
              step={field.step}
              required={field.required}
            />
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Engineering design form...</p>
        </div>
      </div>
    );
  }

  // Additional safety check to ensure data is ready
  if (
    !Array.isArray(buildingTypes) ||
    !Array.isArray(buildingCategories) ||
    !Array.isArray(locations)
  ) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Preparing Data
          </h2>
          <p className="text-gray-600">Setting up the form data structure...</p>
          <p className="text-sm text-gray-500 mt-2">
            buildingTypes:{" "}
            {Array.isArray(buildingTypes) ? "Array" : typeof buildingTypes} |
            buildingCategories:{" "}
            {Array.isArray(buildingCategories)
              ? "Array"
              : typeof buildingCategories}{" "}
            | locations: {Array.isArray(locations) ? "Array" : typeof locations}
          </p>
        </div>
      </div>
    );
  }

  if (hasErrors) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Error Loading Data
          </h2>
          <p className="text-gray-600 mb-4">
            There was an error loading the required data. Please check your
            connection and try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }



  try {
  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {" "}
          Engineering Design Form 
        </h1>
        <p className="text-gray-600">
          Configure your engineering design parameters with automatic room
          loading
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4">
          <div
            className={`flex items-center space-x-2 ${
              currentStep >= 1 ? "text-blue-600" : "text-gray-400"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              1
            </div>
            <span className="font-medium">Project Setup</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
          <div
            className={`flex items-center space-x-2 ${
              currentStep >= 2 ? "text-blue-600" : "text-gray-400"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              2
            </div>
            <span className="font-medium">Room Configuration</span>
          </div>
        </div>
      </div>

      {/* Step 1: Initial Selections */}
      {currentStep === 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Step 1: Engineering Configuration
            </h2>
            <p className="text-gray-600">
              Select engineering discipline, calculation type, and building
              details
            </p>
          </div>

          {/* Engineering Configuration */}
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Engineering Discipline */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Engineering Discipline *
                </label>
                <select
                  value={selections.discipline}
                  onChange={(e) =>
                    handleSelectionChange("discipline", e.target.value)
                  }
                  className="w-full input"
                  required
                >
                  <option value="">Select Discipline</option>
                  {disciplines.map((discipline) => (
                    <option key={discipline._id} value={discipline._id}>
                      {discipline.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Engineering SubCategory */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Engineering SubCategory *
                </label>
                <select
                  value={selections.subCategory}
                  onChange={(e) =>
                    handleSelectionChange("subCategory", e.target.value)
                  }
                  className="w-full input"
                  disabled={!selections.discipline}
                  required
                >
                  <option value="">Select SubCategory</option>
                  {filteredSubCategories.map((subCategory) => (
                    <option key={subCategory._id} value={subCategory._id}>
                      {subCategory.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Engineering Calculation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Engineering Calculation *
                </label>
                <select
                  value={selections.calculation}
                  onChange={(e) =>
                    handleSelectionChange("calculation", e.target.value)
                  }
                  className="w-full input"
                  disabled={!selections.subCategory}
                  required
                >
                  <option value="">Select Calculation</option>
                  {filteredCalculations.map((calculation) => (
                    <option key={calculation._id} value={calculation._id}>
                      {calculation.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <select
                  value={selections.location}
                  onChange={(e) =>
                    handleSelectionChange("location", e.target.value)
                  }
                  className="w-full input"
                  required
                >
                  <option value="">Select Location</option>
                  {locations.map((location) => (
                    <option key={location._id} value={location._id}>
                      {location.city}, {location.state}, {location.country}
                    </option>
                  ))}
                </select>
              </div>

              {/* Building Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Building Category *
                </label>
                <select
                  value={selections.buildingCategory}
                  onChange={(e) =>
                    handleSelectionChange("buildingCategory", e.target.value)
                  }
                  className="w-full input"
                  required
                >
                  <option value="">Select Building Category</option>
                  {buildingCategories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Building Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Building Type *
                </label>
                <select
                  value={selections.buildingType}
                  onChange={(e) =>
                    handleSelectionChange("buildingType", e.target.value)
                  }
                  className="w-full input"
                  disabled={!selections.buildingCategory}
                  required
                >
                  <option value="">Select Building Type</option>
                  {filteredBuildingTypes.map((type) => (
                    <option key={type._id} value={type._id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Next Button */}
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleNext}
              disabled={!isStep1Complete}
              className="btn btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Room Configuration */}
      {currentStep === 2 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Step 2: Engineering Design Configuration
            </h2>
            <p className="text-gray-600">
              Configure calculation parameters and room-specific factors
            </p>
          </div>

          {isLoadingFields ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">
                  Loading calculation parameters...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Debug Information */}
              <div className="mb-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">
                    Debug Information
                  </h4>
                  <div className="text-xs text-blue-800 space-y-1">
                    <p>
                      Selected Calculation:{" "}
                      {engineeringCalculations.find(
                        (c) => c._id === selections.calculation
                      )?.name || "None"}
                    </p>
                    <p>Available Rooms: {availableRooms.length}</p>
                    <p>Available Products: {availableProducts.length}</p>
                    <p>Calculation Fields: {calculationFields.length}</p>
                    <p>
                      Is Product Based:{" "}
                      {getCalculationConfig(
                        engineeringCalculations.find(
                          (c) => c._id === selections.calculation
                        )?.name
                      )?.isProductBased
                        ? "Yes"
                        : "No"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 1: Global Calculation Parameters */}
              <div className="mb-8">
                <div className="border-b border-gray-200 pb-4 mb-6">
                  <h3 className="text-lg font-medium text-gray-900">
                    Section 1: Global Calculation Parameters
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    General project information and calculation settings
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {calculationFields.map((field) => (
                    <div key={field.name}>
                      {renderField(
                        field,
                        calculationData[field.name],
                        handleCalculationFieldChange
                      )}

                      {field.description && (
                        <p className="text-xs text-gray-500 mt-1">
                          {field.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: Factors */}
              <div className="mb-8">
                <div className="border-b border-gray-200 pb-4 mb-6">
                  <h3 className="text-lg font-medium text-gray-900">
                    Section 2: Factors
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Calculation factors and parameters
                  </p>
                </div>

                {/* Check if this is a panel-based calculation */}
                {calculationFields.length > 0 &&
                currentCalculationConfig?.isPanelBased ? (
                  // Panel-based structure for Breaker Sizing
                  <div className="space-y-4">
                    {currentCalculationConfig?.panels?.map((panel) => (
                      <div
                        key={panel}
                        className="border rounded-lg overflow-hidden"
                      >
                        {/* Panel Header */}
                        <div
                          className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                          onClick={() => togglePanelExpansion(panel)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              {expandedPanels.has(panel) ? (
                                <ChevronUp
                                  size={20}
                                  className="text-gray-600"
                                />
                              ) : (
                                <ChevronDown
                                  size={20}
                                  className="text-gray-600"
                                />
                              )}
                              <div>
                                <h4 className="text-lg font-medium text-gray-900">
                                  {panel}
                                </h4>
                                <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                  <span>Electrical Panel</span>
                                  <span>
                                    {calculationFields.length} parameters
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-sm text-gray-500">
                              {expandedPanels.has(panel)
                                ? "Collapse"
                                : "Expand"}
                            </div>
                          </div>
                        </div>

                        {/* Panel Content - Input Fields */}
                        {expandedPanels.has(panel) && (
                          <div className="p-4 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {calculationFields.map((field) => (
                                <div
                                  key={`${panel}-${field.name}`}
                                  className="border rounded p-3 bg-gray-50"
                                >
                                  {renderField(
                                    field,
                                    panelData[panel]?.[field.name],
                                    (fieldName, value) =>
                                      handlePanelFieldChange(
                                        panel,
                                        fieldName,
                                        value
                                      )
                                  )}

                                  {field.description && (
                                    <p className="text-xs text-gray-500 mt-1">
                                      {field.description}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isPipeBased ? (
                  // Pipe-based structure for Head Loss Calculation
                  <div className="space-y-4">
                    {/* System Type Selection */}
                    <div className="mb-6">
                      <div className="border rounded-lg p-4 bg-blue-50">
                        <h4 className="text-lg font-medium text-gray-900 mb-3">
                          System Type Selection
                        </h4>
                        <div className="flex space-x-4">
                          {currentCalculationConfig?.systemTypes?.map(
                            (type) => (
                              <button
                                key={type}
                                onClick={() => handleSystemTypeChange(type)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                  systemType === type
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                                }`}
                              >
                                {type}
                              </button>
                            )
                          )}
                        </div>
                        {systemType && (
                          <p className="text-sm text-gray-600 mt-2">
                            Selected:{" "}
                            <span className="font-medium">{systemType}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Pipe Diameter Sections */}
                    {systemType &&
                      currentCalculationConfig?.pipeDiameters?.map((pipe) => (
                        <div
                          key={pipe}
                          className="border rounded-lg overflow-hidden"
                        >
                          {/* Pipe Header */}
                          <div
                            className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => togglePipeExpansion(pipe)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {expandedPipes.has(pipe) ? (
                                  <ChevronUp
                                    size={20}
                                    className="text-gray-600"
                                  />
                                ) : (
                                  <ChevronDown
                                    size={20}
                                    className="text-gray-600"
                                  />
                                )}
                                <div>
                                  <h4 className="text-lg font-medium text-gray-900">
                                    {pipe}
                                  </h4>
                                  <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                    <span>Pipe Section</span>
                                    <span>
                                      {calculationFields.length} parameters
                                    </span>
                                    <span className="text-blue-600">
                                      {systemType}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-sm text-gray-500">
                                {expandedPipes.has(pipe)
                                  ? "Collapse"
                                  : "Expand"}
                              </div>
                            </div>
                          </div>

                          {/* Pipe Content - Input Fields */}
                          {expandedPipes.has(pipe) && (
                            <div className="p-4 bg-white">
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {calculationFields.map((field) => (
                                  <div
                                    key={`${pipe}-${field.name}`}
                                    className="border rounded p-3 bg-gray-50"
                                  >
                                    {renderField(
                                      field,
                                      pipeData[pipe]?.[field.name],
                                      (fieldName, value) =>
                                        handlePipeFieldChange(
                                          pipe,
                                          fieldName,
                                          value
                                        )
                                    )}

                                    {field.description && (
                                      <p className="text-xs text-gray-500 mt-1">
                                        {field.description}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isProductBased ? (
                  // Product-based structure for various product types
                  <div className="space-y-4">
                    {availableRooms.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                          <div className="text-yellow-800">
                            <h4 className="text-lg font-medium mb-2">
                              No Rooms Found
                            </h4>
                            <p className="text-sm mb-4">
                              No rooms are available for the selected building
                              type:{" "}
                              <strong>
                                {buildingTypes.find(
                                  (b) => b._id === selections.buildingType
                                )?.name || "Unknown"}
                              </strong>
                            </p>
                            <div className="text-xs text-yellow-700">
                              <p>Possible solutions:</p>
                              <ul className="list-disc list-inside mt-2 space-y-1">
                                <li>
                                  Select a different building type that has
                                  rooms
                                </li>
                                <li>
                                  Add rooms to this building type in the admin
                                  panel
                                </li>
                                <li>
                                  Check if the building type is properly
                                  configured
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      availableRooms
                        .filter(room => room && room.name && typeof room.name === 'string' && room.name.trim() !== '') // Enhanced filtering
                        .map((room, index) => {

                        const calculationConfig = currentCalculationConfig;
                        const productCategory =
                          calculationConfig?.productCategory || "Product";
                        const sectionTitle =
                          calculationConfig?.name === "FIRE EXTINGUISHER"
                            ? "Fire Extinguisher Placement"
                            : `${productCategory} Requirements`;

                        // Create a display name for the room using actual room name from API
                        const roomDisplayName = room.name || `Room ${index + 1}`;
                        const roomKey = room._id || `room-${index}`;

                        return (
                          <div
                            key={roomKey}
                            className="border rounded-lg overflow-hidden"
                          >
                            {/* Room Header */}
                            <div
                              className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                              onClick={() => {
                                if (roomDisplayName && typeof roomDisplayName === 'string') {
                                  toggleRoomExpansion(roomDisplayName);
                                }
                              }}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  {roomDisplayName && expandedRooms.has(roomDisplayName) ? (
                                    <ChevronUp
                                      size={20}
                                      className="text-gray-600"
                                    />
                                  ) : (
                                    <ChevronDown
                                      size={20}
                                      className="text-gray-600"
                                    />
                                  )}
                                  <div>
                                    <h4 className="text-lg font-medium text-gray-900">
                                      {roomDisplayName}
                                    </h4>
                                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                      <span>{sectionTitle}</span>
                                      <span>
                                        {roomDisplayName && productData[roomDisplayName]?.length ||
                                          0}{" "}
                                        products
                                      </span>
                                      {room.typical_area_sqm && (
                                        <span>
                                          Area: {room.typical_area_sqm} m²
                                        </span>
                                      )}
                                      {room.floor_id?.floor_name && (
                                        <span>
                                          Floor: {room.floor_id.floor_name}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-sm text-gray-500">
                                  {roomDisplayName && expandedRooms.has(roomDisplayName)
                                    ? "Collapse"
                                    : "Expand"}
                                </div>
                              </div>
                            </div>

                            {/* Room Content - Product Management */}
                            {roomDisplayName && expandedRooms.has(roomDisplayName) && (
                              <div className="p-4 bg-white">
                                <div className="mb-4">
                                  <h5 className="text-md font-medium text-gray-900 mb-3">
                                    {sectionTitle}
                                  </h5>

                                  {/* Add Product Button */}
                                  <button
                                    onClick={() => {
                                      if (roomDisplayName && typeof roomDisplayName === 'string') {
                                        addProductToRoom(roomDisplayName);
                                      }
                                    }}
                                    className="btn btn-primary mb-4"
                                  >
                                    ➕ Add {productCategory}
                                  </button>

                                  {/* Initialize with defaults button */}
                                  {roomDisplayName && (!productData[roomDisplayName] ||
                                    productData[roomDisplayName].length ===
                                      0) && (
                                    <button
                                      onClick={() => {
                                        if (roomDisplayName && typeof roomDisplayName === 'string') {
                                          initializeRoomWithDefaults(roomDisplayName);
                                        }
                                      }}
                                      className="btn btn-secondary mb-4 ml-2"
                                    >
                                      📋 Load Default Products for{" "}
                                      {roomDisplayName}
                                    </button>
                                  )}

                                  {/* Product List */}
                                  {roomDisplayName && productData[roomDisplayName] &&
                                    productData[roomDisplayName].length > 0 && (
                                      <div className="space-y-3">
                                        {productData[roomDisplayName].map(
                                          (product, index) => (
                                            <div
                                              key={index}
                                              className="border rounded p-3 bg-gray-50"
                                            >
                                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                {/* Product Selection */}
                                                <div>
                                                  {renderField(
                                                    {
                                                      name: "productId",
                                                      label: `${productCategory} Type`,
                                                      type: "select",
                                                      required: true,
                                                      unit: "product",
                                                      options:
                                                        availableProducts.map(
                                                          (prod) => ({
                                                            value: prod._id,
                                                            label: `${
                                                              prod.name
                                                            } ${
                                                              prod.capacity
                                                                ? `(${prod.capacity})`
                                                                : ""
                                                            }`,
                                                          })
                                                        ),
                                                    },
                                                    product.productId,
                                                    (fieldName, value) => {
                                                      const selectedProduct =
                                                        availableProducts.find(
                                                          (p) => p._id === value
                                                        );
                                                      updateProductInRoom(
                                                        roomDisplayName,
                                                        index,
                                                        "productId",
                                                        value
                                                      );
                                                      updateProductInRoom(
                                                        roomDisplayName,
                                                        index,
                                                        "productName",
                                                        selectedProduct?.name ||
                                                          ""
                                                      );
                                                    }
                                                  )}
                                                </div>

                                                {/* Quantity */}
                                                <div>
                                                  {renderField(
                                                    {
                                                      name: "quantity",
                                                      label: "Quantity",
                                                      type: "number",
                                                      required: true,
                                                      unit: "units",
                                                      min: 1,
                                                      max: 100,
                                                    },
                                                    product.quantity,
                                                    (fieldName, value) =>
                                                      updateProductInRoom(
                                                        roomDisplayName,
                                                        index,
                                                        "quantity",
                                                        parseInt(value) || 1
                                                      )
                                                  )}
                                                </div>

                                                {/* Remove Button */}
                                                <div className="flex items-end">
                                                  <button
                                                    onClick={() =>
                                                      removeProductFromRoom(
                                                        roomDisplayName,
                                                        index
                                                      )
                                                    }
                                                    className="btn btn-danger w-full"
                                                  >
                                                    🗑️ Remove
                                                  </button>
                                                </div>
                                              </div>

                                              {/* Product Info */}
                                              {product.productName && (
                                                <div className="mt-2 text-xs text-gray-600">
                                                  Selected:{" "}
                                                  <span className="font-medium">
                                                    {product.productName}
                                                  </span>
                                                </div>
                                              )}
                                            </div>
                                          )
                                        )}
                                      </div>
                                    )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isCondenserBased ? (
                  // Condenser-based structure for Condenser Pressure Drop
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-4 mb-6">
                      <h3 className="text-lg font-medium text-gray-900">
                        Factors
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Condenser pressure drop calculation segments
                      </p>
                    </div>

                    {currentCalculationConfig?.condenserSegments?.map(
                      (segment) => (
                        <div
                          key={segment}
                          className="border rounded-lg overflow-hidden"
                        >
                          {/* Segment Header */}
                          <div
                            className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() =>
                              toggleCondenserSegmentExpansion(segment)
                            }
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {expandedCondenserSegments.has(segment) ? (
                                  <ChevronUp
                                    size={20}
                                    className="text-gray-600"
                                  />
                                ) : (
                                  <ChevronDown
                                    size={20}
                                    className="text-gray-600"
                                  />
                                )}
                                <div>
                                  <h4 className="text-lg font-medium text-gray-900">
                                    {segment}
                                  </h4>
                                  <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                    <span>Condenser Segment</span>
                                    <span>
                                      {calculationFields.length} parameters
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-sm text-gray-500">
                                {expandedCondenserSegments.has(segment)
                                  ? "Collapse"
                                  : "Expand"}
                              </div>
                            </div>
                          </div>

                          {/* Segment Content - Input Fields */}
                          {expandedCondenserSegments.has(segment) && (
                            <div className="p-4 bg-white">
                              <div className="mb-4">
                                <button
                                  onClick={() =>
                                    initializeCondenserSegmentWithDefaults(
                                      segment
                                    )
                                  }
                                  className="btn btn-secondary mb-4"
                                >
                                  📋 Load Default Values for {segment}
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {calculationFields.map((field) => (
                                  <div
                                    key={`${segment}-${field.name}`}
                                    className="border rounded p-3 bg-gray-50"
                                  >
                                    {renderField(
                                      field,
                                      condenserData[segment]?.[field.name],
                                      (fieldName, value) =>
                                        handleCondenserSegmentFieldChange(
                                          segment,
                                          fieldName,
                                          value
                                        )
                                    )}

                                    {field.description && (
                                      <p className="text-xs text-gray-500 mt-1">
                                        {field.description}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isChillerBased ? (
                  // Chiller-based structure for Chiller Pressure Drop
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-4 mb-6">
                      <h3 className="text-lg font-medium text-gray-900">
                        Factors
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Chiller pressure drop calculation segments
                      </p>
                    </div>

                    {currentCalculationConfig?.chillerSegments?.map(
                      (segment) => (
                        <div
                          key={segment}
                          className="border rounded-lg overflow-hidden"
                        >
                          {/* Segment Header */}
                          <div
                            className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() =>
                              toggleChillerSegmentExpansion(segment)
                            }
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                {expandedChillerSegments.has(segment) ? (
                                  <ChevronUp
                                    size={20}
                                    className="text-gray-600"
                                  />
                                ) : (
                                  <ChevronDown
                                    size={20}
                                    className="text-gray-600"
                                  />
                                )}
                                <div>
                                  <h4 className="text-lg font-medium text-gray-900">
                                    {segment}
                                  </h4>
                                  <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                    <span>Chiller Segment</span>
                                    <span>
                                      {calculationFields.length} parameters
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-sm text-gray-500">
                                {expandedChillerSegments.has(segment)
                                  ? "Collapse"
                                  : "Expand"}
                              </div>
                            </div>
                          </div>

                          {/* Segment Content - Input Fields */}
                          {expandedChillerSegments.has(segment) && (
                            <div className="p-4 bg-white">
                              <div className="mb-4">
                                <button
                                  onClick={() =>
                                    initializeChillerSegmentWithDefaults(
                                      segment
                                    )
                                  }
                                  className="btn btn-secondary mb-4"
                                >
                                  📋 Load Default Values for {segment}
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {calculationFields.map((field) => (
                                  <div
                                    key={`${segment}-${field.name}`}
                                    className="border rounded p-3 bg-gray-50"
                                  >
                                    {renderField(
                                      field,
                                      chillerData[segment]?.[field.name],
                                      (fieldName, value) =>
                                        handleChillerSegmentFieldChange(
                                          segment,
                                          fieldName,
                                          value
                                        )
                                    )}

                                    {field.description && (
                                      <p className="text-xs text-gray-500 mt-1">
                                        {field.description}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isWaterDemandBased ? (
                  // Water Demand-based structure
                  <div className="space-y-6">
                    {/* Section 1: Occupancy */}
                    <div className="border rounded-lg overflow-hidden">
                      <div className="bg-blue-50 px-4 py-3 border-b">
                        <div className="flex items-center justify-between">
                          <h4 className="text-lg font-medium text-gray-900">
                            Occupancy
                          </h4>
                          <button
                            onClick={addOccupancyType}
                            className="btn btn-primary text-sm"
                          >
                            ➕ Add Occupancy Type
                          </button>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Define different types of occupancy and their water
                          demand
                        </p>
                      </div>

                      <div className="p-4 bg-white">
                        {waterDemandData.occupancy.length === 0 ? (
                          <div className="text-center py-6">
                            <p className="text-gray-500 mb-4">
                              No occupancy types added yet
                            </p>
                            <button
                              onClick={initializeWaterDemandWithDefaults}
                              className="btn btn-secondary"
                            >
                              📋 Load Default Occupancy for{" "}
                              {buildingTypes.find(
                                (b) => b._id === selections.buildingType
                              )?.name || "Building Type"}
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {waterDemandData.occupancy.map(
                              (occupancy, index) => (
                                <div
                                  key={index}
                                  className="border rounded p-4 bg-gray-50"
                                >
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    {/* Occupancy Type */}
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Occupancy Type *
                                      </label>
                                      <select
                                        value={occupancy.type}
                                        onChange={(e) => {
                                          const selectedType = e.target.value;
                                          updateOccupancyType(
                                            index,
                                            "type",
                                            selectedType
                                          );
                                          updateOccupancyType(
                                            index,
                                            "lpcd",
                                            getOccupancyTypeDefaults(
                                              selectedType
                                            )
                                          );
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      >
                                        <option value="">Select Type</option>
                                        {currentCalculationConfig?.occupancyTypes?.map(
                                          (type) => (
                                            <option key={type} value={type}>
                                              {type}
                                            </option>
                                          )
                                        )}
                                      </select>
                                    </div>

                                    {/* Number of Persons */}
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        No. of Persons *
                                        <span className="text-xs text-gray-500 ml-1">
                                          ⓘ persons
                                        </span>
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        value={occupancy.count}
                                        onChange={(e) =>
                                          updateOccupancyType(
                                            index,
                                            "count",
                                            parseInt(e.target.value) || 0
                                          )
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>

                                    {/* LPCD */}
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Liters/Capita/Day *
                                        <span className="text-xs text-gray-500 ml-1">
                                          ⓘ L/capita/day
                                        </span>
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        value={occupancy.lpcd}
                                        onChange={(e) =>
                                          updateOccupancyType(
                                            index,
                                            "lpcd",
                                            parseInt(e.target.value) || 0
                                          )
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>

                                    {/* Total Demand */}
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Total Demand
                                        <span className="text-xs text-gray-500 ml-1">
                                          ⓘ L/day
                                        </span>
                                      </label>
                                      <input
                                        type="number"
                                        value={occupancy.totalDemand || 0}
                                        readOnly
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                                      />
                                    </div>
                                  </div>

                                  {/* Remove Button */}
                                  <div className="mt-3 flex justify-end">
                                    <button
                                      onClick={() => removeOccupancyType(index)}
                                      className="btn btn-danger text-sm"
                                    >
                                      🗑️ Remove
                                    </button>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Section 2: Area Information */}
                    <div className="border rounded-lg overflow-hidden">
                      <div className="bg-green-50 px-4 py-3 border-b">
                        <h4 className="text-lg font-medium text-gray-900">
                          Area Information
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Building area details for water demand calculation
                        </p>
                      </div>

                      <div className="p-4 bg-white">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {/* Total Carpet Area */}
                          <div>
                            {renderField(
                              {
                                name: "carpet_area",
                                label: "Total Carpet Area",
                                type: "number",
                                required: true,
                                unit: "sqm",
                                min: 0,
                                max: 100000,
                              },
                              waterDemandData.carpetArea,
                              (fieldName, value) =>
                                setWaterDemandData((prev) => ({
                                  ...prev,
                                  carpetArea: parseFloat(value) || 0,
                                }))
                            )}
                          </div>

                          {/* Gardening Area */}
                          <div>
                            {renderField(
                              {
                                name: "gardening_area",
                                label: "Gardening Area",
                                type: "number",
                                required: false,
                                unit: "sqm",
                                min: 0,
                                max: 50000,
                              },
                              waterDemandData.gardeningArea,
                              (fieldName, value) =>
                                setWaterDemandData((prev) => ({
                                  ...prev,
                                  gardeningArea: parseFloat(value) || 0,
                                }))
                            )}
                          </div>

                          {/* Cooling Tower Make-up */}
                          <div>
                            {renderField(
                              {
                                name: "cooling_tower_makeup",
                                label: "Make-up Water for Cooling Tower",
                                type: "number",
                                required: false,
                                unit: "L/day",
                                min: 0,
                                max: 100000,
                              },
                              waterDemandData.coolingTowerMakeup,
                              (fieldName, value) =>
                                setWaterDemandData((prev) => ({
                                  ...prev,
                                  coolingTowerMakeup: parseFloat(value) || 0,
                                }))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Special Factors */}
                    <div className="border rounded-lg overflow-hidden">
                      <div className="bg-purple-50 px-4 py-3 border-b">
                        <div className="flex items-center justify-between">
                          <h4 className="text-lg font-medium text-gray-900">
                            Special Water Demand Factors
                          </h4>
                          <button
                            onClick={addSpecialFactor}
                            className="btn btn-primary text-sm"
                          >
                            ➕ Add Special Factor
                          </button>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          Additional water demand factors (optional)
                        </p>
                      </div>

                      <div className="p-4 bg-white">
                        {waterDemandData.specialFactors.length === 0 ? (
                          <div className="text-center py-6">
                            <p className="text-gray-500">
                              No special factors added
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {waterDemandData.specialFactors.map(
                              (factor, index) => (
                                <div
                                  key={index}
                                  className="border rounded p-4 bg-gray-50"
                                >
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Factor Name */}
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Factor Name *
                                      </label>
                                      <input
                                        type="text"
                                        value={factor.name}
                                        onChange={(e) =>
                                          updateSpecialFactor(
                                            index,
                                            "name",
                                            e.target.value
                                          )
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="e.g., Laundry Service, Swimming Pool"
                                      />
                                    </div>

                                    {/* Estimated Usage */}
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Estimated Usage *
                                        <span className="text-xs text-gray-500 ml-1">
                                          ⓘ L/day
                                        </span>
                                      </label>
                                      <input
                                        type="number"
                                        min="0"
                                        value={factor.usage}
                                        onChange={(e) =>
                                          updateSpecialFactor(
                                            index,
                                            "usage",
                                            parseFloat(e.target.value) || 0
                                          )
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                  </div>

                                  {/* Remove Button */}
                                  <div className="mt-3 flex justify-end">
                                    <button
                                      onClick={() => removeSpecialFactor(index)}
                                      className="btn btn-danger text-sm"
                                    >
                                      🗑️ Remove
                                    </button>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Section 4: Total Calculation */}
                    <div className="border rounded-lg overflow-hidden">
                      <div className="bg-yellow-50 px-4 py-3 border-b">
                        <h4 className="text-lg font-medium text-gray-900">
                          Total Water Demand Calculation
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Summary of all water demand components
                        </p>
                      </div>

                      <div className="p-4 bg-white">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                          <div className="text-center p-3 bg-blue-50 rounded">
                            <div className="text-2xl font-bold text-blue-600">
                              {waterDemandData.occupancy
                                .reduce(
                                  (sum, item) => sum + (item.totalDemand || 0),
                                  0
                                )
                                .toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">
                              Occupancy Demand (L/day)
                            </div>
                          </div>

                          <div className="text-center p-3 bg-green-50 rounded">
                            <div className="text-2xl font-bold text-green-600">
                              {(
                                waterDemandData.gardeningArea * 5
                              ).toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">
                              Gardening Demand (L/day)
                            </div>
                          </div>

                          <div className="text-center p-3 bg-purple-50 rounded">
                            <div className="text-2xl font-bold text-purple-600">
                              {waterDemandData.coolingTowerMakeup.toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">
                              Cooling Tower (L/day)
                            </div>
                          </div>

                          <div className="text-center p-3 bg-orange-50 rounded">
                            <div className="text-2xl font-bold text-orange-600">
                              {waterDemandData.specialFactors
                                .reduce(
                                  (sum, item) => sum + (item.usage || 0),
                                  0
                                )
                                .toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">
                              Special Factors (L/day)
                            </div>
                          </div>
                        </div>

                        <div className="text-center p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white">
                          <div className="text-3xl font-bold mb-2">
                            🔹 Estimated Total Water Demand:{" "}
                            {calculateTotalWaterDemand().toLocaleString()}{" "}
                            Liters per Day
                          </div>
                          <div className="text-lg opacity-90">
                            ≈ {(calculateTotalWaterDemand() / 1000).toFixed(1)}{" "}
                            m³ per Day
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isWaterSupplyBased ? (
                  // Water Supply Pipe Sizing structure
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-4 mb-6">
                      <h3 className="text-lg font-medium text-gray-900">
                        Factors
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Water supply pipe sizing calculation based on plumbing
                        fixtures in each room
                      </p>
                    </div>

                    {availableRooms.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                          <div className="text-yellow-800">
                            <h4 className="text-lg font-medium mb-2">
                              No Rooms Found
                            </h4>
                            <p className="text-sm mb-4">
                              No rooms are available for the selected building
                              type:{" "}
                              <strong>
                                {buildingTypes.find(
                                  (b) => b._id === selections.buildingType
                                )?.name || "Unknown"}
                              </strong>
                            </p>
                            <div className="text-xs text-yellow-700">
                              <p>Possible solutions:</p>
                              <ul className="list-disc list-inside mt-2 space-y-1">
                                <li>
                                  Select a different building type that has
                                  rooms
                                </li>
                                <li>
                                  Add rooms to this building type in the admin
                                  panel
                                </li>
                                <li>
                                  Check if the building type is properly
                                  configured
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                                                {availableRooms
                          .filter(room => room && room.name && typeof room.name === 'string' && room.name.trim() !== '') // Enhanced filtering
                          .map((room, index) => {
                            const roomDisplayName = room.name || `Room ${index + 1}`;
                            const roomKey = room._id || `room-${index}`;

                          return (
                            <div
                              key={roomKey}
                              className="border rounded-lg overflow-hidden"
                            >
                              {/* Room Header */}
                              <div
                                className="bg-blue-50 px-4 py-3 cursor-pointer hover:bg-blue-100 transition-colors"
                                onClick={() =>
                                  toggleWaterSupplyRoomExpansion(
                                    roomDisplayName
                                  )
                                }
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                    {expandedWaterSupplyRooms.has(
                                      roomDisplayName
                                    ) ? (
                                      <ChevronUp
                                        size={20}
                                        className="text-gray-600"
                                      />
                                    ) : (
                                      <ChevronDown
                                        size={20}
                                        className="text-gray-600"
                                      />
                                    )}
                                    <div>
                                      <h4 className="text-lg font-medium text-gray-900">
                                        {roomDisplayName}
                                      </h4>
                                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                        <span>Plumbing Fixtures</span>
                                        <span>
                                          {calculateRoomTotalFixtures(
                                            roomDisplayName
                                          )}{" "}
                                          total fixtures
                                        </span>
                                        {room.typical_area_sqm && (
                                          <span>
                                            Area: {room.typical_area_sqm} m²
                                          </span>
                                        )}
                                        {room.floor_id?.floor_name && (
                                          <span>
                                            Floor: {room.floor_id.floor_name}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {expandedWaterSupplyRooms.has(
                                      roomDisplayName
                                    )
                                      ? "Collapse"
                                      : "Expand"}
                                  </div>
                                </div>
                              </div>

                              {/* Room Content - Plumbing Fixtures */}
                              {expandedWaterSupplyRooms.has(
                                roomDisplayName
                              ) && (
                                <div className="p-4 bg-white">
                                  <div className="mb-4">
                                    <button
                                      onClick={() =>
                                        initializeWaterSupplyRoomWithDefaults(
                                          roomDisplayName
                                        )
                                      }
                                      className="btn btn-secondary mb-4"
                                    >
                                      📋 Load Default Fixtures for{" "}
                                      {roomDisplayName}
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {calculationFields.map((field) => (
                                      <div
                                        key={`${roomDisplayName}-${field.name}`}
                                        className="border rounded p-3 bg-gray-50"
                                      >
                                        {renderField(
                                          field,
                                          waterSupplyData[roomDisplayName]?.[
                                            field.name
                                          ] || 0,
                                          (fieldName, value) =>
                                            handleWaterSupplyFieldChange(
                                              roomDisplayName,
                                              fieldName,
                                              value
                                            )
                                        )}

                                        {field.description && (
                                          <p className="text-xs text-gray-500 mt-1">
                                            {field.description}
                                          </p>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Summary Section */}
                        <div className="border rounded-lg overflow-hidden">
                          <div className="bg-green-50 px-4 py-3 border-b">
                            <h4 className="text-lg font-medium text-gray-900">
                              Plumbing Fixtures Summary
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              Total fixtures across all rooms
                            </p>
                          </div>

                          <div className="p-4 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                              <div className="text-center p-3 bg-blue-50 rounded">
                                <div className="text-2xl font-bold text-blue-600">
                                  {waterSupplyData ? Object.keys(waterSupplyData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (waterSupplyData[roomName]?.wc || 0),
                                    0
                                  ) : 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total WC
                                </div>
                              </div>

                              <div className="text-center p-3 bg-green-50 rounded">
                                <div className="text-2xl font-bold text-green-600">
                                  {waterSupplyData ? Object.keys(waterSupplyData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (waterSupplyData[roomName]?.wb || 0),
                                    0
                                  ) : 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Wash Basins
                                </div>
                              </div>

                              <div className="text-center p-3 bg-purple-50 rounded">
                                <div className="text-2xl font-bold text-purple-600">
                                  {waterSupplyData ? Object.keys(waterSupplyData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (waterSupplyData[roomName]?.urinal || 0),
                                    0
                                  ) : 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Urinals
                                </div>
                              </div>

                              <div className="text-center p-3 bg-orange-50 rounded">
                                <div className="text-2xl font-bold text-orange-600">
                                  {waterSupplyData ? Object.keys(waterSupplyData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (waterSupplyData[roomName]?.shower || 0),
                                    0
                                  ) : 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Showers
                                </div>
                              </div>

                              <div className="text-center p-3 bg-red-50 rounded">
                                <div className="text-2xl font-bold text-red-600">
                                  {waterSupplyData ? Object.keys(waterSupplyData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (waterSupplyData[roomName]?.tap || 0),
                                    0
                                  ) : 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Taps
                                </div>
                              </div>

                              <div className="text-center p-3 bg-indigo-50 rounded">
                                <div className="text-2xl font-bold text-indigo-600">
                                  {waterSupplyData ? Object.keys(waterSupplyData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (waterSupplyData[roomName]
                                        ?.kitchen_sink || 0),
                                    0
                                  ) : 0}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Kitchen Sinks
                                </div>
                              </div>
                            </div>

                            <div className="text-center p-4 bg-gradient-to-r from-blue-500 to-green-600 rounded-lg text-white">
                              <div className="text-2xl font-bold mb-2">
                                🔹 Total Plumbing Fixtures:{" "}
                                {calculateTotalFixtures()}
                              </div>
                              <div className="text-lg opacity-90">
                                Across {waterSupplyData ? Object.keys(waterSupplyData).length : 0}{" "}
                                rooms
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isDrainageBased ? (
                  // Drainage Pipe Sizing structure - Each room as a Factor
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-4 mb-6">
                      <h3 className="text-lg font-medium text-gray-900">
                        Factors
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Drainage pipe sizing calculation based on drainage
                        fixtures in each room
                      </p>
                    </div>

                    {availableRooms.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                          <div className="text-yellow-800">
                            <h4 className="text-lg font-medium mb-2">
                              No Rooms Found
                            </h4>
                            <p className="text-sm mb-4">
                              No rooms are available for the selected building
                              type:{" "}
                              <strong>
                                {buildingTypes.find(
                                  (b) => b._id === selections.buildingType
                                )?.name || "Unknown"}
                              </strong>
                            </p>
                            <div className="text-xs text-yellow-700">
                              <p>Possible solutions:</p>
                              <ul className="list-disc list-inside mt-2 space-y-1">
                                <li>
                                  Select a different building type that has
                                  rooms
                                </li>
                                <li>
                                  Add rooms to this building type in the admin
                                  panel
                                </li>
                                <li>
                                  Check if the building type is properly
                                  configured
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {availableRooms
                          .filter(room => room && room.name && typeof room.name === 'string' && room.name.trim() !== '') // Enhanced filtering
                          .map((room, index) => {
                            const roomDisplayName = room.name || `Room ${index + 1}`;
                            return (
                              <div
                                key={room._id || roomDisplayName || `room-${index}`}
                                className="border rounded-lg overflow-hidden"
                              >
                                {/* Factor Header - Room Name */}
                                <div
                                  className="bg-purple-50 px-4 py-3 cursor-pointer hover:bg-purple-100 transition-colors"
                                  onClick={() => {
                                    if (roomDisplayName && typeof roomDisplayName === 'string') {
                                      toggleDrainageRoomExpansion(roomDisplayName);
                                    }
                                  }}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                      {roomDisplayName && expandedDrainageRooms.has(roomDisplayName) ? (
                                        <ChevronUp
                                          size={20}
                                          className="text-gray-600"
                                        />
                                      ) : (
                                        <ChevronDown
                                          size={20}
                                          className="text-gray-600"
                                        />
                                      )}
                                      <div>
                                        <h4 className="text-lg font-medium text-gray-900">
                                          {roomDisplayName}
                                        </h4>
                                        <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                          <span>Drainage Fixtures</span>
                                          <span>
                                            {calculateRoomTotalDrainageFixtures(
                                              roomDisplayName
                                            )}{" "}
                                            total fixtures
                                          </span>
                                          {room.typical_area_sqm && (
                                            <span>
                                              Area: {room.typical_area_sqm} m²
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      {roomDisplayName && expandedDrainageRooms.has(roomDisplayName)
                                        ? "Collapse"
                                        : "Expand"}
                                    </div>
                                  </div>
                                </div>

                                {/* Factor Content - Drainage Fixture Fields */}
                                {roomDisplayName && expandedDrainageRooms.has(roomDisplayName) && (
                                  <div className="p-4 bg-white">
                                    <div className="mb-4">
                                      <button
                                        onClick={() => {
                                          if (roomDisplayName && typeof roomDisplayName === 'string') {
                                            initializeDrainageRoomWithDefaults(roomDisplayName);
                                          }
                                        }}
                                        className="btn btn-secondary mb-4"
                                      >
                                        📋 Load Default Fixtures for {roomDisplayName}
                                      </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                      {calculationFields.map((field) => (
                                        <div
                                          key={`${roomDisplayName}-${field.name}`}
                                          className="border rounded p-3 bg-gray-50"
                                        >
                                          {renderField(
                                            field,
                                            drainageData[roomDisplayName]?.[field.name] ||
                                              0,
                                            (fieldName, value) =>
                                              handleDrainageFieldChange(
                                                roomDisplayName,
                                                fieldName,
                                                value
                                              )
                                          )}

                                          {field.description && (
                                            <p className="text-xs text-gray-500 mt-1">
                                              {field.description}
                                            </p>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}

                        {/* Summary Section */}
                        <div className="border rounded-lg overflow-hidden">
                          <div className="bg-purple-50 px-4 py-3 border-b">
                            <h4 className="text-lg font-medium text-gray-900">
                              Drainage Fixtures Summary
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              Total drainage fixtures across all rooms
                            </p>
                          </div>

                          <div className="p-4 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                              <div className="text-center p-3 bg-blue-50 rounded">
                                <div className="text-2xl font-bold text-blue-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum + (drainageData[roomName]?.wc || 0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total WC
                                </div>
                              </div>

                              <div className="text-center p-3 bg-green-50 rounded">
                                <div className="text-2xl font-bold text-green-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum + (drainageData[roomName]?.wb || 0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Wash Basins
                                </div>
                              </div>

                              <div className="text-center p-3 bg-purple-50 rounded">
                                <div className="text-2xl font-bold text-purple-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (drainageData[roomName]?.urinal || 0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Urinals
                                </div>
                              </div>

                              <div className="text-center p-3 bg-orange-50 rounded">
                                <div className="text-2xl font-bold text-orange-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (drainageData[roomName]?.shower || 0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Showers
                                </div>
                              </div>

                              <div className="text-center p-3 bg-red-50 rounded">
                                <div className="text-2xl font-bold text-red-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (drainageData[roomName]?.kitchen_sink ||
                                        0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Kitchen Sinks
                                </div>
                              </div>

                              <div className="text-center p-3 bg-indigo-50 rounded">
                                <div className="text-2xl font-bold text-indigo-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (drainageData[roomName]?.floor_trap || 0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Floor Traps
                                </div>
                              </div>

                              <div className="text-center p-3 bg-teal-50 rounded">
                                <div className="text-2xl font-bold text-teal-600">
                                  {Object.keys(drainageData).reduce(
                                    (sum, roomName) =>
                                      sum +
                                      (drainageData[roomName]?.gully_trap || 0),
                                    0
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  Total Gully Traps
                                </div>
                              </div>
                            </div>

                            <div className="text-center p-4 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg text-white">
                              <div className="text-2xl font-bold mb-2">
                                🔹 Total Drainage Fixtures:{" "}
                                {calculateTotalDrainageFixtures()}
                              </div>
                              <div className="text-lg opacity-90">
                                Across {Object.keys(drainageData).length} rooms
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : calculationFields.length > 0 &&
                  currentCalculationConfig?.isHeadLossBased ? (
                  // Head Loss Calculation structure - Each pipe diameter as a Factor
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-4 mb-6">
                      <h3 className="text-lg font-medium text-gray-900">
                        Factors
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Head loss calculation for plumbing water supply systems
                        based on pipe diameters and fittings
                      </p>
                    </div>

                    <div className="space-y-4">
                      {currentCalculationConfig?.pipeDiameters?.map(
                        (pipeDiameter) => (
                          <div
                            key={pipeDiameter}
                            className="border rounded-lg overflow-hidden"
                          >
                            {/* Factor Header - Pipe Diameter */}
                            <div
                              className="bg-blue-50 px-4 py-3 cursor-pointer hover:bg-blue-100 transition-colors"
                              onClick={() =>
                                toggleHeadLossPipeExpansion(pipeDiameter)
                              }
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  {expandedHeadLossPipes.has(pipeDiameter) ? (
                                    <ChevronUp
                                      size={20}
                                      className="text-gray-600"
                                    />
                                  ) : (
                                    <ChevronDown
                                      size={20}
                                      className="text-gray-600"
                                    />
                                  )}
                                  <div>
                                    <h4 className="text-lg font-medium text-gray-900">
                                      {pipeDiameter}
                                    </h4>
                                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                      <span>Pipe Diameter</span>
                                      <span>
                                        {calculatePipeTotalFittings(
                                          pipeDiameter
                                        )}{" "}
                                        total fittings
                                      </span>
                                      <span>
                                        Material:{" "}
                                        {headLossData[pipeDiameter]
                                          ?.pipeMaterial || "Not set"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-sm text-gray-500">
                                  {expandedHeadLossPipes.has(pipeDiameter)
                                    ? "Collapse"
                                    : "Expand"}
                                </div>
                              </div>
                            </div>

                            {/* Factor Content - Head Loss Fields */}
                            {expandedHeadLossPipes.has(pipeDiameter) && (
                              <div className="p-4 bg-white">
                                <div className="mb-4">
                                  <button
                                    onClick={() =>
                                      initializeHeadLossPipeWithDefaults(
                                        pipeDiameter
                                      )
                                    }
                                    className="btn btn-secondary mb-4"
                                  >
                                    📋 Load Default Values for {pipeDiameter}
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                  {calculationFields.map((field) => (
                                    <div
                                      key={`${pipeDiameter}-${field.name}`}
                                      className="border rounded p-3 bg-gray-50"
                                    >
                                      {renderField(
                                        field,
                                        headLossData[pipeDiameter]?.[
                                          field.name
                                        ] ||
                                          field.default ||
                                          0,
                                        (fieldName, value) =>
                                          handleHeadLossFieldChange(
                                            pipeDiameter,
                                            fieldName,
                                            value
                                          )
                                      )}

                                      {field.description && (
                                        <p className="text-xs text-gray-500 mt-1">
                                          {field.description}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      )}

                      {/* Summary Section */}
                      <div className="border rounded-lg overflow-hidden">
                        <div className="bg-blue-50 px-4 py-3 border-b">
                          <h4 className="text-lg font-medium text-gray-900">
                            Head Loss Summary
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">
                            Total fittings and pipe lengths across all diameters
                          </p>
                        </div>

                        <div className="p-4 bg-white">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                            <div className="text-center p-3 bg-blue-50 rounded">
                              <div className="text-2xl font-bold text-blue-600">
                                {Object.keys(headLossData).length}
                              </div>
                              <div className="text-sm text-gray-600">
                                Pipe Diameters
                              </div>
                            </div>

                            <div className="text-center p-3 bg-green-50 rounded">
                              <div className="text-2xl font-bold text-green-600">
                                {calculateTotalFittings()}
                              </div>
                              <div className="text-sm text-gray-600">
                                Total Fittings
                              </div>
                            </div>

                            <div className="text-center p-3 bg-purple-50 rounded">
                              <div className="text-2xl font-bold text-purple-600">
                                {Object.keys(headLossData)
                                  .reduce((sum, pipeDiameter) => {
                                    const pipeData =
                                      headLossData[pipeDiameter] || {};
                                    return (
                                      sum +
                                      (pipeData.horizontalLength || 0) +
                                      (pipeData.verticalLength || 0)
                                    );
                                  }, 0)
                                  .toFixed(1)}
                              </div>
                              <div className="text-sm text-gray-600">
                                Total Pipe Length (m)
                              </div>
                            </div>
                          </div>

                          <div className="text-center p-4 bg-gradient-to-r from-blue-500 to-green-600 rounded-lg text-white">
                            <div className="text-2xl font-bold mb-2">
                              🔹 Head Loss Calculation Ready
                            </div>
                            <div className="text-lg opacity-90">
                              {Object.keys(headLossData).length} pipe diameters
                              configured
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : // Room-based structure for other calculations
                availableRooms.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                      <div className="text-yellow-800">
                        <h4 className="text-lg font-medium mb-2">
                          No Rooms Found
                        </h4>
                        <p className="text-sm mb-4">
                          No rooms are available for the selected building type:{" "}
                          <strong>
                            {buildingTypes.find(
                              (b) => b._id === selections.buildingType
                            )?.name || "Unknown"}
                          </strong>
                        </p>
                        <div className="text-xs text-yellow-700">
                          <p>Possible solutions:</p>
                          <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>
                              Select a different building type that has rooms
                            </li>
                            <li>
                              Add rooms to this building type in the admin panel
                            </li>
                            <li>
                              Check if the building type is properly configured
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {calculationFields.map((factor) => (
                      <div
                        key={factor.name}
                        className="border rounded-lg overflow-hidden"
                      >
                        {/* Factor Header */}
                        <div
                          className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 transition-colors"
                          onClick={() => toggleFactorExpansion(factor.name)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              {expandedFactors.has(factor.name) ? (
                                <ChevronUp
                                  size={20}
                                  className="text-gray-600"
                                />
                              ) : (
                                <ChevronDown
                                  size={20}
                                  className="text-gray-600"
                                />
                              )}
                              <div>
                                <h4 className="text-lg font-medium text-gray-900">
                                  {factor.label}
                                </h4>
                                <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                                  {factor.unit && (
                                    <span>Unit: {factor.unit}</span>
                                  )}
                                  {factor.required && (
                                    <span className="text-red-500">
                                      Required
                                    </span>
                                  )}
                                  <span>{availableRooms.length} rooms</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-sm text-gray-500">
                              {expandedFactors.has(factor.name)
                                ? "Collapse"
                                : "Expand"}
                            </div>
                          </div>
                        </div>

                        {/* Factor Content - Room Inputs */}
                        {expandedFactors.has(factor.name) && (
                          <div className="p-4 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {availableRooms
                                .filter(room => room && room.name && typeof room.name === 'string' && room.name.trim() !== '') // Enhanced filtering
                                .map((room, index) => {
                                  const roomDisplayName = room.name || `Room ${index + 1}`;
                                  return (
                                    <div
                                      key={`${factor.name}-${room._id || index}`}
                                      className="border rounded p-3 bg-gray-50"
                                    >
                                      <div className="mb-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                          {roomDisplayName}
                                          {factor.required && (
                                            <span className="text-red-500 ml-1">
                                              *
                                            </span>
                                          )}
                                        </label>
                                        <div className="text-xs text-gray-500 mb-2">
                                          {room.typical_area_sqm && (
                                            <span>
                                              Area: {room.typical_area_sqm} m²
                                            </span>
                                          )}
                                          {room.occupancy_density && (
                                            <span className="ml-2">
                                              Density: {room.occupancy_density}{" "}
                                              persons/m²
                                            </span>
                                          )}
                                          {room.floor_id?.floor_name && (
                                            <span className="ml-2">
                                              Floor: {room.floor_id.floor_name}
                                            </span>
                                          )}
                                        </div>
                                      </div>

                                      {(() => {
                                        // Add null safety checks
                                        if (!factorRoomData || !factor.name || !room._id) {
                                          console.warn(`⚠️ Missing data for field rendering:`, {
                                            factorRoomData: !!factorRoomData,
                                            factorName: factor.name,
                                            roomId: room._id
                                          });
                                          return <div className="text-red-500 text-xs">Error: Missing data</div>;
                                        }
                                        
                                        // Use room name to get the field value
                                        const roomName = room.name || room._id;
                                        const fieldValue = factorRoomData[factor.name]?.[roomName];
                                        console.log(`🔍 Section 2 Data: Rendering field ${factor.name}.${roomName} (ID: ${room._id}) with value:`, fieldValue);
                                        
                                        return renderField(
                                          factor,
                                          fieldValue,
                                          (fieldName, value) =>
                                            handleFactorRoomFieldChange(
                                              factor.name,
                                              room._id,
                                              value
                                            )
                                        );
                                      })()}

                                      {factor.description && (
                                        <p className="text-xs text-gray-500 mt-1">
                                          {factor.description}
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Data Summary */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-lg font-medium text-blue-900 mb-3">
              📊 Data Summary - What Will Be Saved
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="bg-white p-3 rounded border">
                <div className="font-medium text-gray-700 mb-2">Basic Information</div>
                <div className="space-y-1 text-gray-600">
                  <div>Discipline: {selections.discipline ? "✅ Selected" : "❌ Not selected"}</div>
                  <div>SubCategory: {selections.subCategory ? "✅ Selected" : "❌ Not selected"}</div>
                  <div>Calculation: {selections.calculation ? "✅ Selected" : "❌ Not selected"}</div>
                  <div>Location: {selections.location ? "✅ Selected" : "❌ Not selected"}</div>
                  <div>Building Category: {selections.buildingCategory ? "✅ Selected" : "❌ Not selected"}</div>
                  <div>Building Type: {selections.buildingType ? "✅ Selected" : "❌ Not selected"}</div>
                </div>
              </div>
              
              <div className="bg-white p-3 rounded border">
                <div className="font-medium text-gray-700 mb-2">Section 1: Global Parameters</div>
                <div className="space-y-1 text-gray-600">
                  <div>Calculation Data: {calculationData && Object.keys(calculationData).length > 0 ? `✅ ${Object.keys(calculationData).length} fields` : "❌ No data"}</div>
                </div>
              </div>
              
              <div className="bg-white p-3 rounded border">
                <div className="font-medium text-gray-700 mb-2">Section 2: Calculation Factors</div>
                <div className="space-y-1 text-gray-600">
                  <div>Room Factors: {factorRoomData && Object.keys(factorRoomData).length > 0 ? `✅ ${Object.keys(factorRoomData).length} factors` : "❌ No data"}</div>
                  {factorRoomData && Object.keys(factorRoomData).length > 0 && (
                    <div className="text-xs text-gray-500 ml-4">
                      {Object.entries(factorRoomData).map(([factorName, rooms]) => (
                        <div key={factorName}>
                          {factorName}: {Object.keys(rooms || {}).length} rooms
                          {Object.keys(rooms || {}).length > 0 && (
                            <div className="text-xs text-gray-400 ml-2">
                              Rooms: {Object.keys(rooms || {}).join(', ')}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <div>Panel Data: {panelData && Object.keys(panelData).length > 0 ? `✅ ${Object.keys(panelData).length} panels` : "❌ No data"}</div>
                  <div>Pipe Data: {pipeData && Object.keys(pipeData).length > 0 ? `✅ ${Object.keys(pipeData).length} pipes` : "❌ No data"}</div>
                  <div>Product Data: {productData && Object.keys(productData).length > 0 ? `✅ ${Object.keys(productData).length} rooms` : "❌ No data"}</div>
                  <div>Condenser Data: {condenserData && Object.keys(condenserData).length > 0 ? `✅ ${Object.keys(condenserData).length} segments` : "❌ No data"}</div>
                  <div>Chiller Data: {chillerData && Object.keys(chillerData).length > 0 ? `✅ ${Object.keys(chillerData).length} segments` : "❌ No data"}</div>
                  <div>Water Demand: {waterDemandData && waterDemandData.occupancy?.length > 0 ? `✅ ${waterDemandData.occupancy.length} types` : "❌ No data"}</div>
                  <div>Water Supply: {waterSupplyData && Object.keys(waterSupplyData).length > 0 ? `✅ ${Object.keys(waterSupplyData).length} rooms` : "❌ No data"}</div>
                  <div>Drainage: {drainageData && Object.keys(drainageData).length > 0 ? `✅ ${Object.keys(drainageData).length} rooms` : "❌ No data"}</div>
                  <div>Head Loss: {headLossData && Object.keys(headLossData).length > 0 ? `✅ ${Object.keys(headLossData).length} pipes` : "❌ No data"}</div>
                  <div>System Type: {systemType ? `✅ ${systemType}` : "❌ Not set"}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Debug Section */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="text-sm font-medium text-yellow-900 mb-2">🐛 Debug Tools</h4>
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  console.log("🔍 Section 2 Data: Current factorRoomData:", factorRoomData);
                  console.log("🔍 Section 2 Data: Available rooms:", availableRooms.length);
                  console.log("🔍 Section 2 Data: Calculation fields:", calculationFields.length);
                }}
                className="px-3 py-1 bg-yellow-200 text-yellow-800 text-xs rounded hover:bg-yellow-300"
              >
                Log State
              </button>
              <button
                onClick={() => {
                  if (availableRooms.length > 0 && calculationFields.length > 0) {
                    const testData = {};
                    
                    // Get the current calculation configuration to filter out removed factors
                    const currentConfig = currentCalculation ? getCalculationConfig(currentCalculation.name) : null;
                    const validFactorNames = currentConfig?.sections?.map(section => section.name) || [];
                    
                    calculationFields.forEach(factor => {
                      // Only include factors that are still defined in the current configuration
                      if (validFactorNames.includes(factor.name)) {
                        testData[factor.name] = {};
                        availableRooms.forEach(room => {
                          testData[factor.name][room.name] = Math.floor(Math.random() * 100) + 1; // Use room name instead of ID
                        });
                      }
                    });
                    
                    console.log("🧪 Section 2 Data: Setting test data for", Object.keys(testData).length, "factors");
                    console.log("🧪 Section 2 Data: Test data structure:", testData);
                    setFactorRoomData(testData);
                  }
                }}
                className="px-3 py-1 bg-green-200 text-green-800 text-xs rounded hover:bg-green-300"
              >
                Set Test Data
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handleBack}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <ChevronLeft size={16} />
              <span>Back</span>
            </button>

            <button
              onClick={handleSubmit}
              disabled={
                currentCalculationConfig?.isPanelBased
                  ? !panelData || (panelData && Object.keys(panelData).length === 0)
                  : currentCalculationConfig?.isPipeBased
                  ? !systemType || !pipeData || (pipeData && Object.keys(pipeData).length === 0)
                  : currentCalculationConfig?.isProductBased
                  ? availableRooms.length === 0 ||
                    !productData || (productData && Object.keys(productData).length === 0)
                  : currentCalculationConfig?.isCondenserBased
                  ? !condenserData || (condenserData && Object.keys(condenserData).length === 0)
                  : currentCalculationConfig?.isChillerBased
                  ? !chillerData || (chillerData && Object.keys(chillerData).length === 0)
                  : currentCalculationConfig?.isWaterDemandBased
                  ? !waterDemandData || (waterDemandData && waterDemandData.occupancy?.length === 0) ||
                    (waterDemandData && waterDemandData.carpetArea === 0)
                  : currentCalculationConfig?.isWaterSupplyBased
                  ? availableRooms.length === 0 ||
                    !waterSupplyData || (waterSupplyData && Object.keys(waterSupplyData).length === 0)
                  : currentCalculationConfig?.isDrainageBased
                  ? availableRooms.length === 0 ||
                    !drainageData || (drainageData && Object.keys(drainageData).length === 0)
                  : currentCalculationConfig?.isHeadLossBased
                  ? !headLossData || (headLossData && Object.keys(headLossData).length === 0)
                  : availableRooms.length === 0
              }
              className="btn btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Calculator size={20} />
              <span>Submit Design</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
  } catch (error) {
    console.error("Error rendering RefactoredEngineeringDesignForm:", error);
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center p-8 bg-red-50 border border-red-200 rounded-lg max-w-md">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-red-800 mb-2">
            Component Error
          </h2>
          <p className="text-red-600 mb-4">
            There was an error rendering the form. Please refresh the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }
};

export default RefactoredEngineeringDesignForm;