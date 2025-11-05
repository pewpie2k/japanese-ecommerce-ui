# 🧪 Development Tools

This folder contains development and debugging tools that should NOT be included in production builds.

## 📁 Structure

```
__dev__/
└── debug-components/     # Debug & testing components
    ├── ApiTestComponent.jsx
    ├── BackendHealthCheck.jsx
    ├── CartDebugger.jsx
    ├── CartDebugInfo.jsx
    ├── ConnectionTest.jsx
    ├── ConsoleTest.jsx
    └── WishlistApiTest.jsx
```

## 🎯 Usage

These components are for development and testing purposes only:

- **ApiTestComponent** - Test API endpoints
- **BackendHealthCheck** - Check backend connection
- **CartDebugger** - Debug cart operations
- **CartDebugInfo** - Display cart state info
- **ConnectionTest** - Test network connectivity
- **ConsoleTest** - Console logging utilities
- **WishlistApiTest** - Test wishlist API

## ⚠️ Important

- These files are NOT imported in production code
- They are kept separate from `src/` to avoid accidental bundling
- Use these tools during development only

## 📝 Note

If you need to use these components, import them explicitly:

```javascript
// Development only - remove before commit
import DebugComponent from "../../../__dev__/debug-components/CartDebugger";
```
