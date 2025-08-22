import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  Settings,
  MapPin,
  Zap,
  Building,
  Database,
  Info,
  Copy,
  Save,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Search,
  Globe,
  Factory,
  Cpu,
  Droplets,
  Flame,
  Wrench,
  Check,
  X,
  Calculator,
  Home,
  Image,
  Upload,
} from "lucide-react";

import {
  useGetDisciplinesQuery,
  useGetSubcategoriesByDisciplineQuery,
  useGetProductsBySubcategoryQuery,
  useGetCapacitiesByProductQuery,
  useGetManufacturersQuery,
  useGetManufacturersByDisciplineAndSubcategoryQuery,
  useGetLocationsQuery,
  useCreateProductMutation,
} from "../redux/api/apiSlice";
import { productSpecsAPI } from "../services/api";
import toast from "react-hot-toast";

// Field grouping configuration
const FIELD_GROUPS = {
  general_info: {
    icon: "🔹",
    title: "General Info",
    fields: ["model_number", "size", "type", "material"],
  },
  performance: {
    icon: "⚙️",
    title: "Performance Parameters",
    fields: [
      "voltage",
      "current",
      "capacity",
      "efficiency",
      "airflow",
      "pressure",
      "power",
      "flow_rate",
      "cooling_heating_capacity",
      "energy_efficiency",
      "noise_levels",
    ],
  },
  control: {
    icon: "🎛️",
    title: "Control Features",
    fields: [
      "speed_control",
      "control_systems",
      "transfer_time",
      "temperature_humidity_control",
    ],
  },
  compliance: {
    icon: "🛡️",
    title: "Compliance & Protection",
    fields: [
      "ip_rating",
      "ik_rating",
      "grounding",
      "compliance_with_standards",
      "air_filtration_efficiency",
      "anti_corrosion_protection",
      "fire_test",
      "water_swell_test",
    ],
  },
  commercial: {
    icon: "💰",
    title: "Commercial",
    fields: ["price", "warranty", "manufacturer"],
  },
};

// Tooltip content for technical terms
const TOOLTIPS = {
  model_number:
    "Unique identifier for the product model (e.g., LED-18W-PANEL-001)",
  voltage: "Operating voltage of the equipment (e.g., 220V, 415V)",
  current: "Current rating in amperes (e.g., 10A, 32A)",
  capacity: "Power or capacity rating (e.g., 18W, 2.0 TR)",
  efficiency: "Energy efficiency rating (e.g., 85%, 5.4 COP)",
  airflow: "Air flow rate (e.g., 600 CFM, 1000 CMH)",
  pressure: "Pressure rating (e.g., 50 Pa, 100 mmWC)",
  noise_levels: "Sound level in decibels (e.g., 45 dB)",
  ip_rating: "Ingress Protection rating (e.g., IP65, IP54)",
  ik_rating: "Impact Protection rating (e.g., IK10)",
  price: "Product price in Indian Rupees (₹)",
};

// Step configuration for Page 1
const FORM_STEPS = [
  {
    id: "discipline",
    title: "Engineering Discipline",
    description: "Select the main engineering discipline",
    icon: Zap,
    required: true,
    tooltip:
      "Choose the primary engineering discipline for your product (Electrical, HVAC, Fire Fighting, Plumbing)",
  },
  {
    id: "subcategory",
    title: "Engineering SubCategory",
    description: "Select the specific subcategory",
    icon: Settings,
    required: true,
    tooltip: "Select the specific subcategory within the chosen discipline",
  },
  {
    id: "product",
    title: "Product",
    description: "Select the specific product",
    icon: Package,
    required: true,
    tooltip: "Select the specific product from the available options",
  },
  {
    id: "manufacturer",
    title: "Manufacturer",
    description: "Select the manufacturer",
    icon: Factory,
    required: true,
    tooltip: "Choose the manufacturer of the product",
  },
  {
    id: "location",
    title: "Location",
    description: "Select country, state, and city",
    icon: Globe,
    required: true,
    tooltip: "Specify the location where this product will be used",
  },
  {
    id: "capacity",
    title: "Capacity",
    description: "Select the product capacity",
    icon: Cpu,
    required: false,
    tooltip: "Choose the capacity or rating of the product",
  },
];

// Discipline icons mapping
const DISCIPLINE_ICONS = {
  Electrical: Zap,
  HVAC: Droplets,
  "Fire Fighting": Flame,
  Plumbing: Wrench,
};

// Modular Components
const DisciplineSelector = ({
  value,
  onChange,
  options,
  loading,
  disabled,
}) => (
  <div className="flex flex-col">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Engineering Discipline *
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
      disabled={disabled || loading}
      required
    >
      <option value="">Select Discipline</option>
      {options.map((discipline) => (
        <option key={discipline._id} value={discipline._id}>
          {discipline.name}
        </option>
      ))}
    </select>
  </div>
);

const SubCategorySelector = ({
  value,
  onChange,
  options,
  loading,
  disabled,
}) => (
  <div className="flex flex-col">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Engineering SubCategory *
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
      disabled={disabled || loading}
      required
    >
      <option value="">Select SubCategory</option>
      {options.map((subcategory) => (
        <option key={subcategory._id} value={subcategory._id}>
          {subcategory.name}
        </option>
      ))}
    </select>
  </div>
);

const ProductSelector = ({ value, onChange, options, loading, disabled }) => (
  <div className="flex flex-col">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Product *
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
      disabled={disabled || loading}
      required
    >
      <option value="">Select Product</option>
      {options.map((product) => (
        <option key={product._id} value={product._id}>
          {product.name}
        </option>
      ))}
    </select>
  </div>
);

const ManufacturerSelector = ({
  value,
  onChange,
  options,
  loading,
  disabled,
}) => (
  <div className="flex flex-col">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Manufacturer *
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
      disabled={disabled || loading}
      required
    >
      <option value="">Select Manufacturer</option>
      {options.map((manufacturer) => (
        <option key={manufacturer._id} value={manufacturer._id}>
          {manufacturer.name}
        </option>
      ))}
    </select>
  </div>
);

const CapacitySelector = ({ value, onChange, options, loading, disabled }) => (
  <div className="flex flex-col">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Capacity
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
      disabled={disabled || loading}
    >
      <option value="">Select Capacity</option>
      {options.map((capacity) => (
        <option key={capacity._id} value={capacity._id}>
          {capacity.capacity_value || capacity.rating}
        </option>
      ))}
    </select>
  </div>
);

const ProductDataForm = () => {
  // Step management
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Step 1: Product Selection State
  const [selections, setSelections] = useState({
    discipline: "",
    subcategory: "",
    product: "",
    manufacturer: "",
    location: "",
    capacity: "",
  });

  // Step 2: Technical Specifications State
  const [specificationFields, setSpecificationFields] = useState([]);
  const [specificationData, setSpecificationData] = useState({});
  const [expandedGroups, setExpandedGroups] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [isDraft, setIsDraft] = useState(false);

  // Loading states
  const [loadingSpecTemplate, setLoadingSpecTemplate] = useState(false);

  // Auto-fill functionality state
  const [loadingSavedSpecs, setLoadingSavedSpecs] = useState(false);
  const [savedSpecsData, setSavedSpecsData] = useState(null);
  const [lastModifiedInfo, setLastModifiedInfo] = useState(null);
  const [showChangeHistory, setShowChangeHistory] = useState(false);
  const [changeHistory, setChangeHistory] = useState([]);

  // Image upload state
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // RTK Query hooks
  const { data: disciplines = [], isLoading: loadingDisciplines } =
    useGetDisciplinesQuery();

  // Get subcategories by discipline
  const {
    data: subcategories = [],
    isLoading: loadingSubcategories,
    error: subcategoriesError,
  } = useGetSubcategoriesByDisciplineQuery(selections.discipline, {
    skip: !selections.discipline,
  });

  // Get products by subcategory
  const {
    data: products = [],
    isLoading: loadingProducts,
    error: productsError,
  } = useGetProductsBySubcategoryQuery(selections.subcategory, {
    skip: !selections.subcategory,
  });

  // Debug logging for products (only when there's an actual error)
  if (productsError) {
    console.log("Products Query Error:", productsError);
  }

  const {
    data: capacities = [],
    isLoading: loadingCapacities,
    error: capacitiesError,
  } = useGetCapacitiesByProductQuery(selections.product, {
    skip: !selections.product,
  });

  const { data: manufacturers = [], isLoading: loadingManufacturers } =
    useGetManufacturersQuery();
  // Get discipline and subcategory names for manufacturer query
  const disciplinesArray = Array.isArray(disciplines)
    ? disciplines
    : disciplines?.data || [];
  const subcategoriesArray = Array.isArray(subcategories)
    ? subcategories
    : subcategories?.data || [];

  const selectedDiscipline = disciplinesArray.find(
    (d) => d._id === selections.discipline
  );
  const selectedSubcategory = subcategoriesArray.find(
    (s) => s._id === selections.subcategory
  );

  // Get manufacturers by discipline and subcategory
  const {
    data: manufacturersByDisciplineAndSubcategory = [],
    isLoading: loadingManufacturersByDisciplineAndSubcategory,
  } = useGetManufacturersByDisciplineAndSubcategoryQuery(
    {
      discipline: selectedDiscipline?.name || "",
      subcategory: selectedSubcategory?.name || "",
    },
    { skip: !selectedDiscipline?.name || !selectedSubcategory?.name }
  );

  // Debug logging
  console.log("Manufacturer Debug:", {
    discipline: selectedDiscipline?.name,
    subcategory: selectedSubcategory?.name,
    skip: !selectedDiscipline?.name || !selectedSubcategory?.name,
    filteredManufacturers: manufacturersByDisciplineAndSubcategory,
    allManufacturers: manufacturers,
    loadingFiltered: loadingManufacturersByDisciplineAndSubcategory,
    loadingAll: loadingManufacturers,
    // Check if query should be made
    shouldQuery: selectedDiscipline?.name && selectedSubcategory?.name,
    // Check if we have results
    hasFilteredResults:
      Array.isArray(manufacturersByDisciplineAndSubcategory) &&
      manufacturersByDisciplineAndSubcategory.length > 0,
  });

  const { data: locations = [], isLoading: loadingLocations } =
    useGetLocationsQuery();
  const [createProduct, { isLoading: creatingProduct }] =
    useCreateProductMutation();

  // Auto-fill functionality: Fetch saved specifications when all selections are complete
  useEffect(() => {
    const fetchSavedSpecifications = async () => {
      const {
        discipline,
        subcategory,
        product,
        manufacturer,
        location,
        capacity,
      } = selections;

      // Only proceed if all selections are complete and not empty strings
      const allSelectionsComplete =
        discipline &&
        subcategory &&
        product &&
        manufacturer &&
        location &&
        capacity &&
        discipline !== "" &&
        subcategory !== "" &&
        product !== "" &&
        manufacturer !== "" &&
        location !== "" &&
        capacity !== "";

      if (allSelectionsComplete) {
        setLoadingSavedSpecs(true);
        try {
          const response = await productSpecsAPI.getByCombination(
            discipline,
            subcategory,
            product,
            manufacturer,
            location,
            capacity
          );

          if (response && response.success && response.data) {
            const specs = response.data;
            setSavedSpecsData(specs);
            setLastModifiedInfo({
              lastModifiedBy: specs.lastModifiedBy || "System",
              lastModifiedAt: new Date(specs.updatedAt).toLocaleString(),
              createdAt: new Date(specs.createdAt).toLocaleString(),
              createdBy: specs.createdBy || "System",
            });

            // Auto-fill the specification fields with saved data
            if (specs.technicalSpecs) {
              // technicalSpecs is already a regular object, use it directly
              setSpecificationData(specs.technicalSpecs);
            }

            // Set image preview if image exists
            if (specs.imageUrl) {
              setImagePreview(`http://localhost:3001/${specs.imageUrl}`);
            }

            toast.success("Previous specifications loaded successfully!");
          } else if (
            response &&
            response.success === false &&
            response.message &&
            response.message.includes("No specifications found")
          ) {
            // No saved data found, clear any previous data
            setSavedSpecsData(null);
            setLastModifiedInfo(null);
            setSpecificationData({});
            // Don't show error toast for this case - this is expected behavior
          } else {
            // Handle other error cases
            console.warn("Unexpected response format:", response);
            setSavedSpecsData(null);
            setLastModifiedInfo(null);
            setSpecificationData({});
          }
        } catch (error) {
          // This should rarely happen now since we return 200 for "not found"
          console.error("Error fetching saved specifications:", error);
          toast.error("Error loading saved specifications");
        } finally {
          setLoadingSavedSpecs(false);
        }
      }
    };

    fetchSavedSpecifications();
  }, [selections]);

  // API Functions
  const loadSpecificationTemplate = async (productId) => {
    setLoadingSpecTemplate(true);
    try {
      console.log("Loading specification template for product ID:", productId);

      // First, get the product details to get the product name
      const productResponse = await fetch(
        `http://localhost:3001/api/products/${productId}`
      );
      if (!productResponse.ok) {
        throw new Error(
          `Failed to fetch product details: ${productResponse.status}`
        );
      }

      const productData = await productResponse.json();
      const productName = productData.data?.name;

      if (!productName) {
        throw new Error("Product name not found");
      }

      console.log("Product name for specification template:", productName);

      const response = await fetch(
        `http://localhost:3001/api/product-specifications?productType=${encodeURIComponent(
          productName
        )}`
      );
      console.log("Specification template response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("Specification template data:", data);

        if (data.success && data.data) {
          setSpecificationFields(data.data.fields || []);
          // Initialize expanded groups
          const groups = {};
          Object.keys(FIELD_GROUPS).forEach((groupKey) => {
            groups[groupKey] = true; // Start with all groups expanded
          });
          setExpandedGroups(groups);
          console.log(
            "Specification fields set:",
            data.data.fields?.length || 0,
            "fields"
          );
          toast.success(`Loaded specification template for ${productName}`);
        } else {
          console.log("No specific template found, using default fields");
          toast.success(
            `No specific template found for ${productName}, using default fields`
          );
          // Use default fields instead of throwing error
          const defaultFields = getDefaultSpecificationFields(productId);
          setSpecificationFields(defaultFields);
          // Initialize expanded groups
          const groups = {};
          Object.keys(FIELD_GROUPS).forEach((groupKey) => {
            groups[groupKey] = true;
          });
          setExpandedGroups(groups);
        }
      } else if (response.status === 404) {
        // Handle 404 gracefully - use default fields
        console.log(
          `No specification template found for ${productName} (404), using default fields`
        );
        toast.success(
          `No specific template found for ${productName}, using default fields`
        );
        const defaultFields = getDefaultSpecificationFields(productId);
        setSpecificationFields(defaultFields);
        // Initialize expanded groups
        const groups = {};
        Object.keys(FIELD_GROUPS).forEach((groupKey) => {
          groups[groupKey] = true;
        });
        setExpandedGroups(groups);
      } else {
        throw new Error(
          `Failed to load specification template: ${response.status} ${response.statusText}`
        );
      }
    } catch (error) {
      console.error("Error loading specification template:", error);
      toast.error(`Error loading specification template: ${error.message}`);
      // Fallback to default fields
      const defaultFields = getDefaultSpecificationFields(productId);
      setSpecificationFields(defaultFields);
      console.log("Using default fields:", defaultFields);

      // Initialize expanded groups for default fields
      const groups = {};
      Object.keys(FIELD_GROUPS).forEach((groupKey) => {
        groups[groupKey] = true;
      });
      setExpandedGroups(groups);
    } finally {
      setLoadingSpecTemplate(false);
    }
  };

  const getDefaultSpecificationFields = (productId) => {
    // Fallback fields if no template is found
    return [
      {
        name: "model_number",
        label: "Model Number",
        type: "text",
        required: true,
      },
      {
        name: "voltage",
        label: "Voltage",
        type: "text",
        unit: "V",
        required: true,
      },
      {
        name: "wattage",
        label: "Wattage",
        type: "number",
        unit: "W",
        required: true,
      },
      {
        name: "lamp_type",
        label: "Lamp Type",
        type: "select",
        required: true,
        options: ["LED", "CFL", "Halogen", "Fluorescent"],
      },
      {
        name: "ip_rating",
        label: "IP Rating",
        type: "select",
        required: true,
        options: ["IP20", "IP44", "IP65", "IP67", "IP68"],
      },
      {
        name: "cri",
        label: "Color Rendering Index (CRI)",
        type: "number",
        unit: "Ra",
        required: true,
      },
      {
        name: "lumens_per_watt",
        label: "Lumens per Watt",
        type: "number",
        unit: "lm/W",
        required: true,
      },
      {
        name: "lamp_lifetime",
        label: "Lamp Lifetime (Hours)",
        type: "number",
        unit: "hrs",
        required: true,
      },
      {
        name: "price",
        label: "Price",
        type: "number",
        unit: "₹",
        required: true,
      },
      {
        name: "additional_specifications",
        label: "Additional Specifications",
        type: "textarea",
        required: false,
      },
    ];
  };

  // Event Handlers
  const handleSelectionChange = (field, value) => {
    setSelections((prev) => {
      const newSelections = { ...prev, [field]: value };

      // Clear dependent fields when parent fields change
      if (field === "discipline") {
        newSelections.subcategory = "";
        newSelections.product = "";
        newSelections.manufacturer = "";
        newSelections.capacity = "";
      } else if (field === "subcategory") {
        newSelections.product = "";
        newSelections.manufacturer = "";
        newSelections.capacity = "";
      } else if (field === "product") {
        newSelections.manufacturer = "";
        newSelections.capacity = "";
      }

      return newSelections;
    });
  };

  const handleSpecificationChange = (fieldName, value) => {
    setSpecificationData((prev) => ({ ...prev, [fieldName]: value }));
    // Clear validation error for this field
    if (validationErrors[fieldName]) {
      setValidationErrors((prev) => ({ ...prev, [fieldName]: null }));
    }
  };

  const handleNext = async () => {
    // Validate required fields for step 1
    if (
      !selections.discipline ||
      !selections.subcategory ||
      !selections.product ||
      !selections.manufacturer ||
      !selections.location ||
      !selections.capacity
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Load specification template based on product
    await loadSpecificationTemplate(selections.product);
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleSubmit = async () => {
    // Validate required fields
    const {
      discipline,
      subcategory,
      product,
      manufacturer,
      location,
      capacity,
    } = selections;

    if (
      !discipline ||
      !subcategory ||
      !product ||
      !manufacturer ||
      !location ||
      !capacity
    ) {
      toast.error(
        "Please complete all selections (Discipline, SubCategory, Product, Manufacturer, Location, Capacity)"
      );
      return;
    }

    // Validate specification fields
    const errors = {};
    specificationFields.forEach((field) => {
      if (field.required && !specificationData[field.name]) {
        errors[field.name] = `${field.label} is required`;
      }
    });

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setIsLoading(true);

      // First: Save technical specifications
      const payload = {
        disciplineId: discipline,
        subCategoryId: subcategory,
        productId: product,
        manufacturerId: manufacturer,
        locationId: location,
        capacityId: capacity,
        technicalSpecs: specificationData,
      };

      const response = await productSpecsAPI.update(payload);

      if (response.success) {
        toast.success(
          savedSpecsData
            ? "Specifications updated successfully!"
            : "Specifications saved successfully!"
        );

        setSavedSpecsData(response.data);
        setLastModifiedInfo({
          lastModifiedBy: response.data.lastModifiedBy || "System",
          lastModifiedAt: new Date(response.data.updatedAt).toLocaleString(),
          createdAt: new Date(response.data.createdAt).toLocaleString(),
          createdBy: response.data.createdBy || "System",
        });

        // Upload image (if selected)
        if (selectedImage) {
          const formData = new FormData();
          formData.append("image", selectedImage);
          formData.append("disciplineId", discipline);
          formData.append("subCategoryId", subcategory);
          formData.append("productId", product);
          formData.append("manufacturerId", manufacturer);
          formData.append("locationId", location);
          formData.append("capacityId", capacity);

          const imageUploadResponse = await productSpecsAPI.uploadImage(
            formData
          );

          if (imageUploadResponse.success) {
            toast.success("Image uploaded successfully!");
            setSavedSpecsData(imageUploadResponse.data);
            setImagePreview(null);
            setSelectedImage(null);
          } else {
            toast.error("Failed to upload image");
          }
        }
      } else {
        toast.error("Failed to save specifications");
      }
    } catch (error) {
      console.error("Error in submission:", error);
      let errorMessage =
        error?.response?.data?.error ||
        error.message ||
        "Unknown error occurred";
      toast.error(`Error saving: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveDraft = () => {
    setIsDraft(true);
    handleSubmit();
  };

  const toggleGroup = (groupKey) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const copyFromPrevious = () => {
    // TODO: Implement copy from previous capacity feature
    toast.info("Copy from previous feature coming soon!");
  };

  // Reset form fields
  const handleReset = () => {
    setSpecificationData({});
    setSavedSpecsData(null);
    setLastModifiedInfo(null);
    setChangeHistory([]);
    setShowChangeHistory(false);
    setSelectedImage(null);
    setImagePreview(null);
    toast.success("Form fields cleared!");
  };

  // Image upload handlers
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!validTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPG, JPEG, or PNG)");
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    setSelectedImage(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageUploadSubmit = async () => {
    if (!selectedImage) {
      toast.error("Please select an image to upload");
      return;
    }

    const {
      discipline,
      subcategory,
      product,
      manufacturer,
      location,
      capacity,
    } = selections;

    if (
      !discipline ||
      !subcategory ||
      !product ||
      !manufacturer ||
      !location ||
      !capacity
    ) {
      toast.error("Please complete all selections before uploading image");
      return;
    }

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", selectedImage);
      formData.append("disciplineId", discipline);
      formData.append("subCategoryId", subcategory);
      formData.append("productId", product);
      formData.append("manufacturerId", manufacturer);
      formData.append("locationId", location);
      formData.append("capacityId", capacity);

      const response = await productSpecsAPI.uploadImage(formData);

      if (response.success) {
        toast.success("Image uploaded successfully!");
        // Update the saved data with new image URL
        setSavedSpecsData(response.data);
        setImagePreview(null);
        setSelectedImage(null);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      let errorMessage = "Error uploading image";
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  // Fetch change history
  const fetchChangeHistory = async () => {
    const {
      discipline,
      subcategory,
      product,
      manufacturer,
      location,
      capacity,
    } = selections;

    if (
      !discipline ||
      !subcategory ||
      !product ||
      !manufacturer ||
      !location ||
      !capacity
    ) {
      toast.error("Please complete all selections first");
      return;
    }

    try {
      const response = await productSpecsAPI.getHistory(
        discipline,
        subcategory,
        product,
        manufacturer,
        location,
        capacity
      );

      if (response.data.success && response.data.data) {
        setChangeHistory(response.data.data.changeHistory || []);
        setShowChangeHistory(true);
      }
    } catch (error) {
      console.error("Error fetching change history:", error);
      toast.error("Error loading change history");
    }
  };

  // Helper function to group fields
  const groupFields = (fields) => {
    const grouped = {};

    fields.forEach((field) => {
      let assigned = false;
      for (const [groupKey, groupConfig] of Object.entries(FIELD_GROUPS)) {
        if (
          groupConfig.fields.some((fieldName) => field.name.includes(fieldName))
        ) {
          if (!grouped[groupKey]) grouped[groupKey] = [];
          grouped[groupKey].push(field);
          assigned = true;
          break;
        }
      }
      if (!assigned) {
        if (!grouped["general_info"]) grouped["general_info"] = [];
        grouped["general_info"].push(field);
      }
    });

    return grouped;
  };

  // Enhanced field renderer with inline unit dropdowns
  const renderField = (field, value, onChange) => {
    const { name, label, type, unit, required, options, min, max, step } =
      field;
    const hasError = validationErrors[name];

    return (
      <div key={name} className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
          {label}
          {required && <span className="text-red-500">*</span>}
          {TOOLTIPS[name] && (
            <div className="group relative">
              <Info className="w-4 h-4 text-gray-400 cursor-help" />
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10">
                {TOOLTIPS[name]}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          )}
        </label>

        <div className="flex gap-2">
          {type === "select" ? (
            <select
              value={value || ""}
              onChange={(e) => onChange(name, e.target.value)}
              className={`flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                hasError ? "border-red-500" : ""
              }`}
              required={required}
            >
              <option value="">Select {label.toLowerCase()}...</option>
              {options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : type === "number" ? (
            <>
              <input
                type="number"
                value={value || ""}
                onChange={(e) =>
                  onChange(name, parseFloat(e.target.value) || 0)
                }
                className={`flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  hasError ? "border-red-500" : ""
                }`}
                required={required}
                min={min}
                max={max}
                step={step}
                placeholder={`Enter ${label.toLowerCase()}`}
              />
              {unit && (
                <div className="flex items-center px-3 bg-gray-100 border border-gray-300 rounded-md text-sm text-gray-700 min-w-[80px]">
                  {unit}
                </div>
              )}
            </>
          ) : (
            <input
              type="text"
              value={value || ""}
              onChange={(e) => onChange(name, e.target.value)}
              className={`flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                hasError ? "border-red-500" : ""
              }`}
              required={required}
              placeholder={`Enter ${label.toLowerCase()}`}
            />
          )}
        </div>

        {hasError && (
          <div className="flex items-center gap-1 text-red-500 text-sm">
            <AlertCircle className="w-4 h-4" />
            {hasError}
          </div>
        )}
      </div>
    );
  };

  // Get context information for header
  const getContextInfo = () => {
    // Ensure we have arrays and handle potential nested data structure
    const disciplinesArray = Array.isArray(disciplines)
      ? disciplines
      : disciplines?.data || [];
    const subcategoriesArray = Array.isArray(subcategories)
      ? subcategories
      : subcategories?.data || [];
    const productsArray = Array.isArray(products)
      ? products
      : products?.data || [];
    const capacitiesArray = Array.isArray(capacities)
      ? capacities
      : capacities?.data || [];
    const manufacturersArray = Array.isArray(
      manufacturersByDisciplineAndSubcategory
    )
      ? manufacturersByDisciplineAndSubcategory
      : manufacturersByDisciplineAndSubcategory?.data || [];
    const locationsArray = Array.isArray(locations)
      ? locations
      : locations?.data || [];

    const discipline = disciplinesArray.find(
      (d) => d._id === selections.discipline
    );
    const subcategory = subcategoriesArray.find(
      (s) => s._id === selections.subcategory
    );
    const product = productsArray.find((p) => p._id === selections.product);
    const capacity = capacitiesArray.find((c) => c._id === selections.capacity);
    const manufacturer = manufacturersArray.find(
      (m) => m._id === selections.manufacturer
    );
    const location = locationsArray.find((l) => l._id === selections.location);

    return {
      discipline: discipline?.name,
      subcategory: subcategory?.name,
      product: product?.name,
      manufacturer: manufacturer?.name,
      capacity: capacity?.rating,
      location: location
        ? `${location.city}, ${location.state}, ${location.country}`
        : selections.location,
    };
  };

  if (currentStep === 1) {
    const contextInfo = getContextInfo();
    const allRequiredFieldsFilled =
      selections.discipline &&
      selections.subcategory &&
      selections.product &&
      selections.manufacturer &&
      selections.location &&
      selections.capacity;

    return (
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Product Data Form
          </h1>
          <p className="text-gray-600">Step 1: Select Product and Location</p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <span className="text-blue-600 font-medium">
                Product Selection
              </span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gray-200 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="text-gray-500">Technical Specifications</span>
            </div>
          </div>
        </div>

        {/* Step 1: Product Selection Form */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Step 1: Product Configuration
            </h2>
            <p className="text-gray-600">
              Select engineering discipline, product details, and location
            </p>
          </div>

          {/* Horizontal Dropdown Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Engineering Discipline */}
            <DisciplineSelector
              value={selections.discipline}
              onChange={(value) => handleSelectionChange("discipline", value)}
              options={
                Array.isArray(disciplines)
                  ? disciplines
                  : disciplines?.data || []
              }
              loading={loadingDisciplines}
              disabled={false}
            />

            {/* Engineering SubCategory */}
            <SubCategorySelector
              value={selections.subcategory}
              onChange={(value) => handleSelectionChange("subcategory", value)}
              options={
                Array.isArray(subcategories)
                  ? subcategories
                  : subcategories?.data || []
              }
              loading={loadingSubcategories}
              disabled={!selections.discipline}
            />

            {/* Product */}
            <ProductSelector
              value={selections.product}
              onChange={(value) => handleSelectionChange("product", value)}
              options={
                Array.isArray(products) ? products : products?.data || []
              }
              loading={loadingProducts}
              disabled={!selections.subcategory}
            />

            {/* Manufacturer */}
            <ManufacturerSelector
              value={selections.manufacturer}
              onChange={(value) => handleSelectionChange("manufacturer", value)}
              options={
                selections.discipline && selections.subcategory
                  ? Array.isArray(manufacturersByDisciplineAndSubcategory)
                    ? manufacturersByDisciplineAndSubcategory
                    : manufacturersByDisciplineAndSubcategory?.data || []
                  : Array.isArray(manufacturers)
                  ? manufacturers
                  : manufacturers?.data || []
              }
              loading={
                selections.discipline && selections.subcategory
                  ? loadingManufacturersByDisciplineAndSubcategory
                  : loadingManufacturers
              }
              disabled={!selections.discipline || !selections.subcategory}
            />

            {/* Location */}
            <div className="flex flex-col">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <select
                value={selections.location}
                onChange={(e) =>
                  handleSelectionChange("location", e.target.value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
                disabled={loadingLocations}
              >
                <option value="">Select Location</option>
                {(Array.isArray(locations)
                  ? locations
                  : locations?.data || []
                ).map((location) => (
                  <option key={location._id} value={location._id}>
                    {location.city}, {location.state}, {location.country}
                  </option>
                ))}
              </select>
            </div>

            {/* Capacity */}
            <CapacitySelector
              value={selections.capacity}
              onChange={(value) => handleSelectionChange("capacity", value)}
              options={
                Array.isArray(capacities) ? capacities : capacities?.data || []
              }
              loading={loadingCapacities}
              disabled={!selections.product}
            />
          </div>

          {/* Context Summary */}
          {allRequiredFieldsFilled && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm">
                  <Zap className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-blue-900">
                    {contextInfo.discipline}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-blue-900">
                    {contextInfo.subcategory}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-blue-900">
                    {contextInfo.product}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-blue-900">
                    {contextInfo.manufacturer}
                  </span>
                  {contextInfo.capacity && (
                    <>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-blue-900">
                        {contextInfo.capacity}
                      </span>
                    </>
                  )}
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span className="font-medium text-blue-900">
                    {contextInfo.location}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">
                    Ready to continue
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Continue Button */}
          <div className="flex justify-end pt-6">
            <button
              onClick={handleNext}
              disabled={!allRequiredFieldsFilled || creatingProduct}
              className={`px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center space-x-2 ${
                allRequiredFieldsFilled && !creatingProduct
                  ? "opacity-100 transform translate-y-0"
                  : "opacity-50 cursor-not-allowed"
              } transition-all duration-300`}
            >
              <span>
                {creatingProduct
                  ? "Saving..."
                  : "Continue to Technical Specifications"}
              </span>
              {!creatingProduct && <ChevronRight size={16} />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Technical Specifications
  const contextInfo = getContextInfo();
  const groupedFields = groupFields(specificationFields);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Enhanced Header with Context */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Product Technical Specifications
          </h1>
          <p className="text-gray-600">Step 2: Enter Technical Details</p>
        </div>

        {/* Dynamic Context Header */}
        <div className="bg-white rounded-lg p-4 border border-blue-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 text-sm">
                <Zap className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-900">
                  {contextInfo.discipline}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-blue-900">
                  {contextInfo.subcategory}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-blue-900">
                  {contextInfo.product}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-blue-900">
                  {contextInfo.manufacturer}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-blue-900">
                  {contextInfo.capacity}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-900">
                  {contextInfo.location}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={copyFromPrevious}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 flex items-center space-x-1 text-sm"
                title="Copy from previous capacity"
              >
                <Copy size={14} />
                <span>Copy</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
            <CheckCircle size={16} />
          </div>
          <span className="text-green-600 font-medium">Product Selection</span>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
            2
          </div>
          <span className="text-blue-600 font-medium">
            Technical Specifications
          </span>
        </div>
      </div>

      {/* Technical Specifications Form */}
      <div className="space-y-6">
        {loadingSpecTemplate ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="ml-3 text-gray-600">
              Loading specification template...
            </span>
          </div>
        ) : (
          Object.entries(groupedFields).map(([groupKey, fields]) => {
            const groupConfig = FIELD_GROUPS[groupKey];
            const isExpanded = expandedGroups[groupKey];

            return (
              <div
                key={groupKey}
                className="bg-white rounded-lg shadow-md border border-gray-200"
              >
                <button
                  onClick={() => toggleGroup(groupKey)}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{groupConfig.icon}</span>
                    <h3 className="text-lg font-medium text-gray-900">
                      {groupConfig.title}
                    </h3>
                    <span className="text-sm text-gray-500">
                      ({fields.length} fields)
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {fields.map((field) =>
                        renderField(
                          field,
                          specificationData[field.name],
                          handleSpecificationChange
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Saved Data Information and Actions */}
      {savedSpecsData && lastModifiedInfo && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              <span className="text-blue-800 font-medium">
                Previous specifications loaded
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={fetchChangeHistory}
                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
              >
                View History
              </button>
              <button
                onClick={handleReset}
                className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-3 text-sm text-blue-700 space-y-1">
            <div>
              Last modified by:{" "}
              <span className="font-medium">
                {lastModifiedInfo.lastModifiedBy}
              </span>{" "}
              on{" "}
              <span className="font-medium">
                {lastModifiedInfo.lastModifiedAt}
              </span>
            </div>
            <div>
              Created by:{" "}
              <span className="font-medium">{lastModifiedInfo.createdBy}</span>{" "}
              on{" "}
              <span className="font-medium">{lastModifiedInfo.createdAt}</span>
            </div>
          </div>

          {/* Change History Modal */}
          {showChangeHistory && changeHistory.length > 0 && (
            <div className="mt-4 p-3 bg-white border border-blue-200 rounded-md">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">Change History</h4>
                <button
                  onClick={() => setShowChangeHistory(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-2">
                {changeHistory.map((change, index) => (
                  <div
                    key={index}
                    className="text-xs text-gray-600 border-l-2 border-blue-200 pl-2"
                  >
                    <div className="font-medium">
                      {change.field}: {change.oldValue} → {change.newValue}
                    </div>
                    <div>
                      Changed by {change.changedBy?.name || "Unknown"} on{" "}
                      {new Date(change.changedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Loading indicator for saved specs */}
      {loadingSavedSpecs && (
        <div className="flex items-center justify-center py-4 mb-6">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-gray-600">
            Loading previous specifications...
          </span>
        </div>
      )}

      {/* Image Upload Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-3 mb-4">
          <Image className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-medium text-gray-900">Product Image</h3>
        </div>

        <div className="space-y-4">
          {/* Image Preview */}
          {imagePreview && (
            <div className="flex items-center space-x-4">
              <img
                src={imagePreview}
                alt="Product Preview"
                className="w-32 h-32 object-cover rounded-lg border border-gray-200"
              />
              <div className="flex flex-col space-y-2">
                <span className="text-sm text-gray-600">Current Image</span>
                <button
                  onClick={removeImage}
                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                >
                  Remove
                </button>
              </div>
            </div>
          )}

          {/* Image Upload */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Upload Product Image
            </label>
            <div className="flex items-center space-x-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                disabled={uploadingImage}
              />
            </div>
            <p className="text-xs text-gray-500">
              Supported formats: JPG, JPEG, PNG. Maximum size: 2MB
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={handleBack}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 flex items-center space-x-2"
        >
          <ChevronLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleSaveDraft}
            disabled={isLoading}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 flex items-center space-x-2"
          >
            <Save size={16} />
            <span>Save as Draft</span>
          </button>

          <button
            onClick={handleSubmit}
            disabled={isLoading || specificationFields.length === 0}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center space-x-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Database size={16} />
                <span>Save & Submit</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDataForm;
