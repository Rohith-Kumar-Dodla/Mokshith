# Mokshith B2B Platform

A modern B2B E-Commerce Web Application connecting Super Admins, Admins, Vendors, and Delivery Partners.

## Tech Stack

- **React.js** - UI Framework
- **Vite** - Build Tool
- **React Router DOM** - Routing
- **Tailwind CSS** - Styling
- **React Icons** - Icons
- **Axios** - HTTP Client (prepared for backend integration)
- **Context API** - State Management

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── Card.jsx
│   └── Button.jsx
├── layouts/            # Layout components
│   └── DashboardLayout.jsx
├── pages/              # Page components
│   ├── Home/
│   ├── Auth/
│   ├── SuperAdmin/
│   ├── Admin/
│   ├── Vendor/
│   └── DeliveryPartner/
├── routes/             # Route components
│   └── ProtectedRoute.jsx
├── context/            # Context providers
│   └── AuthContext.jsx
├── services/           # API service layer
│   ├── api.js
│   ├── authService.js
│   ├── userService.js
│   ├── productService.js
│   ├── orderService.js
│   ├── deliveryService.js
│   └── index.js
├── hooks/              # Custom hooks (prepared)
├── utils/              # Utility functions (prepared)
└── assets/             # Static assets (prepared)
```

## Features

### Phase 1 (Current)
- ✅ Professional landing page with all sections
- ✅ Role-based authentication (Super Admin, Admin, Vendor, Delivery Partner)
- ✅ Protected routes with role-based access control
- ✅ Dashboard placeholders for all roles
- ✅ Service layer prepared for backend integration
- ✅ Responsive design (Mobile, Tablet, Desktop)
- ✅ Modern SaaS/Enterprise B2B design

### Phase 2 (Planned)
- Complete Super Admin Dashboard
- Complete Admin Dashboard
- Complete Vendor Dashboard
- Complete Delivery Partner Dashboard
- Backend API integration
- Real-time features

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create environment file:**
```bash
cp .env.example .env
```

3. **Start development server:**
```bash
npm run dev
```

4. **Build for production:**
```bash
npm run build
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Design System

### Colors
- **Primary:** #0F172A
- **Secondary:** #2563EB
- **Accent:** #38BDF8
- **Background:** #F8FAFC
- **Text:** #111827
- **Success:** #10B981
- **Warning:** #F59E0B
- **Danger:** #EF4444

### Operational workspaces

Super Admin, Admin, Supplier Dashboard, and Delivery Partner use [OperationalLayout](src/layouts/OperationalLayout.jsx) with the existing portal sidebar. Each layout supplies its own navigation and account actions. Supplier Dashboard runs under the Super Admin session and route guard. The Vendor workspace uses its shopping layout.

[Operational styles](src/layouts/operational.css) consume the existing Tailwind brand palette and breakpoints. The stylesheet defines shared page, table, form, button, surface, focus, and overlay styles. [OperationalStatus](src/components/common/OperationalStatus.jsx) maps existing status labels to semantic tones. Prefer the shared classes when adding operational pages and retain module-specific layouts where the content requires them.

Use `npx playwright test --config playwright.p2.config.ts operational-layout` for the operational layout matrix and Vendor shell regression. The suite captures each workspace at 390, 768, and 1440 px and checks all nine supported verification widths.

### Vendor storefront

[VendorLayout](src/layouts/VendorLayout.jsx) uses a commerce header, desktop shop links, a mobile tab bar, and account navigation. [Vendor styles](src/layouts/vendor.css) reuse the Tailwind brand palette and scope storefront styles to the Vendor shell. Home, Products, Product Details, and Saved Products share [ProductCard](src/components/vendor/ProductCard.jsx) and the existing cart and wishlist services.

Search and category links use `/vendor/products` with URL parameters. Product search and autocomplete use the customer-visible catalog endpoint. Category filters apply across the catalog. Brand, price, and availability apply to the current page when results are paginated, and price sorting is available for complete result sets. Saved products use the existing wishlist and refresh visible product details through the customer catalog.

Run `npx playwright test --config playwright.vendor-visual.config.ts` for discovery, purchasing, accessibility, and responsive screenshots. Run `npx playwright test --config playwright.admin-live.config.ts` for isolated local backend coverage of staff catalog changes and Vendor visibility.

## Routing

### Public Routes
- `/` - Homepage
- `/login` - Login page
- `/register` - Registration page

### Protected Routes
- `/super-admin/dashboard` - Super Admin Dashboard
- `/admin/dashboard` - Admin Dashboard
- `/vendor/dashboard` - Vendor Dashboard
- `/delivery/dashboard` - Delivery Partner Dashboard

## Authentication

Currently using mock authentication with localStorage. Backend integration is prepared in the service layer.

### Demo Login
Use the demo login buttons on the login page to quickly access different role dashboards:
- Admin Demo
- Vendor Demo
- Delivery Demo
- Super Admin Demo

## Service Layer

The service layer is prepared for backend API integration:
- `api.js` - Axios instance with interceptors
- `authService.js` - Authentication endpoints
- `userService.js` - User management endpoints
- `productService.js` - Product management endpoints
- `orderService.js` - Order management endpoints
- `deliveryService.js` - Delivery management endpoints

## License

This project is proprietary and confidential.

## Contact

For support or questions, please contact the development team.
