# MEP Design Automation - Frontend

A React.js frontend for MEP (Mechanical, Electrical, Plumbing) design data management with a modern, responsive interface.

## 🚀 Features

- **Modern UI**: Clean, responsive design with Tailwind CSS
- **CRUD Operations**: Full Create, Read, Update, Delete support for all entities
- **Dynamic Forms**: Reusable form component with validation
- **Search & Filter**: Real-time search functionality
- **Relational Data**: Proper handling of foreign key relationships
- **Toast Notifications**: User-friendly feedback messages
- **Loading States**: Smooth loading indicators
- **Responsive Design**: Works on desktop and mobile devices

## 🛠️ Technology Stack

- **React 18**: Modern React with hooks
- **React Router**: Client-side routing
- **React Hook Form**: Form management and validation
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Beautiful icons
- **Axios**: HTTP client for API communication
- **React Hot Toast**: Toast notifications
- **Vite**: Fast build tool and dev server

## 📊 Entity Management

The application manages 6 main entities:

1. **Building Categories** - Building classifications (Healthcare, Commercial, etc.)
2. **Building Types** - Specific building types (Hospital, Office, etc.)
3. **Floors** - Building floors with usage and area data
4. **Rooms** - Room types with specifications and requirements
5. **Engineering Services** - MEP services (Lighting, HVAC, etc.)
6. **Engineering Parameters** - Design parameters for calculations

## 🎨 UI Components

### DynamicForm
A reusable form component that supports:
- Text inputs
- Number inputs
- Select dropdowns
- Multi-select dropdowns
- Textarea inputs
- Form validation
- Loading states
- Modal overlay

### Layout
Main application layout with:
- Sidebar navigation
- Responsive design
- Active route highlighting
- Clean typography

### Entity Components
Each entity has its own management page with:
- Data table with sorting
- Search functionality
- Add/Edit/Delete operations
- Responsive design

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Backend server running (see server README)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Preview production build:**
   ```bash
   npm run preview
   ```

## 📁 Project Structure

```
src/
├── components/
│   ├── DynamicForm.jsx          # Reusable form component
│   ├── Layout.jsx               # Main layout with navigation
│   ├── BuildingCategories.jsx   # Building categories management
│   ├── BuildingTypes.jsx        # Building types management
│   ├── Floors.jsx               # Floors management
│   ├── Rooms.jsx                # Rooms management
│   ├── EngineeringServices.jsx  # Engineering services management
│   └── EngineeringParameters.jsx # Engineering parameters management
├── contexts/
│   └── DataContext.jsx          # Global state management
├── services/
│   └── api.js                   # API service functions
├── App.jsx                      # Main app component
├── main.jsx                     # React entry point
└── index.css                    # Global styles
```

## 🔧 Configuration

### API Configuration
The frontend is configured to connect to the backend API at `http://localhost:3001/api`. This can be modified in:
- `src/services/api.js` - API base URL
- `vite.config.js` - Development proxy settings

### Environment Variables
Create a `.env` file in the client directory:
```env
VITE_API_URL=http://localhost:3001/api
```

## 🎯 Usage

### Navigation
Use the sidebar navigation to switch between different entity management pages:
- Building Categories
- Building Types
- Floors
- Rooms
- Engineering Services
- Engineering Parameters

### Adding Data
1. Click the "Add" button on any entity page
2. Fill out the form with required information
3. Submit the form to create the new record

### Editing Data
1. Click the edit icon (pencil) next to any record
2. Modify the form data
3. Submit to update the record

### Deleting Data
1. Click the delete icon (trash) next to any record
2. Confirm the deletion in the popup dialog

### Searching
Use the search bar on any page to filter records by name, description, or related fields.

## 🔗 API Integration

The frontend communicates with the backend through RESTful API endpoints:

- `GET /api/building-categories` - Get all building categories
- `POST /api/building-categories` - Create new building category
- `PUT /api/building-categories/:id` - Update building category
- `DELETE /api/building-categories/:id` - Delete building category

Similar endpoints exist for all other entities.

## 🎨 Styling

The application uses Tailwind CSS for styling with:
- Custom color palette (primary colors)
- Responsive design utilities
- Component classes for buttons, inputs, cards
- Consistent spacing and typography

## 🔒 Error Handling

- API errors are displayed as toast notifications
- Form validation errors are shown inline
- Loading states prevent multiple submissions
- Graceful handling of network errors

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

The layout adapts automatically with:
- Collapsible sidebar on mobile
- Responsive tables
- Mobile-friendly forms
- Touch-friendly buttons

## 🚀 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Code Style
- Use functional components with hooks
- Follow React best practices
- Use TypeScript-like prop validation
- Maintain consistent naming conventions

## 🤝 Contributing

1. Follow the existing code style
2. Add proper error handling
3. Test on different screen sizes
4. Update documentation as needed

## 📄 License

This project is part of the MEP Design Automation system. 