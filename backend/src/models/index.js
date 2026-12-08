import { DataTypes, Op } from 'sequelize';
import sequelize from '../config/database.js';

// ============ RBAC ============
const Permission = sequelize.define('Permission', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  module: { type: DataTypes.STRING },
  description: { type: DataTypes.STRING },
  deletedAt: { type: DataTypes.DATE },
});

const Role = sequelize.define('Role', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, unique: true, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  description: { type: DataTypes.STRING },
  deletedAt: { type: DataTypes.DATE },
});

const RolePermission = sequelize.define('RolePermission', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  roleId: { type: DataTypes.INTEGER, allowNull: false },
  permissionId: { type: DataTypes.INTEGER, allowNull: false },
}, {
  indexes: [{ unique: true, fields: ['roleId', 'permissionId'] }],
});

// ============ MULTI-TENANT ============
const Company = sequelize.define('Company', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  logo: { type: DataTypes.STRING },
  contactEmail: { type: DataTypes.STRING },
  contactPhone: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  subscription: { type: DataTypes.ENUM('trial', 'basic', 'pro', 'enterprise'), defaultValue: 'basic' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  deletedAt: { type: DataTypes.DATE },
});

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  roleId: { type: DataTypes.INTEGER, allowNull: false },
  vesselId: { type: DataTypes.INTEGER },
  companyId: { type: DataTypes.INTEGER },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  lastLoginAt: { type: DataTypes.DATE },
  refreshToken: { type: DataTypes.STRING },
  refreshTokenExpiry: { type: DataTypes.DATE },
  deletedAt: { type: DataTypes.DATE },
});

const UserCompany = sequelize.define('UserCompany', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  isDefault: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  indexes: [{ unique: true, fields: ['userId', 'companyId'] }],
});

const RefreshToken = sequelize.define('RefreshToken', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  token: { type: DataTypes.STRING, unique: true, allowNull: false },
  expiresAt: { type: DataTypes.DATE, allowNull: false },
}, { updatedAt: false });

// ============ EQUIPMENT CLASSIFICATION ============
const EquipmentCategory = sequelize.define('EquipmentCategory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  companyId: { type: DataTypes.INTEGER },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  icon: { type: DataTypes.STRING },
  sortOrder: { type: DataTypes.INTEGER },
  deletedAt: { type: DataTypes.DATE },
});

const EquipmentType = sequelize.define('EquipmentType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  categoryId: { type: DataTypes.INTEGER, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  deletedAt: { type: DataTypes.DATE },
});

const EquipmentSubType = sequelize.define('EquipmentSubType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  equipmentTypeId: { type: DataTypes.INTEGER, allowNull: false },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  deletedAt: { type: DataTypes.DATE },
});

const Asset = sequelize.define('Asset', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  equipmentSubTypeId: { type: DataTypes.INTEGER },
  name: { type: DataTypes.STRING, allowNull: false },
  assetCode: { type: DataTypes.STRING, unique: true, allowNull: false },
  serialNumber: { type: DataTypes.STRING },
  manufacturer: { type: DataTypes.STRING },
  model: { type: DataTypes.STRING },
  buildYear: { type: DataTypes.INTEGER },
  capacity: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  imoNumber: { type: DataTypes.STRING },
  callSign: { type: DataTypes.STRING },
  flag: { type: DataTypes.STRING },
  grossTonnage: { type: DataTypes.DECIMAL(15, 2) },
  purchaseDate: { type: DataTypes.DATE },
  purchasePrice: { type: DataTypes.DECIMAL(15, 2) },
  currentValue: { type: DataTypes.DECIMAL(15, 2) },
  warrantyExpiry: { type: DataTypes.DATE },
  image: { type: DataTypes.STRING },
  responsiblePersonId: { type: DataTypes.INTEGER },
  metadata: { type: DataTypes.JSON },
  deletedAt: { type: DataTypes.DATE },
});

// ============ FLEET & VESSELS ============
const VesselType = sequelize.define('VesselType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  deletedAt: { type: DataTypes.DATE },
});

const Vessel = sequelize.define('Vessel', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  imoNumber: { type: DataTypes.STRING, unique: true },
  callSign: { type: DataTypes.STRING },
  flag: { type: DataTypes.STRING },
  vesselTypeId: { type: DataTypes.INTEGER },
  buildYear: { type: DataTypes.INTEGER },
  grossTonnage: { type: DataTypes.DECIMAL(15, 2) },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  companyId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  image: { type: DataTypes.STRING },
  responsiblePersonId: { type: DataTypes.INTEGER },
  deletedAt: { type: DataTypes.DATE },
});

const VesselCertificate = sequelize.define('VesselCertificate', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vesselId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  certNumber: { type: DataTypes.STRING },
  issueDate: { type: DataTypes.DATE },
  expiryDate: { type: DataTypes.DATE },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  deletedAt: { type: DataTypes.DATE },
});

// ============ DEPARTMENTS ============
const Department = sequelize.define('Department', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vesselId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  companyId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  deletedAt: { type: DataTypes.DATE },
});

// ============ EQUIPMENT REGISTRY ============
const ComponentType = sequelize.define('ComponentType', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  parentId: { type: DataTypes.INTEGER },
  deletedAt: { type: DataTypes.DATE },
});

const ComponentLocation = sequelize.define('ComponentLocation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  vesselId: { type: DataTypes.INTEGER },
  deletedAt: { type: DataTypes.DATE },
});

const Component = sequelize.define('Component', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vesselId: { type: DataTypes.INTEGER, allowNull: false },
  departmentId: { type: DataTypes.INTEGER },
  parentId: { type: DataTypes.INTEGER },
  componentTypeId: { type: DataTypes.INTEGER },
  locationId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, allowNull: false },
  manufacturer: { type: DataTypes.STRING },
  model: { type: DataTypes.STRING },
  serialNumber: { type: DataTypes.STRING },
  runningHours: { type: DataTypes.DECIMAL(12, 2) },
  healthScore: { type: DataTypes.DECIMAL(5, 2) },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  image: { type: DataTypes.STRING },
  responsiblePersonId: { type: DataTypes.INTEGER },
  metadata: { type: DataTypes.JSON },
  deletedAt: { type: DataTypes.DATE },
});

// ============ MAINTENANCE JOB LIBRARY ============
const MaintenanceJob = sequelize.define('MaintenanceJob', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  category: { type: DataTypes.STRING },
  estimatedHours: { type: DataTypes.DECIMAL(8, 2) },
  procedures: { type: DataTypes.TEXT },
}, { timestamps: false });

const JobProcedure = sequelize.define('JobProcedure', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  maintenanceJobId: { type: DataTypes.INTEGER, allowNull: false },
  stepOrder: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
});

const JobInterval = sequelize.define('JobInterval', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  maintenanceJobId: { type: DataTypes.INTEGER, allowNull: false },
  intervalType: { type: DataTypes.STRING, allowNull: false },
  intervalValue: { type: DataTypes.INTEGER, allowNull: false },
});

const JobTool = sequelize.define('JobTool', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  maintenanceJobId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
}, { updatedAt: false });

const JobSpare = sequelize.define('JobSpare', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  maintenanceJobId: { type: DataTypes.INTEGER, allowNull: false },
  sparePartId: { type: DataTypes.INTEGER },
  partName: { type: DataTypes.STRING },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
}, { updatedAt: false });

// ============ COMPONENT <-> MAINTENANCE JOB (Junction) ============
const ComponentMaintenanceJob = sequelize.define('ComponentMaintenanceJob', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  maintenanceJobId: { type: DataTypes.INTEGER, allowNull: false },
}, {
  updatedAt: false,
  indexes: [{ unique: true, fields: ['componentId', 'maintenanceJobId'] }],
});

// ============ MAINTENANCE SCHEDULING ============
const MaintenanceSchedule = sequelize.define('MaintenanceSchedule', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  maintenanceJobId: { type: DataTypes.INTEGER, allowNull: false },
  vesselId: { type: DataTypes.INTEGER, allowNull: false },
  assetId: { type: DataTypes.INTEGER },
  intervalType: { type: DataTypes.STRING, allowNull: false },
  intervalValue: { type: DataTypes.INTEGER, allowNull: false },
  lastDoneAt: { type: DataTypes.DATE },
  lastDoneHours: { type: DataTypes.DECIMAL(12, 2) },
  nextDueAt: { type: DataTypes.DATE },
  nextDueHours: { type: DataTypes.DECIMAL(12, 2) },
  isOverdue: { type: DataTypes.BOOLEAN, defaultValue: false },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  deletedAt: { type: DataTypes.DATE },
});

// ============ WORK ORDERS ============
const WorkOrder = sequelize.define('WorkOrder', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  woNumber: { type: DataTypes.STRING, unique: true, allowNull: false },
  vesselId: { type: DataTypes.INTEGER, allowNull: false },
  componentId: { type: DataTypes.INTEGER },
  maintenanceJobId: { type: DataTypes.INTEGER },
  maintenanceScheduleId: { type: DataTypes.INTEGER },
  assignedToId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  priority: { type: DataTypes.STRING, defaultValue: 'Normal' },
  status: { type: DataTypes.STRING, defaultValue: 'Pending' },
  jobInstructions: { type: DataTypes.TEXT },
  scheduledDate: { type: DataTypes.DATE },
  completedAt: { type: DataTypes.DATE },
  completionReport: { type: DataTypes.TEXT },
  maintenanceNotes: { type: DataTypes.TEXT },
  runningHoursAtCompletion: { type: DataTypes.DECIMAL(12, 2) },
  deletedAt: { type: DataTypes.DATE },
});

const WorkOrderTask = sequelize.define('WorkOrderTask', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  workOrderId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  completed: { type: DataTypes.BOOLEAN, defaultValue: false },
  sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
});

const WorkOrderAttachment = sequelize.define('WorkOrderAttachment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  workOrderId: { type: DataTypes.INTEGER, allowNull: false },
  fileName: { type: DataTypes.STRING, allowNull: false },
  filePath: { type: DataTypes.STRING, allowNull: false },
  fileType: { type: DataTypes.STRING },
  fileSize: { type: DataTypes.INTEGER },
}, { updatedAt: false });

// ============ MAINTENANCE HISTORY ============
const MaintenanceHistory = sequelize.define('MaintenanceHistory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  workOrderId: { type: DataTypes.INTEGER },
  performedById: { type: DataTypes.INTEGER },
  performedAt: { type: DataTypes.DATE, allowNull: false },
  runningHours: { type: DataTypes.DECIMAL(12, 2) },
  remarks: { type: DataTypes.TEXT },
  jobOutcome: { type: DataTypes.STRING },
});

const FailureLog = sequelize.define('FailureLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  failureType: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  occurredAt: { type: DataTypes.DATE, allowNull: false },
  resolvedAt: { type: DataTypes.DATE },
});

const BreakdownHistory = sequelize.define('BreakdownHistory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT },
  downtimeHours: { type: DataTypes.DECIMAL(12, 2) },
  occurredAt: { type: DataTypes.DATE, allowNull: false },
  resolvedAt: { type: DataTypes.DATE },
});

// ============ SPARE PARTS & INVENTORY ============
const Supplier = sequelize.define('Supplier', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING, unique: true },
  contact: { type: DataTypes.STRING },
  email: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING },
  address: { type: DataTypes.TEXT },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  companyId: { type: DataTypes.INTEGER },
  deletedAt: { type: DataTypes.DATE },
});

const SparePart = sequelize.define('SparePart', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  vesselId: { type: DataTypes.INTEGER },
  supplierId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  code: { type: DataTypes.STRING, allowNull: false },
  partNumber: { type: DataTypes.STRING },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING },
  unit: { type: DataTypes.STRING, defaultValue: 'PCS' },
  minStock: { type: DataTypes.INTEGER, defaultValue: 0 },
  currentStock: { type: DataTypes.INTEGER, defaultValue: 0 },
  location: { type: DataTypes.STRING },
  storageLocation: { type: DataTypes.STRING },
  isLowStock: { type: DataTypes.BOOLEAN, defaultValue: false },
  deletedAt: { type: DataTypes.DATE },
});

const SparePartComponent = sequelize.define('SparePartComponent', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sparePartId: { type: DataTypes.INTEGER, allowNull: false },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
}, {
  updatedAt: false,
  indexes: [{ unique: true, fields: ['sparePartId', 'componentId'] }],
});

const SparePartUsage = sequelize.define('SparePartUsage', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sparePartId: { type: DataTypes.INTEGER, allowNull: false },
  workOrderId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
}, { updatedAt: false });

const SpareTransaction = sequelize.define('SpareTransaction', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sparePartId: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  reference: { type: DataTypes.STRING },
  notes: { type: DataTypes.TEXT },
}, { updatedAt: false });

const SparePurchase = sequelize.define('SparePurchase', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sparePartId: { type: DataTypes.INTEGER, allowNull: false },
  supplierId: { type: DataTypes.INTEGER, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  unitPrice: { type: DataTypes.DECIMAL(15, 2) },
  orderDate: { type: DataTypes.DATE },
  receivedAt: { type: DataTypes.DATE },
});

// ============ DOCUMENTS ============
const Document = sequelize.define('Document', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  type: { type: DataTypes.STRING },
  filePath: { type: DataTypes.STRING, allowNull: false },
  entityType: { type: DataTypes.STRING },
  entityId: { type: DataTypes.INTEGER },
  companyId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  expiryDate: { type: DataTypes.DATE },
  reminderDaysBefore: { type: DataTypes.INTEGER, defaultValue: 30 },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  deletedAt: { type: DataTypes.DATE },
});

const EquipmentManual = sequelize.define('EquipmentManual', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  filePath: { type: DataTypes.STRING, allowNull: false },
  fileType: { type: DataTypes.STRING },
});

// ============ ALERTS & NOTIFICATIONS ============
const Alert = sequelize.define('Alert', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  type: { type: DataTypes.STRING, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  entityType: { type: DataTypes.STRING },
  entityId: { type: DataTypes.INTEGER },
  severity: { type: DataTypes.STRING, defaultValue: 'Medium' },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  companyId: { type: DataTypes.INTEGER },
  assetId: { type: DataTypes.INTEGER },
  alertRuleId: { type: DataTypes.INTEGER },
  status: { type: DataTypes.STRING, defaultValue: 'active' },
  acknowledgedById: { type: DataTypes.INTEGER },
  acknowledgedAt: { type: DataTypes.DATE },
  resolvedAt: { type: DataTypes.DATE },
}, { updatedAt: false });

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER },
  type: { type: DataTypes.STRING, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  link: { type: DataTypes.STRING },
  isRead: { type: DataTypes.BOOLEAN, defaultValue: false },
  companyId: { type: DataTypes.INTEGER },
  category: { type: DataTypes.STRING },
  priority: { type: DataTypes.STRING, defaultValue: 'medium' },
  actionUrl: { type: DataTypes.STRING },
  expiresAt: { type: DataTypes.DATE },
}, { updatedAt: false });

const EmailLog = sequelize.define('EmailLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  to: { type: DataTypes.STRING, allowNull: false },
  subject: { type: DataTypes.STRING, allowNull: false },
  body: { type: DataTypes.TEXT },
  status: { type: DataTypes.STRING, defaultValue: 'Sent' },
  sentAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { timestamps: false });

// ============ AI / SENSOR DATA ============
const AiSensorData = sequelize.define('AiSensorData', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  sensorType: { type: DataTypes.STRING, allowNull: false },
  value: { type: DataTypes.DECIMAL(15, 4) },
  unit: { type: DataTypes.STRING },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
}, { updatedAt: false });

const MachineHealthData = sequelize.define('MachineHealthData', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  healthScore: { type: DataTypes.DECIMAL(5, 2) },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
}, { updatedAt: false });

const VibrationData = sequelize.define('VibrationData', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  value: { type: DataTypes.DECIMAL(15, 4) },
  unit: { type: DataTypes.STRING, defaultValue: 'mm/s' },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
}, { updatedAt: false });

const TemperatureData = sequelize.define('TemperatureData', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  componentId: { type: DataTypes.INTEGER, allowNull: false },
  value: { type: DataTypes.DECIMAL(8, 2) },
  unit: { type: DataTypes.STRING, defaultValue: '°C' },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
}, { updatedAt: false });

// ============ AUDIT ============
const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER },
  action: { type: DataTypes.STRING, allowNull: false },
  entity: { type: DataTypes.STRING, allowNull: false },
  entityId: { type: DataTypes.INTEGER },
  oldValues: { type: DataTypes.JSON },
  newValues: { type: DataTypes.JSON },
  ipAddress: { type: DataTypes.STRING },
  userAgent: { type: DataTypes.STRING },
}, { updatedAt: false });

// ============ PHASE 2: IoT & TELEMATICS ============
const IoTDevice = sequelize.define('IoTDevice', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  deviceSerial: { type: DataTypes.STRING, unique: true, allowNull: false },
  deviceType: { type: DataTypes.STRING },
  manufacturer: { type: DataTypes.STRING },
  model: { type: DataTypes.STRING },
  installDate: { type: DataTypes.DATE },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  lastHeartbeat: { type: DataTypes.DATE },
  metadata: { type: DataTypes.JSON },
  deletedAt: { type: DataTypes.DATE },
});

const GPSData = sequelize.define('GPSData', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  iotDeviceId: { type: DataTypes.INTEGER },
  latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
  longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
  speed: { type: DataTypes.DECIMAL(8, 2) },
  heading: { type: DataTypes.DECIMAL(5, 2) },
  altitude: { type: DataTypes.DECIMAL(8, 2) },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
}, { updatedAt: false });

const FuelLog = sequelize.define('FuelLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  iotDeviceId: { type: DataTypes.INTEGER },
  type: { type: DataTypes.STRING, allowNull: false },
  quantity: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  unit: { type: DataTypes.STRING, defaultValue: 'liters' },
  fuelType: { type: DataTypes.STRING },
  meterReading: { type: DataTypes.DECIMAL(12, 2) },
  costPerUnit: { type: DataTypes.DECIMAL(10, 4) },
  totalCost: { type: DataTypes.DECIMAL(12, 2) },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
  notes: { type: DataTypes.TEXT },
}, { updatedAt: false });

const EngineHoursLog = sequelize.define('EngineHoursLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  componentId: { type: DataTypes.INTEGER },
  iotDeviceId: { type: DataTypes.INTEGER },
  previousReading: { type: DataTypes.DECIMAL(12, 2) },
  currentReading: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  operatingHours: { type: DataTypes.DECIMAL(8, 2) },
  idleHours: { type: DataTypes.DECIMAL(8, 2) },
  recordedAt: { type: DataTypes.DATE, allowNull: false },
  source: { type: DataTypes.STRING, defaultValue: 'manual' },
}, { updatedAt: false });

const AlertRule = sequelize.define('AlertRule', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  assetId: { type: DataTypes.INTEGER },
  name: { type: DataTypes.STRING, allowNull: false },
  ruleType: { type: DataTypes.STRING, allowNull: false },
  conditions: { type: DataTypes.JSON, allowNull: false },
  severity: { type: DataTypes.STRING, defaultValue: 'warning' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  notifyRoles: { type: DataTypes.JSON },
  notifyUserIds: { type: DataTypes.JSON },
  cooldownMinutes: { type: DataTypes.INTEGER, defaultValue: 60 },
  deletedAt: { type: DataTypes.DATE },
});

// Raw telemetry ingested from IoT devices via POST /api/iot/ingest.
// Accepts the device payload { connectionId, timestamp, data } as-is.
const IoTReading = sequelize.define('IoTReading', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  connectionId: { type: DataTypes.INTEGER, allowNull: false }, // device-reported connection/device id
  iotDeviceId: { type: DataTypes.INTEGER },   // resolved IoTDevice.id when connectionId matches one
  companyId: { type: DataTypes.INTEGER },      // resolved from the device, when known
  timestamp: { type: DataTypes.DATE },         // time reported by the device
  data: { type: DataTypes.TEXT },              // raw payload string (kept verbatim)
  dataJson: { type: DataTypes.JSON },          // parsed payload when `data` is valid JSON
  receivedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
  updatedAt: false,
  indexes: [{ fields: ['connectionId'] }, { fields: ['receivedAt'] }],
});

// ============ PHASE 3: OPERATIONS TRACKING ============
const Project = sequelize.define('Project', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  code: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  clientName: { type: DataTypes.STRING },
  location: { type: DataTypes.STRING },
  startDate: { type: DataTypes.DATE },
  endDate: { type: DataTypes.DATE },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  budget: { type: DataTypes.DECIMAL(15, 2) },
  metadata: { type: DataTypes.JSON },
  deletedAt: { type: DataTypes.DATE },
});

const AssetAllocation = sequelize.define('AssetAllocation', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  projectId: { type: DataTypes.INTEGER, allowNull: false },
  allocatedFrom: { type: DataTypes.DATE, allowNull: false },
  allocatedTo: { type: DataTypes.DATE },
  status: { type: DataTypes.STRING, defaultValue: 'allocated' },
  notes: { type: DataTypes.TEXT },
}, { updatedAt: false });

const OperatorAssignment = sequelize.define('OperatorAssignment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  projectId: { type: DataTypes.INTEGER },
  assignedFrom: { type: DataTypes.DATE, allowNull: false },
  assignedTo: { type: DataTypes.DATE },
  shiftType: { type: DataTypes.STRING, defaultValue: 'day' },
  status: { type: DataTypes.STRING, defaultValue: 'active' },
}, { updatedAt: false });

const UtilizationLog = sequelize.define('UtilizationLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  projectId: { type: DataTypes.INTEGER },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  operatingHours: { type: DataTypes.DECIMAL(8, 2) },
  idleHours: { type: DataTypes.DECIMAL(8, 2) },
  downHours: { type: DataTypes.DECIMAL(8, 2) },
  totalAvailableHours: { type: DataTypes.DECIMAL(8, 2), defaultValue: 24 },
  utilizationPercent: { type: DataTypes.DECIMAL(5, 2) },
  fuelConsumed: { type: DataTypes.DECIMAL(12, 2) },
  notes: { type: DataTypes.TEXT },
}, { updatedAt: false });

const DowntimeLog = sequelize.define('DowntimeLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  reason: { type: DataTypes.STRING, allowNull: false },
  startTime: { type: DataTypes.DATE, allowNull: false },
  endTime: { type: DataTypes.DATE },
  durationHours: { type: DataTypes.DECIMAL(8, 2) },
  notes: { type: DataTypes.TEXT },
  workOrderId: { type: DataTypes.INTEGER },
}, { updatedAt: false });

// ============ PHASE 4: DOCUMENT / COMPLIANCE ============
const AssetCertificate = sequelize.define('AssetCertificate', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  certNumber: { type: DataTypes.STRING },
  certType: { type: DataTypes.STRING },
  issuingAuthority: { type: DataTypes.STRING },
  issueDate: { type: DataTypes.DATE },
  expiryDate: { type: DataTypes.DATE },
  reminderDaysBefore: { type: DataTypes.INTEGER, defaultValue: 30 },
  status: { type: DataTypes.STRING, defaultValue: 'Active' },
  filePath: { type: DataTypes.STRING },
  fileType: { type: DataTypes.STRING },
  notes: { type: DataTypes.TEXT },
  deletedAt: { type: DataTypes.DATE },
});

const ComplianceChecklist = sequelize.define('ComplianceChecklist', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  companyId: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  applicableCategories: { type: DataTypes.JSON },
  frequency: { type: DataTypes.STRING, allowNull: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  deletedAt: { type: DataTypes.DATE },
});

const ComplianceChecklistItem = sequelize.define('ComplianceChecklistItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  checklistId: { type: DataTypes.INTEGER, allowNull: false },
  itemOrder: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  requiredDocumentType: { type: DataTypes.STRING },
  isMandatory: { type: DataTypes.BOOLEAN, defaultValue: true },
  deletedAt: { type: DataTypes.DATE },
});

const ComplianceRecord = sequelize.define('ComplianceRecord', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  assetId: { type: DataTypes.INTEGER, allowNull: false },
  checklistId: { type: DataTypes.INTEGER, allowNull: false },
  completedById: { type: DataTypes.INTEGER, allowNull: false },
  completedAt: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.STRING, allowNull: false },
  notes: { type: DataTypes.TEXT },
  nextDueDate: { type: DataTypes.DATE },
  deletedAt: { type: DataTypes.DATE },
});

// ================================================================
// ASSOCIATIONS
// ================================================================

// RBAC
Role.hasMany(User, { foreignKey: 'roleId' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

Role.hasMany(RolePermission, { foreignKey: 'roleId', as: 'rolePerms' });
RolePermission.belongsTo(Role, { foreignKey: 'roleId' });

Permission.hasMany(RolePermission, { foreignKey: 'permissionId' });
RolePermission.belongsTo(Permission, { foreignKey: 'permissionId', as: 'permission' });

// Company associations
Company.hasMany(User, { foreignKey: 'companyId' });
User.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

// Multi-company: User <-> Company (many-to-many)
User.belongsToMany(Company, { through: UserCompany, foreignKey: 'userId', as: 'companies' });
Company.belongsToMany(User, { through: UserCompany, foreignKey: 'companyId', as: 'companyUsers' });
UserCompany.belongsTo(User, { foreignKey: 'userId' });
UserCompany.belongsTo(Company, { foreignKey: 'companyId' });
User.hasMany(UserCompany, { foreignKey: 'userId', as: 'userCompanies' });
Company.hasMany(UserCompany, { foreignKey: 'companyId' });

Company.hasMany(Vessel, { foreignKey: 'companyId' });
Vessel.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });
Vessel.belongsTo(User, { foreignKey: 'responsiblePersonId', as: 'responsiblePerson' });

Company.hasMany(Asset, { foreignKey: 'companyId' });
Asset.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });
Asset.belongsTo(User, { foreignKey: 'responsiblePersonId', as: 'responsiblePerson' });

Company.hasMany(IoTDevice, { foreignKey: 'companyId' });
IoTDevice.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(FuelLog, { foreignKey: 'companyId' });
FuelLog.belongsTo(Company, { foreignKey: 'companyId' });

Company.hasMany(AlertRule, { foreignKey: 'companyId' });
AlertRule.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Project, { foreignKey: 'companyId' });
Project.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(DowntimeLog, { foreignKey: 'companyId' });
DowntimeLog.belongsTo(Company, { foreignKey: 'companyId' });

Company.hasMany(AssetCertificate, { foreignKey: 'companyId' });
AssetCertificate.belongsTo(Company, { foreignKey: 'companyId' });

Company.hasMany(ComplianceChecklist, { foreignKey: 'companyId' });
ComplianceChecklist.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Supplier, { foreignKey: 'companyId' });
Supplier.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Notification, { foreignKey: 'companyId' });
Notification.belongsTo(Company, { foreignKey: 'companyId' });

Company.hasMany(Alert, { foreignKey: 'companyId' });
Alert.belongsTo(Company, { foreignKey: 'companyId' });

Company.hasMany(EquipmentCategory, { foreignKey: 'companyId' });
EquipmentCategory.belongsTo(Company, { foreignKey: 'companyId' });

// Equipment Classification hierarchy
EquipmentCategory.hasMany(EquipmentType, { foreignKey: 'categoryId', as: 'types' });
EquipmentType.belongsTo(EquipmentCategory, { foreignKey: 'categoryId', as: 'category' });

EquipmentType.hasMany(EquipmentSubType, { foreignKey: 'equipmentTypeId', as: 'subTypes' });
EquipmentSubType.belongsTo(EquipmentType, { foreignKey: 'equipmentTypeId', as: 'equipmentType' });

EquipmentSubType.hasMany(Asset, { foreignKey: 'equipmentSubTypeId', as: 'assets' });
Asset.belongsTo(EquipmentSubType, { foreignKey: 'equipmentSubTypeId', as: 'equipmentSubType' });

// Asset associations
Asset.hasMany(Component, { foreignKey: 'assetId', as: 'components' });
Component.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });
Component.belongsTo(User, { foreignKey: 'responsiblePersonId', as: 'responsiblePerson' });

Asset.hasMany(IoTDevice, { foreignKey: 'assetId', as: 'iotDevices' });
IoTDevice.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

IoTDevice.hasMany(IoTReading, { foreignKey: 'iotDeviceId', as: 'readings' });
IoTReading.belongsTo(IoTDevice, { foreignKey: 'iotDeviceId', as: 'device' });

Asset.hasMany(GPSData, { foreignKey: 'assetId' });
GPSData.belongsTo(Asset, { foreignKey: 'assetId' });

Asset.hasMany(FuelLog, { foreignKey: 'assetId' });
FuelLog.belongsTo(Asset, { foreignKey: 'assetId' });

Asset.hasMany(EngineHoursLog, { foreignKey: 'assetId' });
EngineHoursLog.belongsTo(Asset, { foreignKey: 'assetId' });

Asset.hasMany(AssetAllocation, { foreignKey: 'assetId', as: 'allocations' });
AssetAllocation.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(OperatorAssignment, { foreignKey: 'assetId' });
OperatorAssignment.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(UtilizationLog, { foreignKey: 'assetId' });
UtilizationLog.belongsTo(Asset, { foreignKey: 'assetId' });

Asset.hasMany(DowntimeLog, { foreignKey: 'assetId' });
DowntimeLog.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(AssetCertificate, { foreignKey: 'assetId', as: 'certificates' });
AssetCertificate.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(ComplianceRecord, { foreignKey: 'assetId' });
ComplianceRecord.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(WorkOrder, { foreignKey: 'assetId' });
WorkOrder.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(MaintenanceSchedule, { foreignKey: 'assetId' });
MaintenanceSchedule.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

Asset.hasMany(SparePart, { foreignKey: 'assetId' });
SparePart.belongsTo(Asset, { foreignKey: 'assetId', as: 'asset' });

// IoTDevice -> GPSData
IoTDevice.hasMany(GPSData, { foreignKey: 'iotDeviceId' });
GPSData.belongsTo(IoTDevice, { foreignKey: 'iotDeviceId', as: 'iotDevice' });

// Project associations
Project.hasMany(AssetAllocation, { foreignKey: 'projectId', as: 'allocations' });
AssetAllocation.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Project.hasMany(OperatorAssignment, { foreignKey: 'projectId' });
OperatorAssignment.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

Project.hasMany(UtilizationLog, { foreignKey: 'projectId' });
UtilizationLog.belongsTo(Project, { foreignKey: 'projectId' });

// Compliance associations
ComplianceChecklist.hasMany(ComplianceChecklistItem, { foreignKey: 'checklistId', as: 'items' });
ComplianceChecklistItem.belongsTo(ComplianceChecklist, { foreignKey: 'checklistId', as: 'checklist' });

ComplianceChecklist.hasMany(ComplianceRecord, { foreignKey: 'checklistId', as: 'records' });
ComplianceRecord.belongsTo(ComplianceChecklist, { foreignKey: 'checklistId', as: 'checklist' });

ComplianceRecord.belongsTo(User, { foreignKey: 'completedById', as: 'completedBy' });

// AlertRule -> Alert
Alert.belongsTo(AlertRule, { foreignKey: 'alertRuleId', as: 'alertRule' });
AlertRule.hasMany(Alert, { foreignKey: 'alertRuleId' });

// OperatorAssignment -> User
OperatorAssignment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(OperatorAssignment, { foreignKey: 'userId' });

// Fleet (existing)
VesselType.hasMany(Vessel, { foreignKey: 'vesselTypeId' });
Vessel.belongsTo(VesselType, { foreignKey: 'vesselTypeId', as: 'vesselType' });

Vessel.hasMany(VesselCertificate, { foreignKey: 'vesselId', as: 'vesselCertificates' });
VesselCertificate.belongsTo(Vessel, { foreignKey: 'vesselId' });

Vessel.hasMany(Department, { foreignKey: 'vesselId', as: 'departments' });
Department.belongsTo(Vessel, { foreignKey: 'vesselId', as: 'vessel' });

Vessel.hasMany(Component, { foreignKey: 'vesselId' });
Component.belongsTo(Vessel, { foreignKey: 'vesselId', as: 'vessel' });

Vessel.hasMany(User, { foreignKey: 'vesselId' });
User.belongsTo(Vessel, { foreignKey: 'vesselId', as: 'vessel' });

Vessel.hasMany(WorkOrder, { foreignKey: 'vesselId' });
Vessel.hasMany(MaintenanceSchedule, { foreignKey: 'vesselId' });
Vessel.hasMany(SparePart, { foreignKey: 'vesselId' });

// Departments -> Components
Department.hasMany(Component, { foreignKey: 'departmentId', as: 'components' });
Component.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

// Component hierarchy
Component.hasMany(Component, { foreignKey: 'parentId', as: 'children' });
Component.belongsTo(Component, { foreignKey: 'parentId', as: 'parent' });

// Component type / location
ComponentType.hasMany(Component, { foreignKey: 'componentTypeId' });
Component.belongsTo(ComponentType, { foreignKey: 'componentTypeId', as: 'componentType' });

ComponentLocation.hasMany(Component, { foreignKey: 'locationId' });
Component.belongsTo(ComponentLocation, { foreignKey: 'locationId', as: 'location' });

// Component <-> MaintenanceJob (Many-to-Many via junction)
Component.hasMany(ComponentMaintenanceJob, { foreignKey: 'componentId', as: 'maintenanceJobs' });
ComponentMaintenanceJob.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });

MaintenanceJob.hasMany(ComponentMaintenanceJob, { foreignKey: 'maintenanceJobId', as: 'components' });
ComponentMaintenanceJob.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId', as: 'maintenanceJob' });

// Maintenance Job sub-tables
MaintenanceJob.hasMany(JobProcedure, { foreignKey: 'maintenanceJobId', onDelete: 'CASCADE' });
JobProcedure.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId' });

MaintenanceJob.hasMany(JobInterval, { foreignKey: 'maintenanceJobId', onDelete: 'CASCADE' });
JobInterval.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId' });

MaintenanceJob.hasMany(JobTool, { foreignKey: 'maintenanceJobId', onDelete: 'CASCADE' });
JobTool.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId' });

MaintenanceJob.hasMany(JobSpare, { foreignKey: 'maintenanceJobId', onDelete: 'CASCADE' });
JobSpare.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId' });

// Maintenance Schedules
MaintenanceSchedule.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
Component.hasMany(MaintenanceSchedule, { foreignKey: 'componentId' });

MaintenanceSchedule.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId', as: 'maintenanceJob' });
MaintenanceJob.hasMany(MaintenanceSchedule, { foreignKey: 'maintenanceJobId' });

MaintenanceSchedule.belongsTo(Vessel, { foreignKey: 'vesselId', as: 'vessel' });

MaintenanceSchedule.hasMany(WorkOrder, { foreignKey: 'maintenanceScheduleId' });

// Work Orders
WorkOrder.belongsTo(Vessel, { foreignKey: 'vesselId', as: 'vessel' });
WorkOrder.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
WorkOrder.belongsTo(MaintenanceJob, { foreignKey: 'maintenanceJobId', as: 'maintenanceJob' });
WorkOrder.belongsTo(MaintenanceSchedule, { foreignKey: 'maintenanceScheduleId', as: 'maintenanceSchedule' });
WorkOrder.belongsTo(User, { foreignKey: 'assignedToId', as: 'assignedTo' });

WorkOrder.hasMany(WorkOrderTask, { foreignKey: 'workOrderId', as: 'tasks', onDelete: 'CASCADE' });
WorkOrderTask.belongsTo(WorkOrder, { foreignKey: 'workOrderId' });

WorkOrder.hasMany(WorkOrderAttachment, { foreignKey: 'workOrderId', as: 'attachments', onDelete: 'CASCADE' });
WorkOrderAttachment.belongsTo(WorkOrder, { foreignKey: 'workOrderId' });

WorkOrder.hasMany(SparePartUsage, { foreignKey: 'workOrderId', as: 'sparePartUsages' });
WorkOrder.hasMany(MaintenanceHistory, { foreignKey: 'workOrderId' });

// Maintenance History
MaintenanceHistory.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
Component.hasMany(MaintenanceHistory, { foreignKey: 'componentId' });

MaintenanceHistory.belongsTo(WorkOrder, { foreignKey: 'workOrderId', as: 'workOrder' });
MaintenanceHistory.belongsTo(User, { foreignKey: 'performedById', as: 'performedBy' });

// Failure / Breakdown
FailureLog.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
Component.hasMany(FailureLog, { foreignKey: 'componentId' });

BreakdownHistory.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
Component.hasMany(BreakdownHistory, { foreignKey: 'componentId' });

// Spare Parts
SparePart.belongsTo(Vessel, { foreignKey: 'vesselId', as: 'vessel' });
SparePart.belongsTo(Supplier, { foreignKey: 'supplierId', as: 'supplier' });
Supplier.hasMany(SparePart, { foreignKey: 'supplierId' });

SparePart.hasMany(SparePartComponent, { foreignKey: 'sparePartId', as: 'componentLinks', onDelete: 'CASCADE' });
SparePartComponent.belongsTo(SparePart, { foreignKey: 'sparePartId' });
SparePartComponent.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
Component.hasMany(SparePartComponent, { foreignKey: 'componentId' });

SparePart.hasMany(SparePartUsage, { foreignKey: 'sparePartId', as: 'usages', onDelete: 'CASCADE' });
SparePartUsage.belongsTo(SparePart, { foreignKey: 'sparePartId', as: 'sparePart' });
SparePartUsage.belongsTo(WorkOrder, { foreignKey: 'workOrderId' });

SparePart.hasMany(SpareTransaction, { foreignKey: 'sparePartId', onDelete: 'CASCADE' });
SpareTransaction.belongsTo(SparePart, { foreignKey: 'sparePartId' });

SparePart.hasMany(SparePurchase, { foreignKey: 'sparePartId', onDelete: 'CASCADE' });
SparePurchase.belongsTo(SparePart, { foreignKey: 'sparePartId' });
SparePurchase.belongsTo(Supplier, { foreignKey: 'supplierId' });
Supplier.hasMany(SparePurchase, { foreignKey: 'supplierId' });

// Equipment Manual
EquipmentManual.belongsTo(Component, { foreignKey: 'componentId', as: 'component' });
Component.hasMany(EquipmentManual, { foreignKey: 'componentId' });

// Audit
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(AuditLog, { foreignKey: 'userId' });

// User -> WorkOrders, MaintenanceHistory
User.hasMany(WorkOrder, { foreignKey: 'assignedToId' });
User.hasMany(MaintenanceHistory, { foreignKey: 'performedById' });

// Vessel -> Asset
Vessel.belongsTo(Asset, { foreignKey: 'assetId', as: 'assetRef' });

// Department -> Asset
Department.belongsTo(Asset, { foreignKey: 'assetId', as: 'assetRef' });

export {
  sequelize,
  Op,
  Permission,
  Role,
  RolePermission,
  User,
  RefreshToken,
  Company,
  EquipmentCategory,
  EquipmentType,
  EquipmentSubType,
  Asset,
  VesselType,
  Vessel,
  VesselCertificate,
  Department,
  ComponentType,
  ComponentLocation,
  Component,
  MaintenanceJob,
  JobProcedure,
  JobInterval,
  JobTool,
  JobSpare,
  ComponentMaintenanceJob,
  MaintenanceSchedule,
  WorkOrder,
  WorkOrderTask,
  WorkOrderAttachment,
  MaintenanceHistory,
  FailureLog,
  BreakdownHistory,
  Supplier,
  SparePart,
  SparePartComponent,
  SparePartUsage,
  SpareTransaction,
  SparePurchase,
  Document,
  EquipmentManual,
  Alert,
  Notification,
  EmailLog,
  AiSensorData,
  MachineHealthData,
  VibrationData,
  TemperatureData,
  AuditLog,
  IoTDevice,
  IoTReading,
  GPSData,
  FuelLog,
  EngineHoursLog,
  AlertRule,
  Project,
  AssetAllocation,
  OperatorAssignment,
  UtilizationLog,
  DowntimeLog,
  AssetCertificate,
  ComplianceChecklist,
  ComplianceChecklistItem,
  ComplianceRecord,
  UserCompany,
};
