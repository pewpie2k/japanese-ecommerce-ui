cấu trúc file hướng tới my-react-app/
├── public/ # Tài nguyên tĩnh
│ ├── favicon.ico # Icon website
│ ├── manifest.json # PWA manifest
│ └── robots.txt # SEO robots
│
├── src/ # Mã nguồn chính
│ ├── assets/ # Tài nguyên (images, fonts, icons)
│ │ ├── images/
│ │ ├── icons/
│ │ └── fonts/
│ │
│ ├── components/ # Components tái sử dụng
│ │ ├── ui/ # UI components cơ bản
│ │ │ ├── Button/
│ │ │ │ ├── Button.jsx
│ │ │ │ ├── Button.module.css
│ │ │ │ └── index.js
│ │ │ ├── Modal/
│ │ │ └── Input/
│ │ ├── layout/ # Layout components
│ │ │ ├── Header/
│ │ │ ├── Footer/
│ │ │ ├── Sidebar/
│ │ │ └── Layout/
│ │ └── common/ # Components dùng chung
│ │ ├── Loading/
│ │ ├── ErrorBoundary/
│ │ └── NotFound/
│ │
│ ├── pages/ # Các trang chính
│ │ ├── Home/
│ │ │ ├── Home.jsx
│ │ │ ├── Home.module.css
│ │ │ └── index.js
│ │ ├── About/
│ │ ├── Contact/
│ │ └── Dashboard/
│ │
│ ├── hooks/ # Custom hooks
│ │ ├── useAuth.js
│ │ ├── useApi.js
│ │ └── useLocalStorage.js
│ │
│ ├── services/ # API calls & business logic
│ │ ├── api/
│ │ │ ├── auth.js
│ │ │ ├── users.js
│ │ │ └── products.js
│ │ ├── httpClient.js
│ │ └── config.js
│ │
│ ├── store/ # State management
│ │ ├── slices/ # Redux slices (nếu dùng Redux Toolkit)
│ │ │ ├── authSlice.js
│ │ │ └── userSlice.js
│ │ ├── store.js
│ │ └── index.js
│ │
│ ├── utils/ # Utility functions
│ │ ├── helpers.js
│ │ ├── constants.js
│ │ ├── formatters.js
│ │ └── validators.js
│ │
│ ├── styles/ # Global styles
│ │ ├── globals.css
│ │ ├── variables.css
│ │ ├── reset.css
│ │ └── themes/
│ │ ├── light.css
│ │ └── dark.css
│ │
│ ├── contexts/ # React Context
│ │ ├── AuthContext.js
│ │ ├── ThemeContext.js
│ │ └── AppContext.js
│ │
│ ├── routes/ # Routing configuration
│ │ ├── AppRouter.jsx
│ │ ├── PrivateRoute.jsx
│ │ └── PublicRoute.jsx
│ │
│ ├── App.jsx # Component chính
│ ├── main.jsx # Entry point
│ └── index.css # Global CSS
│
├── tests/ # Test files
│ ├── **mocks**/ # Mock files
│ ├── components/
│ ├── pages/
│ ├── utils/
│ └── setup.js
│
├── docs/ # Documentation
│ ├── README.md
│ ├── CONTRIBUTING.md
│ └── API.md
│
├── .env # Environment variables
├── .env.example # Environment template
├── .env.local # Local environment
├── .env.development # Development environment
├── .env.production # Production environment
│
├── .gitignore # Git ignore rules
├── .eslintrc.json # ESLint configuration
├── .prettierrc # Prettier configuration
├── .prettierignore # Prettier ignore rules
│
├── package.json # Dependencies & scripts
├── package-lock.json # Lock file
├── vite.config.js # Vite configuration
├── jsconfig.json # JavaScript configuration
├── tailwind.config.js # Tailwind CSS config (nếu dùng)
├── postcss.config.js # PostCSS config (nếu dùng)
└── README.md # Project documentation
