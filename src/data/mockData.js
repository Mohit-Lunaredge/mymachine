// Mock data for Asset Management Dashboard

export const approveHireInAssets = [
  {
    id: 1,
    assetName: 'Excavator JCB 220',
    refNo: 'HIRE/2024/001',
    date: '15/01/2024',
    dueDate: '15/02/2024',
    vendor: 'ABC Construction Equipment',
    qty: 2,
    rate: 45000.00,
    amount: 90000.00,
    remark: ''
  },
  {
    id: 2,
    assetName: 'Crane 50 Ton',
    refNo: 'HIRE/2024/002',
    date: '20/01/2024',
    dueDate: '20/03/2024',
    vendor: 'Heavy Machinery Co.',
    qty: 1,
    rate: 85000.00,
    amount: 85000.00,
    remark: ''
  },
  {
    id: 3,
    assetName: 'Concrete Mixer',
    refNo: 'HIRE/2024/003',
    date: '25/01/2024',
    dueDate: '25/02/2024',
    vendor: 'BuildTech Solutions',
    qty: 3,
    rate: 25000.00,
    amount: 75000.00,
    remark: ''
  }
];

export const approveOutAssets = [
  {
    id: 1,
    assetName: 'Asset Out',
    invoice: 'AOUT22-23/2',
    date: '27/08/2022',
    dueDate: '27/08/2022',
    customer: 'Dynamic Enterprise',
    qty: 1,
    rate: 0.00,
    amount: 55000.00,
    remark: ''
  },
  {
    id: 2,
    assetName: 'Generator 100 KVA',
    invoice: 'AOUT23-24/15',
    date: '10/12/2023',
    dueDate: '10/01/2024',
    customer: 'Tech Solutions Ltd',
    qty: 1,
    rate: 125000.00,
    amount: 125000.00,
    remark: ''
  },
  {
    id: 3,
    assetName: 'Forklift 5 Ton',
    invoice: 'AOUT23-24/28',
    date: '05/01/2024',
    dueDate: '05/02/2024',
    customer: 'Warehouse Management Inc',
    qty: 2,
    rate: 35000.00,
    amount: 70000.00,
    remark: ''
  }
];

export const approveAssets = [
  {
    id: 1,
    assetName: 'Car 40010',
    assetCode: 'AST/0002',
    serialNo: 'FRD0098675',
    location: 'Pune',
    status: 'Active',
    brand: 'TATA',
    model: 'F2 Hold',
    vendor: 'Car 40010',
    purchaseDate: '15/04/2020',
    purchaseInvoice: 'PO2009/002',
    purchaseValue: 459723.00
  },
  {
    id: 2,
    assetName: 'Car 20000',
    assetCode: 'AST/0003',
    serialNo: 'TA67346DGF',
    location: 'Mumbai',
    status: 'Active',
    brand: 'TATA',
    model: '450FT',
    vendor: 'Car 20000',
    purchaseDate: '06/10/2021',
    purchaseInvoice: 'PU-098758',
    purchaseValue: 1500000.00
  },
  {
    id: 3,
    assetName: 'Batching Plant',
    assetCode: 'AST/0001',
    serialNo: 'BP2020-001',
    location: 'Delhi',
    status: 'Active',
    brand: 'Schwing Stetter',
    model: 'CP 30',
    vendor: 'Schwing Stetter India',
    purchaseDate: '10/03/2020',
    purchaseInvoice: 'PO2020/015',
    purchaseValue: 3200000.00
  },
  {
    id: 4,
    assetName: 'Excavator',
    assetCode: 'AST/0004',
    serialNo: 'EXC2021-045',
    location: 'Bangalore',
    status: 'Active',
    brand: 'Caterpillar',
    model: '320D',
    vendor: 'Caterpillar India',
    purchaseDate: '22/05/2021',
    purchaseInvoice: 'PO2021/089',
    purchaseValue: 2850000.00
  },
  {
    id: 5,
    assetName: 'Dump Truck',
    assetCode: 'AST/0005',
    serialNo: 'DT2022-012',
    location: 'Hyderabad',
    status: 'Active',
    brand: 'Ashok Leyland',
    model: 'U-Truck 2523',
    vendor: 'Ashok Leyland',
    purchaseDate: '18/07/2022',
    purchaseInvoice: 'PO2022/156',
    purchaseValue: 1850000.00
  }
];

export const servicesAlerts = [
  {
    id: 1,
    assetCode: 'AST/0001',
    assetName: 'Batching Plant',
    serviceType: 'Insurance',
    dueDate: '23/08/2022'
  },
  {
    id: 2,
    assetCode: 'AST/0001',
    assetName: 'Batching Plant',
    serviceType: 'Loan',
    dueDate: '21/08/2022'
  }
];

export const inventoryAlerts = [
  {
    id: 1,
    itemName: 'Oil Filter',
    balanceQty: 0
  },
  {
    id: 2,
    itemName: 'Batching Plant Oil Filter',
    balanceQty: -2
  },
  {
    id: 3,
    itemName: 'Pneumatic Valve',
    balanceQty: -1
  }
];

export const contacts = [
  {
    id: 1,
    name: 'Ashutosh Enterprise',
    type: 'Customer',
    initial: 'A'
  },
  {
    id: 2,
    name: 'Deependra Kumar',
    type: 'Vendor',
    initial: 'D'
  },
  {
    id: 3,
    name: 'Dinesh Enterprise',
    type: 'Vendor',
    initial: 'D'
  }
];

// Chart data for dashboard
export const assetValueByLocation = [
  { name: 'Mumbai', value: 1500000 },
  { name: 'Pune', value: 459723 },
  { name: 'Delhi', value: 3200000 },
  { name: 'Bangalore', value: 2850000 },
  { name: 'Hyderabad', value: 1850000 }
];

export const assetStatusDistribution = [
  { name: 'Active', value: 8, color: '#52c41a' },
  { name: 'Inactive', value: 2, color: '#ff4d4f' },
  { name: 'Maintenance', value: 1, color: '#faad14' },
  { name: 'Pending', value: 1, color: '#1890ff' }
];

export const monthlyAssetTrend = [
  { month: 'Jan', hireIn: 250000, hireOut: 180000, purchase: 3200000 },
  { month: 'Feb', hireIn: 175000, hireOut: 200000, purchase: 1500000 },
  { month: 'Mar', hireIn: 300000, hireOut: 150000, purchase: 2850000 },
  { month: 'Apr', hireIn: 220000, hireOut: 250000, purchase: 1850000 },
  { month: 'May', hireIn: 280000, hireOut: 220000, purchase: 1200000 },
  { month: 'Jun', hireIn: 350000, hireOut: 300000, purchase: 2500000 }
];

// Organization pages demo data
export const currencyData = [
  { id: 1, code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 1.00, status: 'Active' },
  { id: 2, code: 'USD', name: 'US Dollar', symbol: '$', rate: 83.25, status: 'Active' },
  { id: 3, code: 'EUR', name: 'Euro', symbol: '€', rate: 90.50, status: 'Active' },
  { id: 4, code: 'GBP', name: 'British Pound', symbol: '£', rate: 105.75, status: 'Active' },
  { id: 5, code: 'JPY', name: 'Japanese Yen', symbol: '¥', rate: 0.58, status: 'Active' }
];

export const financialYearData = [
  { id: 1, year: '2024-2025', startDate: '01/04/2024', endDate: '31/03/2025', status: 'Active' },
  { id: 2, year: '2023-2024', startDate: '01/04/2023', endDate: '31/03/2024', status: 'Closed' },
  { id: 3, year: '2022-2023', startDate: '01/04/2022', endDate: '31/03/2023', status: 'Closed' },
  { id: 4, year: '2025-2026', startDate: '01/04/2025', endDate: '31/03/2026', status: 'Future' }
];

export const countryData = [
  { id: 1, code: 'IN', name: 'India', isoCode: 'IND', status: 'Active' },
  { id: 2, code: 'US', name: 'United States', isoCode: 'USA', status: 'Active' },
  { id: 3, code: 'UK', name: 'United Kingdom', isoCode: 'GBR', status: 'Active' },
  { id: 4, code: 'DE', name: 'Germany', isoCode: 'DEU', status: 'Active' },
  { id: 5, code: 'JP', name: 'Japan', isoCode: 'JPN', status: 'Active' }
];

export const stateData = [
  { id: 1, code: 'MH', name: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 2, code: 'DL', name: 'Delhi', country: 'India', status: 'Active' },
  { id: 3, code: 'KA', name: 'Karnataka', country: 'India', status: 'Active' },
  { id: 4, code: 'TN', name: 'Tamil Nadu', country: 'India', status: 'Active' },
  { id: 5, code: 'GJ', name: 'Gujarat', country: 'India', status: 'Active' },
  { id: 6, code: 'UP', name: 'Uttar Pradesh', country: 'India', status: 'Active' }
];

export const cityData = [
  { id: 1, name: 'Mumbai', state: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 2, name: 'Delhi', state: 'Delhi', country: 'India', status: 'Active' },
  { id: 3, name: 'Bangalore', state: 'Karnataka', country: 'India', status: 'Active' },
  { id: 4, name: 'Pune', state: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 5, name: 'Chennai', state: 'Tamil Nadu', country: 'India', status: 'Active' },
  { id: 6, name: 'Hyderabad', state: 'Telangana', country: 'India', status: 'Active' }
];

export const locationData = [
  { id: 1, name: 'Head Office', address: '123 Business Park, Mumbai', city: 'Mumbai', pincode: '400001', status: 'Active' },
  { id: 2, name: 'Branch Office - Delhi', address: '456 Corporate Tower, Delhi', city: 'Delhi', pincode: '110001', status: 'Active' },
  { id: 3, name: 'Warehouse - Pune', address: '789 Industrial Area, Pune', city: 'Pune', pincode: '411001', status: 'Active' },
  { id: 4, name: 'Regional Office - Bangalore', address: '321 Tech Park, Bangalore', city: 'Bangalore', pincode: '560001', status: 'Active' },
  { id: 5, name: 'Distribution Center - Hyderabad', address: '654 Logistics Hub, Hyderabad', city: 'Hyderabad', pincode: '500001', status: 'Active' }
];

export const companyData = [
  { id: 1, name: 'MEKA Industries Ltd', code: 'MEKA001', registrationNo: 'U12345MH2020PLC123456', gstin: '27AABCU9603R1ZM', status: 'Active' },
  { id: 2, name: 'MEKA Construction Pvt Ltd', code: 'MEKA002', registrationNo: 'U45678DL2021PTC234567', gstin: '07AABCU9603R2ZN', status: 'Active' },
  { id: 3, name: 'MEKA Infrastructure Ltd', code: 'MEKA003', registrationNo: 'U78901KA2022PLC345678', gstin: '29AABCU9603R3ZO', status: 'Active' }
];

export const branchData = [
  { id: 1, name: 'Mumbai Branch', code: 'BR001', company: 'MEKA Industries Ltd', location: 'Head Office', manager: 'Rajesh Kumar', status: 'Active' },
  { id: 2, name: 'Delhi Branch', code: 'BR002', company: 'MEKA Industries Ltd', location: 'Branch Office - Delhi', manager: 'Priya Sharma', status: 'Active' },
  { id: 3, name: 'Pune Branch', code: 'BR003', company: 'MEKA Construction Pvt Ltd', location: 'Warehouse - Pune', manager: 'Amit Patel', status: 'Active' },
  { id: 4, name: 'Bangalore Branch', code: 'BR004', company: 'MEKA Infrastructure Ltd', location: 'Regional Office - Bangalore', manager: 'Sneha Reddy', status: 'Active' }
];

export const departmentData = [
  { id: 1, name: 'Finance', code: 'FIN', branch: 'Mumbai Branch', head: 'Vikram Singh', employees: 25, status: 'Active' },
  { id: 2, name: 'Human Resources', code: 'HR', branch: 'Mumbai Branch', head: 'Anita Desai', employees: 15, status: 'Active' },
  { id: 3, name: 'Operations', code: 'OPS', branch: 'Mumbai Branch', head: 'Ramesh Iyer', employees: 50, status: 'Active' },
  { id: 4, name: 'Sales & Marketing', code: 'S&M', branch: 'Delhi Branch', head: 'Kavita Mehta', employees: 30, status: 'Active' },
  { id: 5, name: 'IT & Technology', code: 'IT', branch: 'Bangalore Branch', head: 'Arjun Nair', employees: 40, status: 'Active' },
  { id: 6, name: 'Procurement', code: 'PROC', branch: 'Pune Branch', head: 'Sunil Joshi', employees: 20, status: 'Active' }
];

export const designationData = [
  { id: 1, name: 'Chief Executive Officer', code: 'CEO', level: 'C-Level', department: 'Executive', status: 'Active' },
  { id: 2, name: 'Chief Financial Officer', code: 'CFO', level: 'C-Level', department: 'Finance', status: 'Active' },
  { id: 3, name: 'General Manager', code: 'GM', level: 'Senior', department: 'Operations', status: 'Active' },
  { id: 4, name: 'Manager', code: 'MGR', level: 'Middle', department: 'All', status: 'Active' },
  { id: 5, name: 'Senior Executive', code: 'SE', level: 'Junior', department: 'All', status: 'Active' },
  { id: 6, name: 'Executive', code: 'EXE', level: 'Junior', department: 'All', status: 'Active' },
  { id: 7, name: 'Assistant', code: 'AST', level: 'Entry', department: 'All', status: 'Active' }
];

export const accountHeaderData = [
  { id: 1, code: 'AH001', name: 'Fixed Assets', type: 'Asset', category: 'Non-Current', status: 'Active' },
  { id: 2, code: 'AH002', name: 'Current Assets', type: 'Asset', category: 'Current', status: 'Active' },
  { id: 3, code: 'AH003', name: 'Capital', type: 'Equity', category: 'Equity', status: 'Active' },
  { id: 4, code: 'AH004', name: 'Revenue', type: 'Income', category: 'Income', status: 'Active' },
  { id: 5, code: 'AH005', name: 'Expenses', type: 'Expense', category: 'Expense', status: 'Active' },
  { id: 6, code: 'AH006', name: 'Liabilities', type: 'Liability', category: 'Current', status: 'Active' }
];

// Master data
export const customerData = [
  { id: 1, code: 'CUST001', name: 'Ashutosh Enterprise', contact: 'Ashutosh Kumar', phone: '+91-9876543210', email: 'ashutosh@enterprise.com', gstin: '27AABCU9603R1ZM', city: 'Mumbai', status: 'Active' },
  { id: 2, code: 'CUST002', name: 'Dynamic Enterprise', contact: 'Rajesh Mehta', phone: '+91-9876543211', email: 'rajesh@dynamic.com', gstin: '07AABCU9603R2ZN', city: 'Delhi', status: 'Active' },
  { id: 3, code: 'CUST003', name: 'Tech Solutions Ltd', contact: 'Priya Sharma', phone: '+91-9876543212', email: 'priya@techsol.com', gstin: '29AABCU9603R3ZO', city: 'Bangalore', status: 'Active' },
  { id: 4, code: 'CUST004', name: 'Global Industries', contact: 'Amit Patel', phone: '+91-9876543213', email: 'amit@global.com', gstin: '24AABCU9603R4ZP', city: 'Pune', status: 'Active' },
  { id: 5, code: 'CUST005', name: 'Prime Construction', contact: 'Sneha Reddy', phone: '+91-9876543214', email: 'sneha@prime.com', gstin: '36AABCU9603R5ZQ', city: 'Hyderabad', status: 'Active' }
];

export const vendorData = [
  { id: 1, code: 'VEND001', name: 'Deependra Kumar', contact: 'Deependra Kumar', phone: '+91-9876543220', email: 'deependra@vendor.com', gstin: '27AABCU9603V1ZM', city: 'Mumbai', status: 'Active' },
  { id: 2, code: 'VEND002', name: 'Dinesh Enterprise', contact: 'Dinesh Patel', phone: '+91-9876543221', email: 'dinesh@enterprise.com', gstin: '07AABCU9603V2ZN', city: 'Delhi', status: 'Active' },
  { id: 3, code: 'VEND003', name: 'ABC Construction Equipment', contact: 'Vikram Singh', phone: '+91-9876543222', email: 'vikram@abc.com', gstin: '29AABCU9603V3ZO', city: 'Bangalore', status: 'Active' },
  { id: 4, code: 'VEND004', name: 'Heavy Machinery Co.', contact: 'Ramesh Iyer', phone: '+91-9876543223', email: 'ramesh@heavy.com', gstin: '24AABCU9603V4ZP', city: 'Pune', status: 'Active' },
  { id: 5, code: 'VEND005', name: 'BuildTech Solutions', contact: 'Kavita Mehta', phone: '+91-9876543224', email: 'kavita@buildtech.com', gstin: '36AABCU9603V5ZQ', city: 'Hyderabad', status: 'Active' }
];

export const generalData = [
  { id: 1, code: 'GEN001', name: 'General Settings', category: 'System', value: 'Default', status: 'Active' },
  { id: 2, code: 'GEN002', name: 'Default Currency', category: 'Financial', value: 'INR', status: 'Active' },
  { id: 3, code: 'GEN003', name: 'Default Financial Year', category: 'Financial', value: '2024-2025', status: 'Active' },
  { id: 4, code: 'GEN004', name: 'Company Logo', category: 'System', value: 'logo.png', status: 'Active' },
  { id: 5, code: 'GEN005', name: 'Email Settings', category: 'Communication', value: 'smtp.gmail.com', status: 'Active' }
];

export const unitData = [
  { id: 1, code: 'UNIT001', name: 'Piece', symbol: 'PCS', type: 'Count', status: 'Active' },
  { id: 2, code: 'UNIT002', name: 'Kilogram', symbol: 'KG', type: 'Weight', status: 'Active' },
  { id: 3, code: 'UNIT003', name: 'Meter', symbol: 'M', type: 'Length', status: 'Active' },
  { id: 4, code: 'UNIT004', name: 'Liter', symbol: 'L', type: 'Volume', status: 'Active' },
  { id: 5, code: 'UNIT005', name: 'Square Meter', symbol: 'SQ M', type: 'Area', status: 'Active' },
  { id: 6, code: 'UNIT006', name: 'Cubic Meter', symbol: 'CUM', type: 'Volume', status: 'Active' }
];

export const termsData = [
  { id: 1, code: 'TERM001', name: 'Net 30', days: 30, description: 'Payment due within 30 days', status: 'Active' },
  { id: 2, code: 'TERM002', name: 'Net 60', days: 60, description: 'Payment due within 60 days', status: 'Active' },
  { id: 3, code: 'TERM003', name: 'Due on Receipt', days: 0, description: 'Payment due immediately', status: 'Active' },
  { id: 4, code: 'TERM004', name: 'Net 15', days: 15, description: 'Payment due within 15 days', status: 'Active' },
  { id: 5, code: 'TERM005', name: 'Net 45', days: 45, description: 'Payment due within 45 days', status: 'Active' }
];

export const taxData = [
  { id: 1, code: 'TAX001', name: 'GST 5%', rate: 5.00, type: 'GST', status: 'Active' },
  { id: 2, code: 'TAX002', name: 'GST 12%', rate: 12.00, type: 'GST', status: 'Active' },
  { id: 3, code: 'TAX003', name: 'GST 18%', rate: 18.00, type: 'GST', status: 'Active' },
  { id: 4, code: 'TAX004', name: 'GST 28%', rate: 28.00, type: 'GST', status: 'Active' },
  { id: 5, code: 'TAX005', name: 'IGST 18%', rate: 18.00, type: 'IGST', status: 'Active' }
];

export const hsnCodeData = [
  { id: 1, code: '8429', description: 'Self-propelled bulldozers, angledozers, graders, scrapers, mechanical shovels, excavators, shovel loaders, tamping machines and road rollers', gstRate: 18.00, status: 'Active' },
  { id: 2, code: '8704', description: 'Motor vehicles for the transport of goods', gstRate: 28.00, status: 'Active' },
  { id: 3, code: '8414', description: 'Air or vacuum pumps, air or other gas compressors and fans', gstRate: 18.00, status: 'Active' },
  { id: 4, code: '8474', description: 'Machinery for sorting, screening, separating, washing, crushing, grinding, mixing or kneading earth, stone, ores or other mineral substances', gstRate: 18.00, status: 'Active' },
  { id: 5, code: '8701', description: 'Tractors', gstRate: 12.00, status: 'Active' }
];

export const categoryData = [
  { id: 1, code: 'CAT001', name: 'Construction Equipment', parent: 'None', status: 'Active' },
  { id: 2, code: 'CAT002', name: 'Vehicles', parent: 'None', status: 'Active' },
  { id: 3, code: 'CAT003', name: 'Excavators', parent: 'Construction Equipment', status: 'Active' },
  { id: 4, code: 'CAT004', name: 'Cranes', parent: 'Construction Equipment', status: 'Active' },
  { id: 5, code: 'CAT005', name: 'Cars', parent: 'Vehicles', status: 'Active' },
  { id: 6, code: 'CAT006', name: 'Trucks', parent: 'Vehicles', status: 'Active' }
];

export const productsData = [
  { id: 1, code: 'PROD001', name: 'JCB Excavator 220', category: 'Excavators', unit: 'PCS', hsnCode: '8429', price: 2500000.00, status: 'Active' },
  { id: 2, code: 'PROD002', name: 'TATA Truck 407', category: 'Trucks', unit: 'PCS', hsnCode: '8704', price: 850000.00, status: 'Active' },
  { id: 3, code: 'PROD003', name: 'Crane 50 Ton', category: 'Cranes', unit: 'PCS', hsnCode: '8429', price: 15000000.00, status: 'Active' },
  { id: 4, code: 'PROD004', name: 'Concrete Mixer', category: 'Construction Equipment', unit: 'PCS', hsnCode: '8474', price: 450000.00, status: 'Active' },
  { id: 5, code: 'PROD005', name: 'TATA Car F2 Hold', category: 'Cars', unit: 'PCS', hsnCode: '8704', price: 459723.00, status: 'Active' }
];

export const priceListData = [
  { id: 1, code: 'PL001', name: 'Standard Price List', validFrom: '01/01/2024', validTo: '31/12/2024', products: 50, status: 'Active' },
  { id: 2, code: 'PL002', name: 'Wholesale Price List', validFrom: '01/01/2024', validTo: '31/12/2024', products: 45, status: 'Active' },
  { id: 3, code: 'PL003', name: 'Retail Price List', validFrom: '01/01/2024', validTo: '31/12/2024', products: 50, status: 'Active' },
  { id: 4, code: 'PL004', name: 'Special Price List', validFrom: '01/06/2024', validTo: '30/06/2024', products: 20, status: 'Active' }
];

export const assetParameterData = [
  { id: 1, code: 'AP001', name: 'Depreciation Rate', type: 'Percentage', value: '15.00', status: 'Active' },
  { id: 2, code: 'AP002', name: 'Useful Life (Years)', type: 'Number', value: '10', status: 'Active' },
  { id: 3, code: 'AP003', name: 'Residual Value %', type: 'Percentage', value: '5.00', status: 'Active' },
  { id: 4, code: 'AP004', name: 'Insurance Required', type: 'Boolean', value: 'Yes', status: 'Active' },
  { id: 5, code: 'AP005', name: 'Maintenance Schedule', type: 'Text', value: 'Monthly', status: 'Active' }
];

export const assetParameterDetailsData = [
  { id: 1, parameter: 'Depreciation Rate', assetType: 'Vehicle', value: '20.00', unit: '%', status: 'Active' },
  { id: 2, parameter: 'Depreciation Rate', assetType: 'Machinery', value: '15.00', unit: '%', status: 'Active' },
  { id: 3, parameter: 'Useful Life (Years)', assetType: 'Vehicle', value: '8', unit: 'Years', status: 'Active' },
  { id: 4, parameter: 'Useful Life (Years)', assetType: 'Machinery', value: '10', unit: 'Years', status: 'Active' },
  { id: 5, parameter: 'Residual Value %', assetType: 'Vehicle', value: '10.00', unit: '%', status: 'Active' }
];

export const incomeTaxActData = [
  { id: 1, section: '32', description: 'Depreciation on assets', rate: '15%', applicableFrom: '01/04/2020', status: 'Active' },
  { id: 2, section: '43B', description: 'Deduction of certain expenses only on payment', rate: 'N/A', applicableFrom: '01/04/2024', status: 'Active' },
  { id: 3, section: '80C', description: 'Deduction in respect of life insurance premia, etc.', rate: 'Up to ₹1.5L', applicableFrom: '01/04/2023', status: 'Active' },
  { id: 4, section: '194A', description: 'TDS on interest other than interest on securities', rate: '10%', applicableFrom: '01/04/2020', status: 'Active' }
];

export const companyActData = [
  { id: 1, section: '2(20)', description: 'Definition of Company', status: 'Active' },
  { id: 2, section: '135', description: 'Corporate Social Responsibility', status: 'Active' },
  { id: 3, section: '149', description: 'Company to have Board of Directors', status: 'Active' },
  { id: 4, section: '186', description: 'Loan and investment by company', status: 'Active' },
  { id: 5, section: '188', description: 'Related party transactions', status: 'Active' }
];

// People, Trading, Assets, Reports, Tools data
export const peopleData = [
  { id: 1, code: 'EMP001', name: 'Rajesh Kumar', designation: 'General Manager', department: 'Operations', branch: 'Mumbai Branch', email: 'rajesh@meka.com', phone: '+91-9876543301', status: 'Active' },
  { id: 2, code: 'EMP002', name: 'Priya Sharma', designation: 'Manager', department: 'Sales & Marketing', branch: 'Delhi Branch', email: 'priya@meka.com', phone: '+91-9876543302', status: 'Active' },
  { id: 3, code: 'EMP003', name: 'Amit Patel', designation: 'Manager', department: 'Procurement', branch: 'Pune Branch', email: 'amit@meka.com', phone: '+91-9876543303', status: 'Active' },
  { id: 4, code: 'EMP004', name: 'Sneha Reddy', designation: 'Senior Executive', department: 'IT & Technology', branch: 'Bangalore Branch', email: 'sneha@meka.com', phone: '+91-9876543304', status: 'Active' },
  { id: 5, code: 'EMP005', name: 'Vikram Singh', designation: 'CFO', department: 'Finance', branch: 'Mumbai Branch', email: 'vikram@meka.com', phone: '+91-9876543305', status: 'Active' }
];

export const tradingData = [
  { id: 1, transactionNo: 'TR001', date: '15/01/2024', type: 'Purchase', party: 'ABC Construction Equipment', amount: 2500000.00, status: 'Completed' },
  { id: 2, transactionNo: 'TR002', date: '20/01/2024', type: 'Sale', party: 'Dynamic Enterprise', amount: 55000.00, status: 'Completed' },
  { id: 3, transactionNo: 'TR003', date: '25/01/2024', type: 'Purchase', party: 'Heavy Machinery Co.', amount: 850000.00, status: 'Pending' },
  { id: 4, transactionNo: 'TR004', date: '10/02/2024', type: 'Sale', party: 'Tech Solutions Ltd', amount: 125000.00, status: 'Completed' },
  { id: 5, transactionNo: 'TR005', date: '15/02/2024', type: 'Purchase', party: 'BuildTech Solutions', amount: 750000.00, status: 'Pending' }
];

export const assetsListData = [
  { id: 1, code: 'AST/0001', name: 'Batching Plant', category: 'Machinery', location: 'Delhi', purchaseValue: 3200000.00, currentValue: 2560000.00, status: 'Active' },
  { id: 2, code: 'AST/0002', name: 'Car 40010', category: 'Vehicle', location: 'Pune', purchaseValue: 459723.00, currentValue: 367778.40, status: 'Active' },
  { id: 3, code: 'AST/0003', name: 'Car 20000', category: 'Vehicle', location: 'Mumbai', purchaseValue: 1500000.00, currentValue: 1200000.00, status: 'Active' },
  { id: 4, code: 'AST/0004', name: 'Excavator', category: 'Machinery', location: 'Bangalore', purchaseValue: 2850000.00, currentValue: 2280000.00, status: 'Active' },
  { id: 5, code: 'AST/0005', name: 'Dump Truck', category: 'Vehicle', location: 'Hyderabad', purchaseValue: 1850000.00, currentValue: 1480000.00, status: 'Active' }
];

export const reportsData = [
  { id: 1, name: 'Asset Register Report', type: 'Asset', frequency: 'Monthly', lastGenerated: '01/02/2024', status: 'Active' },
  { id: 2, name: 'Depreciation Report', type: 'Financial', frequency: 'Monthly', lastGenerated: '01/02/2024', status: 'Active' },
  { id: 3, name: 'Purchase Report', type: 'Trading', frequency: 'Weekly', lastGenerated: '15/02/2024', status: 'Active' },
  { id: 4, name: 'Sales Report', type: 'Trading', frequency: 'Weekly', lastGenerated: '15/02/2024', status: 'Active' },
  { id: 5, name: 'Asset Valuation Report', type: 'Asset', frequency: 'Quarterly', lastGenerated: '01/01/2024', status: 'Active' }
];

export const toolsData = [
  { id: 1, name: 'Data Backup', description: 'Backup all system data', lastRun: '15/02/2024 10:30 AM', status: 'Available' },
  { id: 2, name: 'Data Restore', description: 'Restore data from backup', lastRun: 'N/A', status: 'Available' },
  { id: 3, name: 'Bulk Import', description: 'Import data from Excel/CSV', lastRun: '10/02/2024 02:15 PM', status: 'Available' },
  { id: 4, name: 'Bulk Export', description: 'Export data to Excel/CSV', lastRun: '12/02/2024 11:00 AM', status: 'Available' },
  { id: 5, name: 'System Settings', description: 'Configure system parameters', lastRun: 'N/A', status: 'Available' }
];

// People sub-pages data
export const employeesData = peopleData; // Reuse peopleData
export const attendanceData = [
  { id: 1, employeeCode: 'EMP001', name: 'Rajesh Kumar', date: '15/02/2024', checkIn: '09:00 AM', checkOut: '06:00 PM', hours: 9, status: 'Present' },
  { id: 2, employeeCode: 'EMP002', name: 'Priya Sharma', date: '15/02/2024', checkIn: '09:15 AM', checkOut: '06:30 PM', hours: 9.25, status: 'Present' },
  { id: 3, employeeCode: 'EMP003', name: 'Amit Patel', date: '15/02/2024', checkIn: '09:00 AM', checkOut: '06:00 PM', hours: 9, status: 'Present' },
  { id: 4, employeeCode: 'EMP004', name: 'Sneha Reddy', date: '15/02/2024', checkIn: '09:30 AM', checkOut: '06:15 PM', hours: 8.75, status: 'Present' },
  { id: 5, employeeCode: 'EMP005', name: 'Vikram Singh', date: '15/02/2024', checkIn: '08:45 AM', checkOut: '07:00 PM', hours: 10.25, status: 'Present' }
];

export const leavesData = [
  { id: 1, employeeCode: 'EMP001', name: 'Rajesh Kumar', leaveType: 'Sick Leave', fromDate: '20/02/2024', toDate: '21/02/2024', days: 2, status: 'Approved' },
  { id: 2, employeeCode: 'EMP002', name: 'Priya Sharma', leaveType: 'Casual Leave', fromDate: '25/02/2024', toDate: '25/02/2024', days: 1, status: 'Pending' },
  { id: 3, employeeCode: 'EMP003', name: 'Amit Patel', leaveType: 'Annual Leave', fromDate: '01/03/2024', toDate: '05/03/2024', days: 5, status: 'Approved' },
  { id: 4, employeeCode: 'EMP004', name: 'Sneha Reddy', leaveType: 'Personal Leave', fromDate: '10/02/2024', toDate: '10/02/2024', days: 1, status: 'Approved' }
];

export const payrollData = [
  { id: 1, employeeCode: 'EMP001', name: 'Rajesh Kumar', month: 'February 2024', basic: 80000, allowances: 20000, deductions: 15000, netSalary: 85000, status: 'Paid' },
  { id: 2, employeeCode: 'EMP002', name: 'Priya Sharma', month: 'February 2024', basic: 60000, allowances: 15000, deductions: 12000, netSalary: 63000, status: 'Paid' },
  { id: 3, employeeCode: 'EMP003', name: 'Amit Patel', month: 'February 2024', basic: 55000, allowances: 12000, deductions: 10000, netSalary: 57000, status: 'Paid' },
  { id: 4, employeeCode: 'EMP004', name: 'Sneha Reddy', month: 'February 2024', basic: 50000, allowances: 10000, deductions: 9000, netSalary: 51000, status: 'Paid' },
  { id: 5, employeeCode: 'EMP005', name: 'Vikram Singh', month: 'February 2024', basic: 120000, allowances: 30000, deductions: 20000, netSalary: 130000, status: 'Paid' }
];

// Trading sub-pages data
export const hireAssetData = [
  { id: 1, refNo: 'HIRE/2024/001', assetName: 'Excavator JCB 220', vendor: 'ABC Construction Equipment', hireDate: '15/01/2024', returnDate: '15/02/2024', rate: 45000.00, qty: 2, amount: 90000.00, status: 'Active' },
  { id: 2, refNo: 'HIRE/2024/002', assetName: 'Crane 50 Ton', vendor: 'Heavy Machinery Co.', hireDate: '20/01/2024', returnDate: '20/03/2024', rate: 85000.00, qty: 1, amount: 85000.00, status: 'Active' },
  { id: 3, refNo: 'HIRE/2024/003', assetName: 'Concrete Mixer', vendor: 'BuildTech Solutions', hireDate: '25/01/2024', returnDate: '25/02/2024', rate: 25000.00, qty: 3, amount: 75000.00, status: 'Active' }
];

export const hireAssetAssignData = [
  { id: 1, refNo: 'HIRE/2024/001', assetName: 'Excavator JCB 220', assignedTo: 'Rajesh Kumar', location: 'Mumbai Site', assignDate: '16/01/2024', expectedReturn: '15/02/2024', status: 'Assigned' },
  { id: 2, refNo: 'HIRE/2024/002', assetName: 'Crane 50 Ton', assignedTo: 'Priya Sharma', location: 'Delhi Project', assignDate: '21/01/2024', expectedReturn: '20/03/2024', status: 'Assigned' },
  { id: 3, refNo: 'HIRE/2024/003', assetName: 'Concrete Mixer', assignedTo: 'Amit Patel', location: 'Pune Site', assignDate: '26/01/2024', expectedReturn: '25/02/2024', status: 'Assigned' }
];

export const hireAssetTransferData = [
  { id: 1, refNo: 'HIRE/2024/001', assetName: 'Excavator JCB 220', fromLocation: 'Mumbai Site', toLocation: 'Delhi Project', fromPerson: 'Rajesh Kumar', toPerson: 'Priya Sharma', transferDate: '10/02/2024', status: 'Transferred' },
  { id: 2, refNo: 'HIRE/2024/002', assetName: 'Crane 50 Ton', fromLocation: 'Delhi Project', toLocation: 'Bangalore Site', fromPerson: 'Priya Sharma', toPerson: 'Sneha Reddy', transferDate: '15/02/2024', status: 'Pending' }
];

export const hireAssetReturnData = [
  { id: 1, refNo: 'HIRE/2024/001', assetName: 'Excavator JCB 220', returnedBy: 'Rajesh Kumar', returnDate: '15/02/2024', condition: 'Good', charges: 90000.00, status: 'Returned' },
  { id: 2, refNo: 'HIRE/2024/003', assetName: 'Concrete Mixer', returnedBy: 'Amit Patel', returnDate: '25/02/2024', condition: 'Good', charges: 75000.00, status: 'Pending' }
];

export const assetInData = [
  { id: 1, refNo: 'AIN/2024/001', assetName: 'Generator 100 KVA', vendor: 'Tech Solutions Ltd', date: '10/01/2024', qty: 1, rate: 125000.00, amount: 125000.00, status: 'Received' },
  { id: 2, refNo: 'AIN/2024/002', assetName: 'Forklift 5 Ton', vendor: 'Warehouse Management Inc', date: '15/01/2024', qty: 2, rate: 35000.00, amount: 70000.00, status: 'Received' },
  { id: 3, refNo: 'AIN/2024/003', assetName: 'Compressor', vendor: 'Industrial Equipment Co.', date: '20/01/2024', qty: 1, rate: 85000.00, amount: 85000.00, status: 'Pending' }
];

// Assets sub-pages data
export const assetMasterData = [
  { id: 1, code: 'AST/0001', name: 'Batching Plant', category: 'Machinery', brand: 'Schwing Stetter', model: 'CP 30', unit: 'PCS', hsnCode: '8429', status: 'Active' },
  { id: 2, code: 'AST/0002', name: 'Car 40010', category: 'Vehicle', brand: 'TATA', model: 'F2 Hold', unit: 'PCS', hsnCode: '8704', status: 'Active' },
  { id: 3, code: 'AST/0003', name: 'Car 20000', category: 'Vehicle', brand: 'TATA', model: '450FT', unit: 'PCS', hsnCode: '8704', status: 'Active' },
  { id: 4, code: 'AST/0004', name: 'Excavator', category: 'Machinery', brand: 'Caterpillar', model: '320D', unit: 'PCS', hsnCode: '8429', status: 'Active' },
  { id: 5, code: 'AST/0005', name: 'Dump Truck', category: 'Vehicle', brand: 'Ashok Leyland', model: 'U-Truck 2523', unit: 'PCS', hsnCode: '8704', status: 'Active' }
];

export const assetListData = assetsListData; // Reuse existing data
export const assetAssignData = [
  { id: 1, assetCode: 'AST/0001', assetName: 'Batching Plant', assignedTo: 'Rajesh Kumar', department: 'Operations', location: 'Delhi', assignDate: '01/01/2024', status: 'Assigned' },
  { id: 2, assetCode: 'AST/0002', assetName: 'Car 40010', assignedTo: 'Priya Sharma', department: 'Sales & Marketing', location: 'Pune', assignDate: '15/04/2020', status: 'Assigned' },
  { id: 3, assetCode: 'AST/0003', assetName: 'Car 20000', assignedTo: 'Amit Patel', department: 'Procurement', location: 'Mumbai', assignDate: '06/10/2021', status: 'Assigned' },
  { id: 4, assetCode: 'AST/0004', assetName: 'Excavator', assignedTo: 'Sneha Reddy', department: 'IT & Technology', location: 'Bangalore', assignDate: '22/05/2021', status: 'Assigned' }
];

export const assetTransferData = [
  { id: 1, assetCode: 'AST/0001', assetName: 'Batching Plant', fromLocation: 'Delhi', toLocation: 'Mumbai', fromPerson: 'Rajesh Kumar', toPerson: 'Vikram Singh', transferDate: '10/02/2024', status: 'Transferred' },
  { id: 2, assetCode: 'AST/0002', assetName: 'Car 40010', fromLocation: 'Pune', toLocation: 'Mumbai', fromPerson: 'Priya Sharma', toPerson: 'Rajesh Kumar', transferDate: '15/02/2024', status: 'Pending' },
  { id: 3, assetCode: 'AST/0004', assetName: 'Excavator', fromLocation: 'Bangalore', toLocation: 'Hyderabad', fromPerson: 'Sneha Reddy', toPerson: 'Amit Patel', transferDate: '20/02/2024', status: 'Transferred' }
];

export const assetReturnData = [
  { id: 1, assetCode: 'AST/0001', assetName: 'Batching Plant', returnedBy: 'Rajesh Kumar', returnDate: '10/02/2024', condition: 'Good', reason: 'Project Completion', status: 'Returned' },
  { id: 2, assetCode: 'AST/0002', assetName: 'Car 40010', returnedBy: 'Priya Sharma', returnDate: '15/02/2024', condition: 'Good', reason: 'Reassignment', status: 'Returned' }
];

export const assetServiceData = [
  { id: 1, assetCode: 'AST/0001', assetName: 'Batching Plant', serviceType: 'Insurance', dueDate: '23/08/2024', lastServiceDate: '23/08/2023', vendor: 'Insurance Co.', status: 'Active' },
  { id: 2, assetCode: 'AST/0001', assetName: 'Batching Plant', serviceType: 'Loan', dueDate: '21/08/2024', lastServiceDate: '21/08/2023', vendor: 'Bank', status: 'Active' },
  { id: 3, assetCode: 'AST/0002', assetName: 'Car 40010', serviceType: 'Maintenance', dueDate: '15/05/2024', lastServiceDate: '15/11/2023', vendor: 'TATA Service Center', status: 'Scheduled' },
  { id: 4, assetCode: 'AST/0003', assetName: 'Car 20000', serviceType: 'Insurance', dueDate: '06/10/2024', lastServiceDate: '06/10/2023', vendor: 'Insurance Co.', status: 'Active' }
];

// Reports sub-pages data
export const stockReportData = [
  { id: 1, itemCode: 'ITEM001', itemName: 'Oil Filter', category: 'Spare Parts', currentStock: 0, minStock: 5, maxStock: 50, unit: 'PCS', location: 'Warehouse A', status: 'Low Stock' },
  { id: 2, itemCode: 'ITEM002', itemName: 'Batching Plant Oil Filter', category: 'Spare Parts', currentStock: -2, minStock: 3, maxStock: 30, unit: 'PCS', location: 'Warehouse A', status: 'Out of Stock' },
  { id: 3, itemCode: 'ITEM003', itemName: 'Pneumatic Valve', category: 'Spare Parts', currentStock: -1, minStock: 2, maxStock: 20, unit: 'PCS', location: 'Warehouse B', status: 'Out of Stock' },
  { id: 4, itemCode: 'ITEM004', itemName: 'Hydraulic Pump', category: 'Spare Parts', currentStock: 5, minStock: 3, maxStock: 15, unit: 'PCS', location: 'Warehouse A', status: 'In Stock' }
];

export const assetReportData = [
  { id: 1, assetCode: 'AST/0001', assetName: 'Batching Plant', category: 'Machinery', location: 'Delhi', purchaseValue: 3200000.00, currentValue: 2720000.00, status: 'Active' },
  { id: 2, assetCode: 'AST/0002', assetName: 'Car 40010', category: 'Vehicle', location: 'Pune', purchaseValue: 459723.00, currentValue: 367778.40, status: 'Active' },
  { id: 3, assetCode: 'AST/0003', assetName: 'Car 20000', category: 'Vehicle', location: 'Mumbai', purchaseValue: 1500000.00, currentValue: 1200000.00, status: 'Active' },
  { id: 4, assetCode: 'AST/0004', assetName: 'Excavator', category: 'Machinery', location: 'Bangalore', purchaseValue: 2850000.00, currentValue: 2422500.00, status: 'Active' }
];

export const depreciationReportData = [
  { id: 1, assetCode: 'AST/0001', assetName: 'Batching Plant', method: 'Straight Line', rate: 15.00, purchaseValue: 3200000.00, depreciation: 480000.00, currentValue: 2720000.00, fiscalYear: '2023-24' },
  { id: 2, assetCode: 'AST/0002', assetName: 'Car 40010', method: 'Straight Line', rate: 20.00, purchaseValue: 459723.00, depreciation: 91944.60, currentValue: 367778.40, fiscalYear: '2023-24' },
  { id: 3, assetCode: 'AST/0003', assetName: 'Car 20000', method: 'Straight Line', rate: 20.00, purchaseValue: 1500000.00, depreciation: 300000.00, currentValue: 1200000.00, fiscalYear: '2023-24' },
  { id: 4, assetCode: 'AST/0004', assetName: 'Excavator', method: 'Straight Line', rate: 15.00, purchaseValue: 2850000.00, depreciation: 427500.00, currentValue: 2422500.00, fiscalYear: '2023-24' }
];

export const peoplesReportData = [
  { id: 1, employeeCode: 'EMP001', name: 'Rajesh Kumar', department: 'Operations', designation: 'Manager', branch: 'Delhi', joinDate: '01/01/2020', status: 'Active' },
  { id: 2, employeeCode: 'EMP002', name: 'Priya Sharma', department: 'Sales & Marketing', designation: 'Executive', branch: 'Pune', joinDate: '15/06/2021', status: 'Active' },
  { id: 3, employeeCode: 'EMP003', name: 'Amit Patel', department: 'Procurement', designation: 'Officer', branch: 'Mumbai', joinDate: '10/03/2022', status: 'Active' },
  { id: 4, employeeCode: 'EMP004', name: 'Sneha Reddy', department: 'IT & Technology', designation: 'Developer', branch: 'Bangalore', joinDate: '20/08/2021', status: 'Active' },
  { id: 5, employeeCode: 'EMP005', name: 'Vikram Singh', department: 'Finance', designation: 'Manager', branch: 'Delhi', joinDate: '05/01/2019', status: 'Active' }
];

export const tradingPurchaseReportData = [
  { id: 1, invoiceNo: 'PUR-2024-001', date: '15/01/2024', vendor: 'ABC Construction Equipment', amount: 2500000.00, status: 'Paid' },
  { id: 2, invoiceNo: 'PUR-2024-002', date: '20/01/2024', vendor: 'Heavy Machinery Co.', amount: 850000.00, status: 'Pending' },
  { id: 3, invoiceNo: 'PUR-2024-003', date: '25/01/2024', vendor: 'Tech Solutions Ltd', amount: 125000.00, status: 'Paid' }
];

export const tradingSalesReportData = [
  { id: 1, invoiceNo: 'SAL-2024-001', date: '20/01/2024', customer: 'Dynamic Enterprise', amount: 55000.00, status: 'Paid' },
  { id: 2, invoiceNo: 'SAL-2024-002', date: '10/02/2024', customer: 'Tech Solutions Ltd', amount: 125000.00, status: 'Paid' },
  { id: 3, invoiceNo: 'SAL-2024-003', date: '15/02/2024', customer: 'BuildTech Solutions', amount: 75000.00, status: 'Pending' }
];

export const tradingInvoiceReportData = [
  { id: 1, invoiceNo: 'INV-2024-001', date: '15/01/2024', party: 'ABC Construction Equipment', type: 'Purchase', amount: 2500000.00, status: 'Paid' },
  { id: 2, invoiceNo: 'INV-2024-002', date: '20/01/2024', party: 'Dynamic Enterprise', type: 'Sale', amount: 55000.00, status: 'Paid' },
  { id: 3, invoiceNo: 'INV-2024-003', date: '25/01/2024', party: 'Heavy Machinery Co.', type: 'Purchase', amount: 850000.00, status: 'Pending' },
  { id: 4, invoiceNo: 'INV-2024-004', date: '10/02/2024', party: 'Tech Solutions Ltd', type: 'Sale', amount: 125000.00, status: 'Paid' }
];

// Tools sub-pages data
export const backupRestoreData = [
  { id: 1, name: 'Full Backup', type: 'Backup', date: '15/02/2024 10:30 AM', size: '2.5 GB', status: 'Completed' },
  { id: 2, name: 'Incremental Backup', type: 'Backup', date: '16/02/2024 10:30 AM', size: '150 MB', status: 'Completed' },
  { id: 3, name: 'Database Restore', type: 'Restore', date: '10/02/2024 02:00 PM', size: '2.5 GB', status: 'Completed' }
];

export const importExportData = [
  { id: 1, name: 'Import Customers', type: 'Import', date: '10/02/2024 02:15 PM', file: 'customers.xlsx', records: 50, status: 'Completed' },
  { id: 2, name: 'Export Assets', type: 'Export', date: '12/02/2024 11:00 AM', file: 'assets_export.xlsx', records: 25, status: 'Completed' },
  { id: 3, name: 'Import Products', type: 'Import', date: '14/02/2024 03:30 PM', file: 'products.csv', records: 100, status: 'Completed' }
];

export const settingsData = [
  { id: 1, category: 'General', setting: 'Company Name', value: 'MEKA Industries Ltd', status: 'Active' },
  { id: 2, category: 'General', setting: 'Default Currency', value: 'INR', status: 'Active' },
  { id: 3, category: 'Email', setting: 'SMTP Server', value: 'smtp.gmail.com', status: 'Active' },
  { id: 4, category: 'Backup', setting: 'Auto Backup', value: 'Enabled', status: 'Active' },
  { id: 5, category: 'Security', setting: 'Password Policy', value: 'Strong', status: 'Active' }
];

export const utilitiesData = [
  { id: 1, name: 'Database Cleanup', description: 'Clean up old and unused data', lastRun: '01/02/2024', status: 'Available' },
  { id: 2, name: 'Cache Clear', description: 'Clear system cache', lastRun: '15/02/2024', status: 'Available' },
  { id: 3, name: 'Log Viewer', description: 'View system logs', lastRun: 'N/A', status: 'Available' },
  { id: 4, name: 'System Health Check', description: 'Check system health status', lastRun: '16/02/2024', status: 'Available' }
];

// Tools sub-pages data
export const todayRateData = [
  { id: 1, itemName: 'Steel Rods', unit: 'MT', rate: 55000.00, effectiveDate: '16/02/2024', status: 'Active' },
  { id: 2, itemName: 'Cement', unit: 'Bag', rate: 350.00, effectiveDate: '16/02/2024', status: 'Active' },
  { id: 3, itemName: 'Sand', unit: 'Cubic Meter', rate: 1200.00, effectiveDate: '16/02/2024', status: 'Active' },
  { id: 4, itemName: 'Gravel', unit: 'Cubic Meter', rate: 1500.00, effectiveDate: '16/02/2024', status: 'Active' },
  { id: 5, itemName: 'Bitumen', unit: 'MT', rate: 45000.00, effectiveDate: '16/02/2024', status: 'Active' }
];

export const configurationData = [
  { id: 1, category: 'System', setting: 'Company Name', value: 'MEKA Industries Ltd', description: 'Main company name', editable: true },
  { id: 2, category: 'System', setting: 'Default Currency', value: 'INR', description: 'Default currency for transactions', editable: true },
  { id: 3, category: 'Email', setting: 'SMTP Server', value: 'smtp.gmail.com', description: 'Email server configuration', editable: true },
  { id: 4, category: 'Email', setting: 'SMTP Port', value: '587', description: 'Email server port', editable: true },
  { id: 5, category: 'Backup', setting: 'Auto Backup', value: 'Enabled', description: 'Automatic backup schedule', editable: true },
  { id: 6, category: 'Backup', setting: 'Backup Frequency', value: 'Daily', description: 'How often to backup', editable: true },
  { id: 7, category: 'Security', setting: 'Password Policy', value: 'Strong', description: 'Password requirements', editable: true },
  { id: 8, category: 'Security', setting: 'Session Timeout', value: '30 minutes', description: 'User session timeout', editable: true }
];

export const masterSettingData = [
  { id: 1, module: 'Organizations', setting: 'Auto Generate Code', value: 'Enabled', description: 'Automatically generate codes for new entries', editable: true },
  { id: 2, module: 'Organizations', setting: 'Code Prefix', value: 'ORG', description: 'Prefix for organization codes', editable: true },
  { id: 3, module: 'Master', setting: 'Auto Generate Code', value: 'Enabled', description: 'Automatically generate codes for master data', editable: true },
  { id: 4, module: 'Master', setting: 'Code Prefix', value: 'MST', description: 'Prefix for master data codes', editable: true },
  { id: 5, module: 'Assets', setting: 'Auto Generate Code', value: 'Enabled', description: 'Automatically generate asset codes', editable: true },
  { id: 6, module: 'Assets', setting: 'Code Prefix', value: 'AST', description: 'Prefix for asset codes', editable: true },
  { id: 7, module: 'Assets', setting: 'Depreciation Method', value: 'Straight Line', description: 'Default depreciation calculation method', editable: true },
  { id: 8, module: 'Trading', setting: 'Auto Generate Invoice', value: 'Enabled', description: 'Automatically generate invoice numbers', editable: true },
  { id: 9, module: 'Trading', setting: 'Invoice Prefix', value: 'INV', description: 'Prefix for invoice numbers', editable: true }
];

