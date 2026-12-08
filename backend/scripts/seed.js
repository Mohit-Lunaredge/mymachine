/**
 * Enterprise Ship PMS - Seed Data (Sequelize)
 * RBAC, Fleet, Equipment Tree, Jobs, Spares, Users,
 * Multi-Tenant, Equipment Classification, Assets
 */
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import bcrypt from 'bcryptjs';
import sequelize from '../src/config/database.js';
import {
  Permission, Role, RolePermission, VesselType, ComponentType,
  Supplier, Vessel, Department, Component, MaintenanceJob,
  ComponentMaintenanceJob, User, SparePart, MaintenanceSchedule,
  Company, EquipmentCategory, EquipmentType, EquipmentSubType, Asset,
  IoTDevice, GPSData, FuelLog, EngineHoursLog, AlertRule,
  Project, AssetAllocation, OperatorAssignment, UtilizationLog, DowntimeLog,
  AssetCertificate, ComplianceChecklist, ComplianceChecklistItem, ComplianceRecord,
  Alert, Notification, Document, WorkOrder, MaintenanceHistory, UserCompany,
} from '../src/models/index.js';

const PERMISSIONS = [
  { code: 'CREATE_WORK_ORDERS', name: 'Create Work Orders', module: 'WorkOrders' },
  { code: 'COMPLETE_MAINTENANCE', name: 'Complete Maintenance', module: 'WorkOrders' },
  { code: 'ADD_EQUIPMENT', name: 'Add Equipment', module: 'Components' },
  { code: 'VIEW_REPORTS', name: 'View Reports', module: 'Reports' },
  { code: 'MANAGE_SPARE_PARTS', name: 'Manage Spare Parts', module: 'Spares' },
  { code: 'MANAGE_USERS', name: 'Manage Users', module: 'Users' },
  { code: 'MANAGE_VESSELS', name: 'Manage Vessels', module: 'Fleet' },
  { code: 'MANAGE_SCHEDULES', name: 'Manage Schedules', module: 'Schedules' },
  // New permissions
  { code: 'MANAGE_COMPANY', name: 'Manage Company', module: 'Company' },
  { code: 'MANAGE_CLASSIFICATION', name: 'Manage Classification', module: 'Classification' },
  { code: 'MANAGE_ASSETS', name: 'Manage Assets', module: 'Assets' },
  { code: 'MANAGE_IOT', name: 'Manage IoT Devices', module: 'IoT' },
  { code: 'MANAGE_PROJECTS', name: 'Manage Projects', module: 'Projects' },
  { code: 'MANAGE_COMPLIANCE', name: 'Manage Compliance', module: 'Compliance' },
];

const ROLES = [
  { code: 'SUPER_ADMIN', name: 'Super Admin', description: 'Full system access' },
  { code: 'ADMIN', name: 'Admin', description: 'Administrative access' },
  { code: 'FLEET_MANAGER', name: 'Fleet Manager', description: 'Fleet and vessel management' },
  { code: 'CHIEF_ENGINEER', name: 'Chief Engineer', description: 'Engine room and maintenance' },
  { code: 'DECK_OFFICER', name: 'Deck Officer', description: 'Deck operations' },
  { code: 'ELECTRICIAN', name: 'Electrician', description: 'Electrical systems' },
  { code: 'TECHNICIAN', name: 'Technician', description: 'Maintenance technician' },
  { code: 'MANAGER', name: 'Manager', description: 'Department manager' },
  { code: 'SUPERVISOR', name: 'Supervisor', description: 'Team supervisor' },
  { code: 'WORKER', name: 'Worker', description: 'Basic access' },
];

async function upsert(Model, where, data) {
  const existing = await Model.findOne({ where });
  if (existing) {
    await existing.update(data);
    return existing;
  }
  return Model.create({ ...where, ...data });
}

async function seedPermissions() {
  for (const p of PERMISSIONS) {
    await upsert(Permission, { code: p.code }, p);
  }
  console.log('  - Permissions seeded');
}

async function seedRoles() {
  const allPerms = await Permission.findAll();
  for (const r of ROLES) {
    const role = await upsert(Role, { code: r.code }, r);
    let permCodes = [];
    if (r.code === 'SUPER_ADMIN' || r.code === 'ADMIN') {
      permCodes = allPerms.map((p) => p.code);
    } else if (r.code === 'FLEET_MANAGER' || r.code === 'MANAGER') {
      permCodes = ['CREATE_WORK_ORDERS', 'COMPLETE_MAINTENANCE', 'ADD_EQUIPMENT', 'VIEW_REPORTS', 'MANAGE_SPARE_PARTS', 'MANAGE_VESSELS', 'MANAGE_SCHEDULES', 'MANAGE_ASSETS', 'MANAGE_PROJECTS', 'MANAGE_COMPLIANCE'];
    } else if (r.code === 'CHIEF_ENGINEER' || r.code === 'SUPERVISOR') {
      permCodes = ['CREATE_WORK_ORDERS', 'COMPLETE_MAINTENANCE', 'ADD_EQUIPMENT', 'VIEW_REPORTS', 'MANAGE_SPARE_PARTS', 'MANAGE_SCHEDULES', 'MANAGE_ASSETS'];
    } else {
      permCodes = ['CREATE_WORK_ORDERS', 'COMPLETE_MAINTENANCE', 'VIEW_REPORTS'];
    }
    for (const perm of allPerms.filter((p) => permCodes.includes(p.code))) {
      const existing = await RolePermission.findOne({ where: { roleId: role.id, permissionId: perm.id } });
      if (!existing) {
        await RolePermission.create({ roleId: role.id, permissionId: perm.id });
      }
    }
  }
  console.log('  - Roles and role-permissions seeded');
}

async function seedVesselTypes() {
  const types = [
    { code: 'BULK', name: 'Bulk Carrier' },
    { code: 'TANKER', name: 'Tanker' },
    { code: 'CONTAINER', name: 'Container Ship' },
    { code: 'GENERAL', name: 'General Cargo' },
  ];
  for (const t of types) {
    await upsert(VesselType, { code: t.code }, t);
  }
  console.log('  - Vessel types seeded');
}

async function seedComponentTypes() {
  const types = [
    { code: 'ENGINE', name: 'Engine' },
    { code: 'PUMP', name: 'Pump' },
    { code: 'GENERATOR', name: 'Generator' },
    { code: 'PURIFIER', name: 'Purifier' },
    { code: 'WINCH', name: 'Winch' },
    { code: 'COMPRESSOR', name: 'Compressor' },
    { code: 'BOILER', name: 'Boiler' },
    { code: 'MOTOR', name: 'Motor' },
    { code: 'VALVE', name: 'Valve' },
    { code: 'HEAT_EXCHANGER', name: 'Heat Exchanger' },
  ];
  for (const t of types) {
    await upsert(ComponentType, { code: t.code }, t);
  }
  console.log('  - Component types seeded');
}

async function seedSuppliers(companyId) {
  const suppliers = [
    { name: 'Marine Parts Inc', code: 'MPI', email: 'sales@marineparts.com', companyId },
    { name: 'Global Ship Supplies', code: 'GSS', email: 'orders@globalship.com', companyId },
    { name: 'Ocean Equipment Ltd', code: 'OEL', email: 'info@oceanequip.com', companyId },
  ];
  for (const s of suppliers) {
    await upsert(Supplier, { code: s.code }, s);
  }
  console.log('  - Suppliers seeded');
}

async function seedCompany() {
  const company = await upsert(Company, { code: 'DEFAULT' }, {
    name: 'Default Company',
    code: 'DEFAULT',
    contactEmail: 'admin@company.com',
    subscription: 'enterprise',
    isActive: true,
  });
  console.log('  - Default Company seeded');
  return company;
}

async function seedEquipmentClassification() {
  // 10 Equipment Categories
  const categories = [
    { code: 'MARINE', name: 'Marine', description: 'Marine vessels and watercraft', icon: 'ship', sortOrder: 1 },
    { code: 'CONSTRUCTION', name: 'Construction', description: 'Construction equipment and machinery', icon: 'hard-hat', sortOrder: 2 },
    { code: 'LIFTING', name: 'Lifting & Material Handling', description: 'Cranes, forklifts, hoists', icon: 'crane', sortOrder: 3 },
    { code: 'TRANSPORT', name: 'Transport & Logistics', description: 'Transport vehicles and logistics equipment', icon: 'truck', sortOrder: 4 },
    { code: 'INDUSTRIAL', name: 'Industrial & Support', description: 'Industrial support equipment', icon: 'factory', sortOrder: 5 },
    { code: 'MINING', name: 'Mining', description: 'Mining equipment and machinery', icon: 'mountain', sortOrder: 6 },
    { code: 'SURVEY', name: 'Survey & Geo', description: 'Survey and geotechnical equipment', icon: 'compass', sortOrder: 7 },
    { code: 'OIL_GAS', name: 'Oil & Gas', description: 'Oil and gas production equipment', icon: 'oil-can', sortOrder: 8 },
    { code: 'ELECTRICAL', name: 'Electrical & Mechanical Systems', description: 'Electrical and mechanical systems', icon: 'bolt', sortOrder: 9 },
    { code: 'SITE_INFRA', name: 'Site Infrastructure', description: 'Site infrastructure and facilities', icon: 'building', sortOrder: 10 },
  ];

  const createdCats = {};
  for (const c of categories) {
    createdCats[c.code] = await upsert(EquipmentCategory, { code: c.code }, c);
  }
  console.log('  - Equipment categories seeded');

  // Equipment Types per category (3-5 per category)
  const typesData = {
    MARINE: [
      { code: 'MARINE_VESSEL', name: 'Vessel' },
      { code: 'MARINE_BARGE', name: 'Barge' },
      { code: 'MARINE_TUG', name: 'Tugboat' },
      { code: 'MARINE_DREDGER', name: 'Dredger' },
      { code: 'MARINE_BOAT', name: 'Workboat' },
    ],
    CONSTRUCTION: [
      { code: 'CONST_EXCAVATOR', name: 'Excavator' },
      { code: 'CONST_BULLDOZER', name: 'Bulldozer' },
      { code: 'CONST_LOADER', name: 'Wheel Loader' },
      { code: 'CONST_GRADER', name: 'Motor Grader' },
      { code: 'CONST_ROLLER', name: 'Roller Compactor' },
    ],
    LIFTING: [
      { code: 'LIFT_CRANE_MOBILE', name: 'Mobile Crane' },
      { code: 'LIFT_CRANE_TOWER', name: 'Tower Crane' },
      { code: 'LIFT_FORKLIFT', name: 'Forklift' },
      { code: 'LIFT_HOIST', name: 'Hoist' },
    ],
    TRANSPORT: [
      { code: 'TRANS_TRUCK', name: 'Heavy Truck' },
      { code: 'TRANS_TRAILER', name: 'Trailer' },
      { code: 'TRANS_BUS', name: 'Personnel Bus' },
      { code: 'TRANS_PICKUP', name: 'Pickup Truck' },
    ],
    INDUSTRIAL: [
      { code: 'IND_GENERATOR', name: 'Power Generator' },
      { code: 'IND_COMPRESSOR', name: 'Air Compressor' },
      { code: 'IND_PUMP', name: 'Industrial Pump' },
      { code: 'IND_WELDING', name: 'Welding Machine' },
    ],
    MINING: [
      { code: 'MINE_DUMP_TRUCK', name: 'Mining Dump Truck' },
      { code: 'MINE_DRILL', name: 'Drilling Rig' },
      { code: 'MINE_CRUSHER', name: 'Rock Crusher' },
    ],
    SURVEY: [
      { code: 'SURV_GPS', name: 'GPS Survey Station' },
      { code: 'SURV_DRONE', name: 'Survey Drone' },
      { code: 'SURV_SONAR', name: 'Sonar Equipment' },
    ],
    OIL_GAS: [
      { code: 'OG_PLATFORM', name: 'Offshore Platform' },
      { code: 'OG_RIG', name: 'Drilling Rig' },
      { code: 'OG_PIPELINE', name: 'Pipeline System' },
      { code: 'OG_SEPARATOR', name: 'Separator' },
    ],
    ELECTRICAL: [
      { code: 'ELEC_TRANSFORMER', name: 'Transformer' },
      { code: 'ELEC_SWITCHGEAR', name: 'Switchgear' },
      { code: 'ELEC_UPS', name: 'UPS System' },
      { code: 'ELEC_MOTOR', name: 'Electric Motor' },
    ],
    SITE_INFRA: [
      { code: 'SITE_CAMP', name: 'Site Camp' },
      { code: 'SITE_WATER', name: 'Water Treatment' },
      { code: 'SITE_FUEL_STORAGE', name: 'Fuel Storage' },
    ],
  };

  const createdTypes = {};
  for (const [catCode, types] of Object.entries(typesData)) {
    const category = createdCats[catCode];
    for (const t of types) {
      createdTypes[t.code] = await upsert(EquipmentType, { code: t.code }, {
        ...t,
        categoryId: category.id,
      });
    }
  }
  console.log('  - Equipment types seeded');

  // Equipment SubTypes (2-3 per type for key types)
  const subTypesData = {
    MARINE_VESSEL: [
      { code: 'MARINE_BULK_CARRIER', name: 'Bulk Carrier' },
      { code: 'MARINE_TANKER', name: 'Tanker' },
      { code: 'MARINE_CONTAINER', name: 'Container Ship' },
    ],
    MARINE_TUG: [
      { code: 'MARINE_TUG_HARBOR', name: 'Harbor Tug' },
      { code: 'MARINE_TUG_OCEAN', name: 'Ocean-Going Tug' },
    ],
    MARINE_BARGE: [
      { code: 'MARINE_BARGE_FLAT', name: 'Flat Top Barge' },
      { code: 'MARINE_BARGE_CRANE', name: 'Crane Barge' },
    ],
    CONST_EXCAVATOR: [
      { code: 'CONST_EXC_TRACK', name: 'Tracked Excavator' },
      { code: 'CONST_EXC_WHEEL', name: 'Wheeled Excavator' },
      { code: 'CONST_EXC_MINI', name: 'Mini Excavator' },
    ],
    CONST_BULLDOZER: [
      { code: 'CONST_BULL_STD', name: 'Standard Bulldozer' },
      { code: 'CONST_BULL_SWAMP', name: 'Swamp Bulldozer' },
    ],
    CONST_LOADER: [
      { code: 'CONST_LOAD_FRONT', name: 'Front-End Loader' },
      { code: 'CONST_LOAD_SKID', name: 'Skid-Steer Loader' },
    ],
    LIFT_CRANE_MOBILE: [
      { code: 'LIFT_CRANE_RT', name: 'Rough Terrain Crane' },
      { code: 'LIFT_CRANE_AT', name: 'All Terrain Crane' },
      { code: 'LIFT_CRANE_CRAWLER', name: 'Crawler Crane' },
    ],
    LIFT_FORKLIFT: [
      { code: 'LIFT_FORK_STD', name: 'Standard Forklift' },
      { code: 'LIFT_FORK_REACH', name: 'Reach Forklift' },
    ],
    TRANS_TRUCK: [
      { code: 'TRANS_TRUCK_DUMP', name: 'Dump Truck' },
      { code: 'TRANS_TRUCK_FLAT', name: 'Flatbed Truck' },
      { code: 'TRANS_TRUCK_TANKER', name: 'Tanker Truck' },
    ],
    IND_GENERATOR: [
      { code: 'IND_GEN_DIESEL', name: 'Diesel Generator' },
      { code: 'IND_GEN_GAS', name: 'Gas Generator' },
    ],
    IND_COMPRESSOR: [
      { code: 'IND_COMP_SCREW', name: 'Screw Compressor' },
      { code: 'IND_COMP_RECIP', name: 'Reciprocating Compressor' },
    ],
    MINE_DUMP_TRUCK: [
      { code: 'MINE_DUMP_RIGID', name: 'Rigid Dump Truck' },
      { code: 'MINE_DUMP_ARTIC', name: 'Articulated Dump Truck' },
    ],
    MINE_DRILL: [
      { code: 'MINE_DRILL_ROTARY', name: 'Rotary Drill' },
      { code: 'MINE_DRILL_DTH', name: 'Down-the-Hole Drill' },
    ],
    OG_PLATFORM: [
      { code: 'OG_PLAT_FIXED', name: 'Fixed Platform' },
      { code: 'OG_PLAT_FLOAT', name: 'Floating Platform' },
    ],
    OG_RIG: [
      { code: 'OG_RIG_JACK', name: 'Jack-up Rig' },
      { code: 'OG_RIG_SEMI', name: 'Semi-submersible Rig' },
    ],
    ELEC_TRANSFORMER: [
      { code: 'ELEC_TRANS_POWER', name: 'Power Transformer' },
      { code: 'ELEC_TRANS_DIST', name: 'Distribution Transformer' },
    ],
    SITE_CAMP: [
      { code: 'SITE_CAMP_PERM', name: 'Permanent Camp' },
      { code: 'SITE_CAMP_TEMP', name: 'Temporary Camp' },
    ],
  };

  const createdSubTypes = {};
  for (const [typeCode, subTypes] of Object.entries(subTypesData)) {
    const eType = createdTypes[typeCode];
    if (!eType) continue;
    for (const st of subTypes) {
      createdSubTypes[st.code] = await upsert(EquipmentSubType, { code: st.code }, {
        ...st,
        equipmentTypeId: eType.id,
      });
    }
  }
  console.log('  - Equipment sub-types seeded');

  return { createdCats, createdTypes, createdSubTypes };
}

async function seedAssets(companyId, subTypes) {
  const assetDefs = [
    { name: 'MV Ocean Star', assetCode: 'AST-001', companyId, equipmentSubTypeId: subTypes['MARINE_BULK_CARRIER']?.id, serialNumber: 'SHIP-2015-001', manufacturer: 'Hyundai Heavy', model: 'Bulk 45K', buildYear: 2015, status: 'Active', imoNumber: '9123456', callSign: 'V7OS', flag: 'Marshall Islands', grossTonnage: 45000 },
    { name: 'CAT 320 Excavator', assetCode: 'AST-002', companyId, equipmentSubTypeId: subTypes['CONST_EXC_TRACK']?.id, serialNumber: 'CAT-320-2020-005', manufacturer: 'Caterpillar', model: '320 GC', buildYear: 2020, status: 'Active', purchasePrice: 250000 },
    { name: 'Liebherr LTM 1100', assetCode: 'AST-003', companyId, equipmentSubTypeId: subTypes['LIFT_CRANE_AT']?.id, serialNumber: 'LH-LTM-2019-012', manufacturer: 'Liebherr', model: 'LTM 1100-5.2', buildYear: 2019, status: 'Active', capacity: '100 tonnes', purchasePrice: 1500000 },
    { name: 'Volvo FH16 Truck', assetCode: 'AST-004', companyId, equipmentSubTypeId: subTypes['TRANS_TRUCK_FLAT']?.id, serialNumber: 'VOLVO-FH16-2021', manufacturer: 'Volvo', model: 'FH16 750', buildYear: 2021, status: 'Active', purchasePrice: 180000 },
    { name: 'Atlas Copco GA75', assetCode: 'AST-005', companyId, equipmentSubTypeId: subTypes['IND_COMP_SCREW']?.id, serialNumber: 'AC-GA75-2022', manufacturer: 'Atlas Copco', model: 'GA 75 VSD+', buildYear: 2022, status: 'Active', capacity: '75 kW', purchasePrice: 45000 },
    { name: 'CAT D8T Dozer', assetCode: 'AST-006', companyId, equipmentSubTypeId: subTypes['CONST_BULL_STD']?.id, serialNumber: 'CAT-D8T-2018', manufacturer: 'Caterpillar', model: 'D8T', buildYear: 2018, status: 'Active', purchasePrice: 600000 },
    { name: 'Harbor Tug Neptune', assetCode: 'AST-007', companyId, equipmentSubTypeId: subTypes['MARINE_TUG_HARBOR']?.id, serialNumber: 'TUG-NEP-2017', manufacturer: 'Damen', model: 'ASD 2810', buildYear: 2017, status: 'Active', imoNumber: '9234567', grossTonnage: 350 },
    { name: 'Cummins C1100 Generator', assetCode: 'AST-008', companyId, equipmentSubTypeId: subTypes['IND_GEN_DIESEL']?.id, serialNumber: 'CUM-C1100-2023', manufacturer: 'Cummins', model: 'C1100 D5', buildYear: 2023, status: 'Active', capacity: '1100 kVA', purchasePrice: 95000 },
    { name: 'Komatsu PC210 Excavator', assetCode: 'AST-009', companyId, equipmentSubTypeId: subTypes['CONST_EXC_TRACK']?.id, serialNumber: 'KOM-PC210-2021', manufacturer: 'Komatsu', model: 'PC210LC-11', buildYear: 2021, status: 'InMaintenance', purchasePrice: 220000 },
    { name: 'Jack-up Rig Alpha', assetCode: 'AST-010', companyId, equipmentSubTypeId: subTypes['OG_RIG_JACK']?.id, serialNumber: 'JUR-ALPHA-2016', manufacturer: 'Keppel', model: 'KFELS B Class', buildYear: 2016, status: 'Active', purchasePrice: 180000000 },
  ];

  const createdAssets = [];
  for (const a of assetDefs) {
    const asset = await upsert(Asset, { assetCode: a.assetCode }, a);
    createdAssets.push(asset);
  }
  console.log('  - Assets seeded');
  return createdAssets;
}

async function seed() {
  console.log('Seeding Enterprise Ship PMS...\n');

  await sequelize.authenticate();
  await sequelize.sync({ alter: true });

  // Seed Company first
  const company = await seedCompany();
  const companyId = company.id;

  await seedPermissions();
  await seedRoles();
  await seedVesselTypes();
  await seedComponentTypes();
  await seedSuppliers(companyId);

  // Seed Equipment Classification
  const { createdSubTypes } = await seedEquipmentClassification();

  // Seed Assets
  const assets = await seedAssets(companyId, createdSubTypes);

  const bulkType = await VesselType.findOne({ where: { code: 'BULK' } });
  let vessel = await Vessel.findOne({ where: { imoNumber: '9123456' } });
  if (!vessel) {
    vessel = await Vessel.create({
      name: 'MV Ocean Star',
      imoNumber: '9123456',
      callSign: 'V7OS',
      flag: 'Marshall Islands',
      vesselTypeId: bulkType?.id,
      buildYear: 2015,
      grossTonnage: 45000,
      status: 'Active',
      companyId,
      assetId: assets[0]?.id,
    });
  } else {
    await vessel.update({ companyId, assetId: assets[0]?.id });
  }
  console.log('  - Vessel seeded');

  const vesselId = vessel.id;

  const departments = [
    { name: 'Engine Room', code: 'ENG', vesselId, description: 'Main propulsion and machinery', companyId },
    { name: 'Deck Department', code: 'DECK', vesselId, description: 'Deck operations and navigation', companyId },
    { name: 'Electrical', code: 'ELEC', vesselId, description: 'Electrical systems and automation', companyId },
  ];

  let createdDepts = await Department.findAll({ where: { vesselId }, order: [['id', 'ASC']] });
  if (createdDepts.length === 0) {
    for (const d of departments) {
      const dept = await Department.create(d);
      createdDepts.push(dept);
    }
  } else {
    // Update existing departments with companyId
    for (const dept of createdDepts) {
      await dept.update({ companyId });
    }
  }
  const engDept = createdDepts[0];
  const deckDept = createdDepts[1];
  const elecDept = createdDepts[2];
  console.log('  - Departments seeded');

  const engineType = await ComponentType.findOne({ where: { code: 'ENGINE' } });
  const pumpType = await ComponentType.findOne({ where: { code: 'PUMP' } });
  const genType = await ComponentType.findOne({ where: { code: 'GENERATOR' } });
  const purifierType = await ComponentType.findOne({ where: { code: 'PURIFIER' } });
  const winchType = await ComponentType.findOne({ where: { code: 'WINCH' } });

  const componentDefs = [
    { vesselId, departmentId: engDept.id, parentIdx: null, name: 'Main Engine', code: 'ME-001', componentTypeId: engineType?.id, manufacturer: 'MAN', model: 'B&W 6S50MC', runningHours: 12500, assetId: assets[0]?.id },
    { vesselId, departmentId: engDept.id, parentIdx: null, name: 'Auxiliary Engine 1', code: 'AE-001', componentTypeId: engineType?.id, manufacturer: 'MAN', model: 'L23/30', runningHours: 8200, assetId: assets[0]?.id },
    { vesselId, departmentId: engDept.id, parentIdx: null, name: 'Fuel Oil Purifier', code: 'FOP-001', componentTypeId: purifierType?.id, manufacturer: 'Alfa Laval', model: 'S909', runningHours: 5600, assetId: assets[0]?.id },
    { vesselId, departmentId: engDept.id, parentIdx: 0, name: 'Fuel Pump', code: 'FOP-ME-001', componentTypeId: pumpType?.id, manufacturer: 'MAN', model: 'Fuel Injection Pump', runningHours: 12500, assetId: assets[0]?.id },
    { vesselId, departmentId: engDept.id, parentIdx: 0, name: 'Cylinder Unit', code: 'CYL-ME-001', manufacturer: 'MAN', model: 'Cylinder Unit', runningHours: 12500, assetId: assets[0]?.id },
    { vesselId, departmentId: engDept.id, parentIdx: 4, name: 'Piston', code: 'PIST-001', manufacturer: 'MAN', model: 'Piston Assembly', runningHours: 12500, assetId: assets[0]?.id },
    { vesselId, departmentId: engDept.id, parentIdx: 5, name: 'Piston Rings', code: 'PR-001', manufacturer: 'MAN', model: 'Piston Rings', runningHours: 12500, assetId: assets[0]?.id },
    { vesselId, departmentId: deckDept.id, parentIdx: null, name: 'Main Cargo Winch', code: 'MCW-001', componentTypeId: winchType?.id, manufacturer: 'MacGregor', model: 'Cargo Winch', runningHours: 3200, assetId: assets[0]?.id },
    { vesselId, departmentId: elecDept.id, parentIdx: null, name: 'Main Generator 1', code: 'MG-001', componentTypeId: genType?.id, manufacturer: 'ABB', model: 'AMG 1000', runningHours: 9500, assetId: assets[0]?.id },
    { vesselId, departmentId: elecDept.id, parentIdx: null, name: 'Emergency Generator', code: 'EG-001', componentTypeId: genType?.id, manufacturer: 'Caterpillar', model: 'C9', runningHours: 450, assetId: assets[0]?.id },
  ];

  let createdComps = await Component.findAll({ where: { vesselId }, order: [['id', 'ASC']] });
  if (createdComps.length === 0) {
    for (const c of componentDefs) {
      const { parentIdx, ...rest } = c;
      const created = await Component.create(rest);
      createdComps.push(created);
    }
  } else {
    // Update existing with assetId
    for (const comp of createdComps) {
      if (assets[0]) await comp.update({ assetId: assets[0].id });
    }
  }
  const compIds = createdComps.slice(0, 10).map((c) => c.id);
  if (createdComps.length === componentDefs.length) {
    for (let i = 0; i < componentDefs.length && i < compIds.length; i++) {
      const parentIdx = componentDefs[i].parentIdx;
      if (parentIdx !== null && parentIdx < compIds.length) {
        await Component.update({ parentId: compIds[parentIdx] }, { where: { id: compIds[i] } });
      }
    }
  }
  console.log('  - Components seeded');

  const maintenanceJobs = [
    { code: 'MJ-001', name: 'Oil Change - Main Engine', category: 'Preventive', estimatedHours: 4 },
    { code: 'MJ-002', name: 'Filter Replacement - Fuel Oil', category: 'Preventive', estimatedHours: 2 },
    { code: 'MJ-003', name: 'Piston Ring Inspection', category: 'Preventive', estimatedHours: 8 },
    { code: 'MJ-004', name: 'Cylinder Liner Measurement', category: 'Condition Based', estimatedHours: 6 },
    { code: 'MJ-005', name: 'Fuel Pump Calibration', category: 'Preventive', estimatedHours: 3 },
    { code: 'MJ-006', name: 'Purifier Bowl Cleaning', category: 'Preventive', estimatedHours: 2 },
    { code: 'MJ-007', name: 'Auxiliary Engine Overhaul', category: 'Preventive', estimatedHours: 24 },
    { code: 'MJ-008', name: 'Generator Bearing Inspection', category: 'Preventive', estimatedHours: 4 },
    { code: 'MJ-009', name: 'Cargo Winch Brake Adjustment', category: 'Preventive', estimatedHours: 2 },
    { code: 'MJ-010', name: 'Emergency Generator Test', category: 'Preventive', estimatedHours: 1 },
  ];

  const createdJobs = [];
  for (const j of maintenanceJobs) {
    const job = await upsert(MaintenanceJob, { code: j.code }, j);
    createdJobs.push(job);
  }
  console.log('  - Maintenance jobs seeded');

  for (let i = 0; i < Math.min(5, compIds.length); i++) {
    const existing = await ComponentMaintenanceJob.findOne({
      where: { componentId: compIds[i], maintenanceJobId: createdJobs[i].id },
    });
    if (!existing) {
      await ComponentMaintenanceJob.create({ componentId: compIds[i], maintenanceJobId: createdJobs[i].id });
    }
  }
  console.log('  - Component-job links seeded');

  const hash = await bcrypt.hash('admin123', 10);
  const superAdminRole = await Role.findOne({ where: { code: 'SUPER_ADMIN' } });
  const adminRole = await Role.findOne({ where: { code: 'ADMIN' } });
  const fleetManagerRole = await Role.findOne({ where: { code: 'FLEET_MANAGER' } });
  const chiefEngineerRole = await Role.findOne({ where: { code: 'CHIEF_ENGINEER' } });
  const supervisorRole = await Role.findOne({ where: { code: 'SUPERVISOR' } });
  const workerRole = await Role.findOne({ where: { code: 'WORKER' } });
  const managerRole = await Role.findOne({ where: { code: 'MANAGER' } });

  const users = [
    { email: 'superadmin@shippms.com', name: 'Super Admin', roleId: superAdminRole?.id, companyId: null },
    { email: 'admin@shippms.com', name: 'System Admin', roleId: adminRole?.id, companyId },
    { email: 'manager@shippms.com', name: 'John Manager', roleId: managerRole?.id, companyId },
    { email: 'fleet@shippms.com', name: 'Fleet Manager', roleId: fleetManagerRole?.id, companyId },
    { email: 'chief@shippms.com', name: 'Chief Engineer', roleId: chiefEngineerRole?.id, companyId },
    { email: 'supervisor@shippms.com', name: 'Jane Supervisor', roleId: supervisorRole?.id, companyId },
    { email: 'worker@shippms.com', name: 'Bob Worker', roleId: workerRole?.id, companyId },
  ].filter((u) => u.roleId);

  for (const u of users) {
    await upsert(User, { email: u.email }, { ...u, passwordHash: hash, vesselId, isActive: true });
  }
  console.log('  - Users seeded (password: admin123)');

  // Seed UserCompany junction entries
  const allSeededUsers = await User.findAll({ where: { deletedAt: null } });
  for (const u of allSeededUsers) {
    if (u.companyId) {
      await upsert(UserCompany, { userId: u.id, companyId: u.companyId }, { userId: u.id, companyId: u.companyId, isDefault: true });
    }
  }
  console.log('  - UserCompany mappings seeded');
  console.log('    superadmin@shippms.com (no company) | admin@shippms.com | fleet@shippms.com | chief@shippms.com');

  const supplier = await Supplier.findOne();
  const spareParts = [
    { vesselId, code: 'SP-001', name: 'Piston Rings Set', partNumber: 'PR-MAN-001', unit: 'SET', minStock: 2, currentStock: 5, location: 'Engine Store', supplierId: supplier?.id, assetId: assets[0]?.id },
    { vesselId, code: 'SP-002', name: 'Fuel Filter', partNumber: 'FF-AL-001', unit: 'PCS', minStock: 10, currentStock: 24, location: 'Engine Store', supplierId: supplier?.id, assetId: assets[0]?.id },
    { vesselId, code: 'SP-003', name: 'Lube Oil 40W', partNumber: 'LO-40W', unit: 'L', minStock: 500, currentStock: 200, location: 'Oil Store', supplierId: supplier?.id, assetId: assets[0]?.id },
    { vesselId, code: 'SP-004', name: 'Cylinder Liner', partNumber: 'CL-MAN-001', unit: 'PCS', minStock: 1, currentStock: 0, location: 'Engine Store', supplierId: supplier?.id, assetId: assets[0]?.id },
    { vesselId, code: 'SP-005', name: 'Fuel Pump Spare Parts Kit', partNumber: 'FP-KIT-001', unit: 'KIT', minStock: 1, currentStock: 2, location: 'Engine Store', supplierId: supplier?.id, assetId: assets[0]?.id },
  ];

  for (const s of spareParts) {
    const existing = await SparePart.findOne({ where: { code: s.code, vesselId: s.vesselId } });
    const data = { ...s, isLowStock: s.currentStock <= s.minStock };
    if (existing) {
      await existing.update(data);
    } else {
      await SparePart.create(data);
    }
  }
  console.log('  - Spare parts seeded');

  const scheduleData = [
    { componentId: compIds[0], maintenanceJobId: createdJobs[0].id, vesselId, intervalType: 'RUNNING_HOURS', intervalValue: 500, lastDoneHours: 12000, assetId: assets[0]?.id },
    { componentId: compIds[0], maintenanceJobId: createdJobs[2].id, vesselId, intervalType: 'RUNNING_HOURS', intervalValue: 8000, lastDoneHours: 12000, assetId: assets[0]?.id },
    { componentId: compIds[1], maintenanceJobId: createdJobs[6].id, vesselId, intervalType: 'RUNNING_HOURS', intervalValue: 10000, lastDoneHours: 8000, assetId: assets[0]?.id },
    { componentId: compIds[2], maintenanceJobId: createdJobs[5].id, vesselId, intervalType: 'DAYS', intervalValue: 30, lastDoneAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), assetId: assets[0]?.id },
    { componentId: compIds[8], maintenanceJobId: createdJobs[7].id, vesselId, intervalType: 'RUNNING_HOURS', intervalValue: 5000, lastDoneHours: 9000, assetId: assets[0]?.id },
  ];

  for (const s of scheduleData) {
    const component = await Component.findByPk(s.componentId);
    const lastDone = s.lastDoneHours ?? 0;
    const nextDueH = lastDone + s.intervalValue;
    const recalc =
      s.intervalType === 'RUNNING_HOURS'
        ? { nextDueHours: nextDueH, isOverdue: !!(component && Number(component.runningHours) >= nextDueH) }
        : { nextDueAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), isOverdue: false };
    const existing = await MaintenanceSchedule.findOne({
      where: { componentId: s.componentId, maintenanceJobId: s.maintenanceJobId, vesselId: s.vesselId },
    });
    if (!existing) {
      await MaintenanceSchedule.create({ ...s, lastDoneAt: s.lastDoneAt ?? null, ...recalc });
    } else {
      await existing.update({ assetId: s.assetId });
    }
  }
  console.log('  - Maintenance schedules seeded');

  // ============ SEED IoT DEVICES (10) ============
  const iotDevices = [
    { assetId: assets[0]?.id, companyId, deviceSerial: 'GPS-001-SHIP', deviceType: 'GPS', manufacturer: 'Teltonika', model: 'FMB920', status: 'Active' },
    { assetId: assets[1]?.id, companyId, deviceSerial: 'GPS-002-EXC', deviceType: 'GPS', manufacturer: 'Teltonika', model: 'FMB140', status: 'Active' },
    { assetId: assets[2]?.id, companyId, deviceSerial: 'GPS-003-CRANE', deviceType: 'GPS', manufacturer: 'CalAmp', model: 'LMU-3640', status: 'Active' },
    { assetId: assets[3]?.id, companyId, deviceSerial: 'GPS-004-TRUCK', deviceType: 'GPS', manufacturer: 'Teltonika', model: 'FMB920', status: 'Active' },
    { assetId: assets[0]?.id, companyId, deviceSerial: 'FUEL-001-SHIP', deviceType: 'FuelSensor', manufacturer: 'Aquametro', model: 'CONTOIL DFM', status: 'Active' },
    { assetId: assets[1]?.id, companyId, deviceSerial: 'FUEL-002-EXC', deviceType: 'FuelSensor', manufacturer: 'Technoton', model: 'DFM 100', status: 'Active' },
    { assetId: assets[0]?.id, companyId, deviceSerial: 'EH-001-SHIP', deviceType: 'EngineHours', manufacturer: 'Cummins', model: 'InPower', status: 'Active' },
    { assetId: assets[4]?.id, companyId, deviceSerial: 'GPS-005-COMP', deviceType: 'GPS', manufacturer: 'Queclink', model: 'GV300W', status: 'Active' },
    { assetId: assets[6]?.id, companyId, deviceSerial: 'GPS-006-TUG', deviceType: 'GPS', manufacturer: 'Teltonika', model: 'FMB920', status: 'Active' },
    { assetId: assets[5]?.id, companyId, deviceSerial: 'TEMP-001-DOZER', deviceType: 'Temperature', manufacturer: 'Omega', model: 'TX-93', status: 'Inactive' },
  ];
  const createdIoT = [];
  for (const d of iotDevices) {
    const dev = await upsert(IoTDevice, { deviceSerial: d.deviceSerial }, { ...d, lastHeartbeat: new Date() });
    createdIoT.push(dev);
  }
  console.log('  - IoT Devices seeded (10)');

  // ============ SEED GPS DATA (10) ============
  const now = new Date();
  const gpsDataEntries = [
    { assetId: assets[0]?.id, iotDeviceId: createdIoT[0]?.id, latitude: 25.276987, longitude: 55.296249, speed: 12.5, heading: 45, altitude: 0, recordedAt: new Date(now - 300000) },
    { assetId: assets[0]?.id, iotDeviceId: createdIoT[0]?.id, latitude: 25.280100, longitude: 55.300500, speed: 11.2, heading: 50, altitude: 0, recordedAt: new Date(now - 600000) },
    { assetId: assets[1]?.id, iotDeviceId: createdIoT[1]?.id, latitude: 25.197197, longitude: 55.274376, speed: 0, heading: 0, altitude: 15, recordedAt: new Date(now - 120000) },
    { assetId: assets[2]?.id, iotDeviceId: createdIoT[2]?.id, latitude: 25.080200, longitude: 55.145300, speed: 0, heading: 0, altitude: 8, recordedAt: new Date(now - 180000) },
    { assetId: assets[3]?.id, iotDeviceId: createdIoT[3]?.id, latitude: 25.112500, longitude: 55.198700, speed: 65.3, heading: 180, altitude: 22, recordedAt: new Date(now - 60000) },
    { assetId: assets[4]?.id, iotDeviceId: createdIoT[7]?.id, latitude: 25.063700, longitude: 55.132400, speed: 0, heading: 0, altitude: 5, recordedAt: new Date(now - 240000) },
    { assetId: assets[6]?.id, iotDeviceId: createdIoT[8]?.id, latitude: 25.265800, longitude: 55.290100, speed: 8.7, heading: 270, altitude: 0, recordedAt: new Date(now - 90000) },
    { assetId: assets[0]?.id, iotDeviceId: createdIoT[0]?.id, latitude: 25.285300, longitude: 55.310200, speed: 10.1, heading: 55, altitude: 0, recordedAt: new Date(now - 900000) },
    { assetId: assets[1]?.id, iotDeviceId: createdIoT[1]?.id, latitude: 25.195000, longitude: 55.272000, speed: 3.2, heading: 90, altitude: 14, recordedAt: new Date(now - 1800000) },
    { assetId: assets[3]?.id, iotDeviceId: createdIoT[3]?.id, latitude: 25.130000, longitude: 55.210000, speed: 72.1, heading: 175, altitude: 25, recordedAt: new Date(now - 1200000) },
  ];
  for (const g of gpsDataEntries) {
    await GPSData.create(g);
  }
  console.log('  - GPS Data seeded (10)');

  // ============ SEED FUEL LOGS (10) ============
  const fuelLogs = [
    { assetId: assets[0]?.id, companyId, type: 'consumption', quantity: 1250.50, unit: 'liters', fuelType: 'HFO', meterReading: 85000, costPerUnit: 0.45, totalCost: 562.73, recordedAt: new Date(now - 86400000) },
    { assetId: assets[0]?.id, companyId, type: 'refuel', quantity: 15000, unit: 'liters', fuelType: 'HFO', meterReading: 86250, costPerUnit: 0.45, totalCost: 6750, recordedAt: new Date(now - 172800000) },
    { assetId: assets[1]?.id, companyId, type: 'consumption', quantity: 180.25, unit: 'liters', fuelType: 'Diesel', meterReading: 4500, costPerUnit: 1.15, totalCost: 207.29, recordedAt: new Date(now - 86400000) },
    { assetId: assets[2]?.id, companyId, type: 'consumption', quantity: 95.00, unit: 'liters', fuelType: 'Diesel', meterReading: 2200, costPerUnit: 1.15, totalCost: 109.25, recordedAt: new Date(now - 86400000) },
    { assetId: assets[3]?.id, companyId, type: 'consumption', quantity: 320.75, unit: 'liters', fuelType: 'Diesel', meterReading: 12500, costPerUnit: 1.10, totalCost: 352.83, recordedAt: new Date(now - 86400000) },
    { assetId: assets[3]?.id, companyId, type: 'refuel', quantity: 500, unit: 'liters', fuelType: 'Diesel', meterReading: 12820, costPerUnit: 1.10, totalCost: 550, recordedAt: new Date(now - 259200000) },
    { assetId: assets[5]?.id, companyId, type: 'consumption', quantity: 450.00, unit: 'liters', fuelType: 'Diesel', meterReading: 8900, costPerUnit: 1.12, totalCost: 504, recordedAt: new Date(now - 86400000) },
    { assetId: assets[6]?.id, companyId, type: 'consumption', quantity: 800.00, unit: 'liters', fuelType: 'MGO', meterReading: 6200, costPerUnit: 0.85, totalCost: 680, recordedAt: new Date(now - 86400000) },
    { assetId: assets[7]?.id, companyId, type: 'consumption', quantity: 210.50, unit: 'liters', fuelType: 'Diesel', meterReading: 3100, costPerUnit: 1.15, totalCost: 242.08, recordedAt: new Date(now - 86400000) },
    { assetId: assets[8]?.id, companyId, type: 'refuel', quantity: 400, unit: 'liters', fuelType: 'Diesel', meterReading: 5600, costPerUnit: 1.10, totalCost: 440, recordedAt: new Date(now - 345600000) },
  ];
  for (const f of fuelLogs) {
    await FuelLog.create(f);
  }
  console.log('  - Fuel Logs seeded (10)');

  // ============ SEED ENGINE HOURS LOGS (10) ============
  const engineHoursLogs = [
    { assetId: assets[0]?.id, componentId: compIds[0], previousReading: 12400, currentReading: 12500, operatingHours: 100, idleHours: 15, recordedAt: new Date(now - 86400000), source: 'manual' },
    { assetId: assets[0]?.id, componentId: compIds[1], previousReading: 8100, currentReading: 8200, operatingHours: 100, idleHours: 20, recordedAt: new Date(now - 86400000), source: 'manual' },
    { assetId: assets[1]?.id, previousReading: 3200, currentReading: 3280, operatingHours: 80, idleHours: 10, recordedAt: new Date(now - 86400000), source: 'iot' },
    { assetId: assets[2]?.id, previousReading: 1500, currentReading: 1560, operatingHours: 60, idleHours: 25, recordedAt: new Date(now - 86400000), source: 'iot' },
    { assetId: assets[3]?.id, previousReading: 45000, currentReading: 45300, operatingHours: 300, idleHours: 40, recordedAt: new Date(now - 86400000), source: 'iot' },
    { assetId: assets[5]?.id, previousReading: 6800, currentReading: 6890, operatingHours: 90, idleHours: 12, recordedAt: new Date(now - 86400000), source: 'manual' },
    { assetId: assets[6]?.id, previousReading: 4100, currentReading: 4200, operatingHours: 100, idleHours: 30, recordedAt: new Date(now - 86400000), source: 'manual' },
    { assetId: assets[7]?.id, previousReading: 2900, currentReading: 2950, operatingHours: 50, idleHours: 8, recordedAt: new Date(now - 86400000), source: 'iot' },
    { assetId: assets[8]?.id, previousReading: 5400, currentReading: 5500, operatingHours: 100, idleHours: 18, recordedAt: new Date(now - 172800000), source: 'manual' },
    { assetId: assets[9]?.id, previousReading: 18000, currentReading: 18200, operatingHours: 200, idleHours: 50, recordedAt: new Date(now - 86400000), source: 'manual' },
  ];
  for (const e of engineHoursLogs) {
    await EngineHoursLog.create(e);
  }
  console.log('  - Engine Hours Logs seeded (10)');

  // ============ SEED ALERT RULES (10) ============
  const alertRules = [
    { companyId, name: 'High Speed Alert', ruleType: 'speed', conditions: { threshold: 80, operator: '>', unit: 'km/h' }, severity: 'warning', isActive: true, cooldownMinutes: 30 },
    { companyId, name: 'Fuel Anomaly Detection', ruleType: 'fuel_anomaly', conditions: { threshold: 50, operator: '>', unit: 'percent_deviation' }, severity: 'critical', isActive: true, cooldownMinutes: 60 },
    { companyId, assetId: assets[0]?.id, name: 'Ship Engine Overheat', ruleType: 'temperature', conditions: { threshold: 95, operator: '>', unit: 'celsius' }, severity: 'critical', isActive: true, cooldownMinutes: 15 },
    { companyId, name: 'Excessive Idle Time', ruleType: 'idle_time', conditions: { threshold: 4, operator: '>', unit: 'hours' }, severity: 'info', isActive: true, cooldownMinutes: 120 },
    { companyId, name: 'High Vibration Alert', ruleType: 'vibration', conditions: { threshold: 10, operator: '>', unit: 'mm/s' }, severity: 'warning', isActive: true, cooldownMinutes: 30 },
    { companyId, assetId: assets[1]?.id, name: 'Excavator Engine Hours Limit', ruleType: 'engine_hours', conditions: { threshold: 5000, operator: '>', unit: 'hours' }, severity: 'warning', isActive: true, cooldownMinutes: 1440 },
    { companyId, name: 'Geofence - Port Area', ruleType: 'geofence', conditions: { lat: 25.276, lng: 55.296, radius: 5, unit: 'km', type: 'exit' }, severity: 'warning', isActive: true, cooldownMinutes: 60 },
    { companyId, name: 'Overuse Alert', ruleType: 'overuse', conditions: { threshold: 16, operator: '>', unit: 'hours_per_day' }, severity: 'warning', isActive: true, cooldownMinutes: 1440 },
    { companyId, assetId: assets[3]?.id, name: 'Truck Speed Limit', ruleType: 'speed', conditions: { threshold: 100, operator: '>', unit: 'km/h' }, severity: 'critical', isActive: true, cooldownMinutes: 15 },
    { companyId, name: 'Temperature Warning', ruleType: 'temperature', conditions: { threshold: 80, operator: '>', unit: 'celsius' }, severity: 'info', isActive: false, cooldownMinutes: 60 },
  ];
  for (const r of alertRules) {
    await upsert(AlertRule, { name: r.name, companyId: r.companyId }, r);
  }
  console.log('  - Alert Rules seeded (10)');

  // ============ SEED PROJECTS (10) ============
  const projects = [
    { companyId, name: 'Dubai Marina Dredging', code: 'PRJ-001', clientName: 'Dubai Maritime Authority', location: 'Dubai Marina', startDate: new Date('2025-01-15'), endDate: new Date('2025-12-31'), status: 'Active', budget: 5000000 },
    { companyId, name: 'Port Rashid Expansion', code: 'PRJ-002', clientName: 'DP World', location: 'Port Rashid, Dubai', startDate: new Date('2025-03-01'), endDate: new Date('2026-06-30'), status: 'Active', budget: 12000000 },
    { companyId, name: 'Jebel Ali Construction Phase 4', code: 'PRJ-003', clientName: 'Nakheel', location: 'Jebel Ali', startDate: new Date('2024-06-01'), endDate: new Date('2025-12-31'), status: 'Active', budget: 8500000 },
    { companyId, name: 'Abu Dhabi Oil Field Support', code: 'PRJ-004', clientName: 'ADNOC', location: 'Abu Dhabi Offshore', startDate: new Date('2025-02-01'), endDate: new Date('2025-08-31'), status: 'Active', budget: 3200000 },
    { companyId, name: 'Sharjah Port Maintenance', code: 'PRJ-005', clientName: 'Sharjah Port Authority', location: 'Sharjah', startDate: new Date('2025-04-01'), endDate: new Date('2025-09-30'), status: 'Active', budget: 1800000 },
    { companyId, name: 'RAK Mining Operation', code: 'PRJ-006', clientName: 'RAK Minerals', location: 'Ras Al Khaimah', startDate: new Date('2024-01-01'), endDate: new Date('2025-06-30'), status: 'Active', budget: 4200000 },
    { companyId, name: 'Fujairah Pipeline Project', code: 'PRJ-007', clientName: 'ENOC', location: 'Fujairah', startDate: new Date('2024-09-01'), endDate: new Date('2025-03-31'), status: 'Completed', budget: 2100000 },
    { companyId, name: 'Al Ain Road Construction', code: 'PRJ-008', clientName: 'Al Ain Municipality', location: 'Al Ain', startDate: new Date('2025-05-01'), endDate: new Date('2026-03-31'), status: 'Active', budget: 6500000 },
    { companyId, name: 'Dubai Creek Harbor', code: 'PRJ-009', clientName: 'Emaar', location: 'Dubai Creek', startDate: new Date('2023-06-01'), endDate: new Date('2024-12-31'), status: 'Completed', budget: 15000000 },
    { companyId, name: 'Offshore Survey Campaign', code: 'PRJ-010', clientName: 'TotalEnergies', location: 'Arabian Gulf', startDate: new Date('2025-06-15'), endDate: new Date('2025-12-15'), status: 'OnHold', budget: 900000 },
  ];
  const createdProjects = [];
  for (const p of projects) {
    const proj = await upsert(Project, { code: p.code }, p);
    createdProjects.push(proj);
  }
  console.log('  - Projects seeded (10)');

  // ============ SEED ASSET ALLOCATIONS (10) ============
  const allocations = [
    { assetId: assets[0]?.id, projectId: createdProjects[0]?.id, allocatedFrom: new Date('2025-01-15'), allocatedTo: new Date('2025-06-30'), status: 'allocated' },
    { assetId: assets[1]?.id, projectId: createdProjects[2]?.id, allocatedFrom: new Date('2025-01-01'), allocatedTo: new Date('2025-12-31'), status: 'allocated' },
    { assetId: assets[2]?.id, projectId: createdProjects[1]?.id, allocatedFrom: new Date('2025-03-01'), allocatedTo: new Date('2025-09-30'), status: 'allocated' },
    { assetId: assets[3]?.id, projectId: createdProjects[2]?.id, allocatedFrom: new Date('2025-02-01'), allocatedTo: new Date('2025-08-31'), status: 'allocated' },
    { assetId: assets[5]?.id, projectId: createdProjects[5]?.id, allocatedFrom: new Date('2024-06-01'), allocatedTo: new Date('2025-06-30'), status: 'allocated' },
    { assetId: assets[6]?.id, projectId: createdProjects[0]?.id, allocatedFrom: new Date('2025-01-15'), allocatedTo: new Date('2025-12-31'), status: 'allocated' },
    { assetId: assets[7]?.id, projectId: createdProjects[3]?.id, allocatedFrom: new Date('2025-02-01'), allocatedTo: new Date('2025-08-31'), status: 'allocated' },
    { assetId: assets[4]?.id, projectId: createdProjects[7]?.id, allocatedFrom: new Date('2025-05-01'), allocatedTo: new Date('2026-03-31'), status: 'allocated' },
    { assetId: assets[8]?.id, projectId: createdProjects[6]?.id, allocatedFrom: new Date('2024-09-01'), allocatedTo: new Date('2025-03-31'), status: 'released', notes: 'Project completed' },
    { assetId: assets[9]?.id, projectId: createdProjects[3]?.id, allocatedFrom: new Date('2025-02-15'), allocatedTo: new Date('2025-08-31'), status: 'allocated' },
  ];
  for (const a of allocations) {
    await AssetAllocation.create(a);
  }
  console.log('  - Asset Allocations seeded (10)');

  // ============ SEED OPERATOR ASSIGNMENTS (10) ============
  const allUsers = await User.findAll({ where: { isActive: true }, order: [['id', 'ASC']] });
  const opUsers = allUsers.slice(2); // skip superadmin & admin
  const assignments = [
    { userId: opUsers[0]?.id, assetId: assets[0]?.id, projectId: createdProjects[0]?.id, shiftType: 'day', assignedFrom: new Date('2025-01-15'), assignedTo: new Date('2025-06-30'), status: 'active' },
    { userId: opUsers[1]?.id, assetId: assets[0]?.id, projectId: createdProjects[0]?.id, shiftType: 'night', assignedFrom: new Date('2025-01-15'), assignedTo: new Date('2025-06-30'), status: 'active' },
    { userId: opUsers[2]?.id, assetId: assets[1]?.id, projectId: createdProjects[2]?.id, shiftType: 'day', assignedFrom: new Date('2025-01-01'), assignedTo: new Date('2025-12-31'), status: 'active' },
    { userId: opUsers[3]?.id, assetId: assets[2]?.id, projectId: createdProjects[1]?.id, shiftType: 'day', assignedFrom: new Date('2025-03-01'), assignedTo: new Date('2025-09-30'), status: 'active' },
    { userId: opUsers[4]?.id, assetId: assets[3]?.id, projectId: createdProjects[2]?.id, shiftType: 'rotating', assignedFrom: new Date('2025-02-01'), assignedTo: new Date('2025-08-31'), status: 'active' },
    { userId: opUsers[0]?.id, assetId: assets[5]?.id, projectId: createdProjects[5]?.id, shiftType: 'day', assignedFrom: new Date('2024-06-01'), assignedTo: new Date('2025-01-31'), status: 'completed' },
    { userId: opUsers[1]?.id, assetId: assets[6]?.id, projectId: createdProjects[0]?.id, shiftType: 'day', assignedFrom: new Date('2025-01-15'), assignedTo: new Date('2025-12-31'), status: 'active' },
    { userId: opUsers[2]?.id, assetId: assets[7]?.id, projectId: createdProjects[3]?.id, shiftType: 'night', assignedFrom: new Date('2025-02-01'), assignedTo: new Date('2025-08-31'), status: 'active' },
    { userId: opUsers[3]?.id, assetId: assets[4]?.id, projectId: createdProjects[7]?.id, shiftType: 'day', assignedFrom: new Date('2025-05-01'), assignedTo: new Date('2026-03-31'), status: 'active' },
    { userId: opUsers[4]?.id, assetId: assets[9]?.id, projectId: createdProjects[3]?.id, shiftType: 'rotating', assignedFrom: new Date('2025-02-15'), assignedTo: new Date('2025-08-31'), status: 'active' },
  ];
  for (const a of assignments) {
    if (a.userId) await OperatorAssignment.create(a);
  }
  console.log('  - Operator Assignments seeded (10)');

  // ============ SEED UTILIZATION LOGS (10 - last 10 days for asset[0]) ============
  for (let i = 0; i < 10; i++) {
    const date = new Date(now - (i + 1) * 86400000);
    const opHrs = Math.round((14 + Math.random() * 8) * 100) / 100;
    const idleHrs = Math.round((1 + Math.random() * 3) * 100) / 100;
    const downHrs = Math.round((24 - opHrs - idleHrs) * 100) / 100;
    await UtilizationLog.create({
      assetId: assets[i < 5 ? 0 : i - 4]?.id,
      projectId: createdProjects[0]?.id,
      date: date.toISOString().split('T')[0],
      operatingHours: opHrs,
      idleHours: idleHrs,
      downHours: downHrs > 0 ? downHrs : 0,
      totalAvailableHours: 24,
      utilizationPercent: Math.round((opHrs / 24) * 10000) / 100,
      fuelConsumed: Math.round((opHrs * 15 + Math.random() * 50) * 100) / 100,
    });
  }
  console.log('  - Utilization Logs seeded (10)');

  // ============ SEED DOWNTIME LOGS (10) ============
  const downtimeLogs = [
    { assetId: assets[0]?.id, companyId, reason: 'maintenance', startTime: new Date(now - 5 * 86400000), endTime: new Date(now - 5 * 86400000 + 8 * 3600000), durationHours: 8, notes: 'Scheduled engine maintenance' },
    { assetId: assets[1]?.id, companyId, reason: 'breakdown', startTime: new Date(now - 3 * 86400000), endTime: new Date(now - 3 * 86400000 + 12 * 3600000), durationHours: 12, notes: 'Hydraulic line failure' },
    { assetId: assets[2]?.id, companyId, reason: 'weather', startTime: new Date(now - 7 * 86400000), endTime: new Date(now - 6 * 86400000), durationHours: 24, notes: 'Sandstorm - operations halted' },
    { assetId: assets[3]?.id, companyId, reason: 'no_operator', startTime: new Date(now - 2 * 86400000), endTime: new Date(now - 2 * 86400000 + 10 * 3600000), durationHours: 10, notes: 'Operator on sick leave' },
    { assetId: assets[5]?.id, companyId, reason: 'breakdown', startTime: new Date(now - 4 * 86400000), endTime: new Date(now - 3 * 86400000), durationHours: 24, notes: 'Track link broken' },
    { assetId: assets[6]?.id, companyId, reason: 'maintenance', startTime: new Date(now - 10 * 86400000), endTime: new Date(now - 10 * 86400000 + 6 * 3600000), durationHours: 6, notes: 'Engine oil change' },
    { assetId: assets[7]?.id, companyId, reason: 'no_project', startTime: new Date(now - 15 * 86400000), endTime: new Date(now - 12 * 86400000), durationHours: 72, notes: 'Waiting for project assignment' },
    { assetId: assets[8]?.id, companyId, reason: 'maintenance', startTime: new Date(now - 1 * 86400000), endTime: null, durationHours: null, notes: 'Undergoing major overhaul' },
    { assetId: assets[4]?.id, companyId, reason: 'other', startTime: new Date(now - 8 * 86400000), endTime: new Date(now - 8 * 86400000 + 4 * 3600000), durationHours: 4, notes: 'Relocation to new site' },
    { assetId: assets[9]?.id, companyId, reason: 'weather', startTime: new Date(now - 6 * 86400000), endTime: new Date(now - 5 * 86400000), durationHours: 24, notes: 'Rough seas - operations suspended' },
  ];
  for (const d of downtimeLogs) {
    await DowntimeLog.create(d);
  }
  console.log('  - Downtime Logs seeded (10)');

  // ============ SEED ASSET CERTIFICATES (10) ============
  const certificates = [
    { assetId: assets[0]?.id, companyId, name: 'Class Certificate', certNumber: 'CLN-2024-001', certType: 'classification', issuingAuthority: 'Lloyd\'s Register', issueDate: new Date('2024-01-15'), expiryDate: new Date('2029-01-15'), status: 'Active' },
    { assetId: assets[0]?.id, companyId, name: 'Safety Management Certificate', certNumber: 'SMC-2024-056', certType: 'safety', issuingAuthority: 'Marshall Islands Registry', issueDate: new Date('2024-03-01'), expiryDate: new Date('2029-03-01'), status: 'Active' },
    { assetId: assets[0]?.id, companyId, name: 'Hull Insurance', certNumber: 'INS-HULL-2024', certType: 'insurance', issuingAuthority: 'Gard P&I', issueDate: new Date('2024-06-01'), expiryDate: new Date('2025-06-01'), status: 'Active', reminderDaysBefore: 60 },
    { assetId: assets[1]?.id, companyId, name: 'Equipment Registration', certNumber: 'REG-EXC-2024', certType: 'registration', issuingAuthority: 'RTA Dubai', issueDate: new Date('2024-01-01'), expiryDate: new Date('2025-01-01'), status: 'Expired' },
    { assetId: assets[2]?.id, companyId, name: 'Crane Inspection Certificate', certNumber: 'CRN-INS-2024', certType: 'inspection', issuingAuthority: 'TUV SUD', issueDate: new Date('2024-09-15'), expiryDate: new Date('2025-09-15'), status: 'Active' },
    { assetId: assets[3]?.id, companyId, name: 'Vehicle Registration', certNumber: 'VEH-REG-2024', certType: 'registration', issuingAuthority: 'RTA Dubai', issueDate: new Date('2024-05-01'), expiryDate: new Date('2025-05-01'), status: 'Active', reminderDaysBefore: 45 },
    { assetId: assets[3]?.id, companyId, name: 'Vehicle Insurance', certNumber: 'VEH-INS-2024', certType: 'insurance', issuingAuthority: 'Oman Insurance', issueDate: new Date('2024-05-01'), expiryDate: new Date('2025-05-01'), status: 'Active' },
    { assetId: assets[5]?.id, companyId, name: 'Heavy Equipment Permit', certNumber: 'HEP-2024-089', certType: 'registration', issuingAuthority: 'Dubai Municipality', issueDate: new Date('2024-03-15'), expiryDate: new Date('2025-03-15'), status: 'Active' },
    { assetId: assets[6]?.id, companyId, name: 'Tug Safety Certificate', certNumber: 'TSC-2024-012', certType: 'safety', issuingAuthority: 'Abu Dhabi Maritime', issueDate: new Date('2024-07-01'), expiryDate: new Date('2025-07-01'), status: 'Active' },
    { assetId: assets[9]?.id, companyId, name: 'Rig Operating License', certNumber: 'ROL-2024-003', certType: 'inspection', issuingAuthority: 'ADNOC', issueDate: new Date('2024-02-01'), expiryDate: new Date('2025-02-01'), status: 'Expired' },
  ];
  for (const c of certificates) {
    await upsert(AssetCertificate, { certNumber: c.certNumber }, c);
  }
  console.log('  - Asset Certificates seeded (10)');

  // ============ SEED COMPLIANCE CHECKLISTS (10) ============
  const checklists = [
    { companyId, name: 'Daily Safety Inspection', description: 'Daily pre-operation safety checks', frequency: 'daily', isActive: true },
    { companyId, name: 'Weekly Equipment Check', description: 'Weekly mechanical and electrical inspection', frequency: 'weekly', isActive: true },
    { companyId, name: 'Monthly Maintenance Review', description: 'Monthly maintenance compliance review', frequency: 'monthly', isActive: true },
    { companyId, name: 'Quarterly Safety Audit', description: 'Comprehensive quarterly safety audit', frequency: 'quarterly', isActive: true },
    { companyId, name: 'Annual Classification Survey', description: 'Annual vessel classification survey', frequency: 'annual', isActive: true },
    { companyId, name: 'Environmental Compliance Check', description: 'Environmental regulatory compliance', frequency: 'monthly', isActive: true },
    { companyId, name: 'Fire Safety Drill', description: 'Fire safety equipment and drill check', frequency: 'monthly', isActive: true },
    { companyId, name: 'PPE Inspection', description: 'Personal protective equipment check', frequency: 'weekly', isActive: true },
    { companyId, name: 'Lifting Equipment Inspection', description: 'Crane and lifting gear inspection', frequency: 'quarterly', isActive: true },
    { companyId, name: 'Fuel System Integrity Check', description: 'Fuel system leak and integrity check', frequency: 'monthly', isActive: true },
  ];
  const createdChecklists = [];
  for (const cl of checklists) {
    const checklist = await upsert(ComplianceChecklist, { name: cl.name, companyId: cl.companyId }, cl);
    createdChecklists.push(checklist);
  }

  // Add 3 items per checklist
  for (const cl of createdChecklists) {
    const existingItems = await ComplianceChecklistItem.findAll({ where: { checklistId: cl.id } });
    if (existingItems.length === 0) {
      await ComplianceChecklistItem.create({ checklistId: cl.id, itemOrder: 1, description: 'Visual inspection of equipment condition', isMandatory: true });
      await ComplianceChecklistItem.create({ checklistId: cl.id, itemOrder: 2, description: 'Check safety devices and emergency stops', isMandatory: true });
      await ComplianceChecklistItem.create({ checklistId: cl.id, itemOrder: 3, description: 'Review logs and report anomalies', isMandatory: false });
    }
  }
  console.log('  - Compliance Checklists seeded (10 with items)');

  // ============ SEED COMPLIANCE RECORDS (10) ============
  const complianceUsers = allUsers.filter(u => u.roleId);
  for (let i = 0; i < 10; i++) {
    await ComplianceRecord.create({
      assetId: assets[i % assets.length]?.id,
      checklistId: createdChecklists[i % createdChecklists.length]?.id,
      completedById: complianceUsers[i % complianceUsers.length]?.id,
      completedAt: new Date(now - (i + 1) * 86400000),
      status: i < 7 ? 'compliant' : (i < 9 ? 'partial' : 'non_compliant'),
      notes: `Compliance check #${i + 1} completed`,
      nextDueDate: new Date(now + (30 - i) * 86400000),
    });
  }
  console.log('  - Compliance Records seeded (10)');

  // ============ SEED ALERTS (10) ============
  const alerts = [
    { companyId, type: 'OVERDUE', title: 'Overdue Maintenance - Main Engine', message: 'Oil change for Main Engine is overdue by 500 hours', entityType: 'Component', entityId: compIds[0], severity: 'High', assetId: assets[0]?.id, status: 'active' },
    { companyId, type: 'LOW_STOCK', title: 'Low Stock - Cylinder Liner', message: 'Cylinder Liner stock is at 0 (min: 1)', entityType: 'SparePart', severity: 'Medium', assetId: assets[0]?.id, status: 'active' },
    { companyId, type: 'MAINTENANCE_DUE', title: 'Upcoming - Purifier Bowl Cleaning', message: 'Due in 10 days', entityType: 'Schedule', severity: 'Low', assetId: assets[0]?.id, status: 'active' },
    { companyId, type: 'FAILURE', title: 'Hydraulic System Failure', message: 'Excavator hydraulic line ruptured', entityType: 'Asset', entityId: assets[1]?.id, severity: 'Critical', assetId: assets[1]?.id, status: 'acknowledged' },
    { companyId, type: 'OVERDUE', title: 'Certificate Expired - Equipment Registration', message: 'REG-EXC-2024 expired on Jan 1, 2025', entityType: 'Certificate', severity: 'High', assetId: assets[1]?.id, status: 'active' },
    { companyId, type: 'MAINTENANCE_DUE', title: 'Generator Bearing Inspection Due', message: 'Due at 14500 hours', entityType: 'Schedule', severity: 'Medium', assetId: assets[0]?.id, status: 'resolved' },
    { companyId, type: 'LOW_STOCK', title: 'Low Stock - Lube Oil', message: 'Lube Oil 40W stock at 200L (min: 500L)', entityType: 'SparePart', severity: 'High', assetId: assets[0]?.id, status: 'active' },
    { companyId, type: 'FAILURE', title: 'Track Link Broken - Bulldozer', message: 'D8T Dozer track link failure on site', entityType: 'Asset', entityId: assets[5]?.id, severity: 'Critical', assetId: assets[5]?.id, status: 'resolved' },
    { companyId, type: 'OVERDUE', title: 'Rig License Expired', message: 'ROL-2024-003 expired Feb 1, 2025', entityType: 'Certificate', severity: 'High', assetId: assets[9]?.id, status: 'active' },
    { companyId, type: 'MAINTENANCE_DUE', title: 'Crane Annual Inspection', message: 'Liebherr LTM 1100 annual inspection due', entityType: 'Asset', entityId: assets[2]?.id, severity: 'Medium', assetId: assets[2]?.id, status: 'active' },
  ];
  for (const a of alerts) {
    await Alert.create(a);
  }
  console.log('  - Alerts seeded (10)');

  // ============ SEED NOTIFICATIONS (10) ============
  const adminUser = allUsers.find(u => u.email === 'admin@shippms.com');
  const notifications = [
    { userId: adminUser?.id, companyId, type: 'OVERDUE', title: 'Overdue: Main Engine Oil Change', message: 'Running hours exceeded by 500', category: 'maintenance', priority: 'high', actionUrl: '/schedules' },
    { userId: adminUser?.id, companyId, type: 'LOW_STOCK', title: 'Low Stock Alert: Cylinder Liner', message: 'Stock at 0, minimum required: 1', category: 'maintenance', priority: 'high', actionUrl: '/spare-parts' },
    { userId: adminUser?.id, companyId, type: 'SYSTEM', title: 'New Asset Registered', message: 'Jack-up Rig Alpha has been added', category: 'system', priority: 'low' },
    { userId: adminUser?.id, companyId, type: 'WORK_ORDER', title: 'Work Order Assigned', message: 'WO-2025-001 assigned to Chief Engineer', category: 'maintenance', priority: 'medium', actionUrl: '/work-orders' },
    { userId: adminUser?.id, companyId, type: 'MAINTENANCE', title: 'Purifier Bowl Cleaning Due', message: 'Due in 10 days', category: 'maintenance', priority: 'medium', actionUrl: '/schedules' },
    { userId: adminUser?.id, companyId, type: 'SYSTEM', title: 'Certificate Expiring Soon', message: 'Hull Insurance expires in 60 days', category: 'document', priority: 'high', actionUrl: '/asset-certificates' },
    { userId: adminUser?.id, companyId, type: 'OVERDUE', title: 'Excavator Registration Expired', message: 'REG-EXC-2024 has expired', category: 'document', priority: 'critical', actionUrl: '/asset-certificates' },
    { userId: adminUser?.id, companyId, type: 'SYSTEM', title: 'IoT Device Offline', message: 'TEMP-001-DOZER has not reported in 24h', category: 'iot', priority: 'medium', actionUrl: '/iot-devices' },
    { userId: adminUser?.id, companyId, type: 'MAINTENANCE', title: 'Compliance Check Overdue', message: 'Quarterly Safety Audit overdue for CAT 320', category: 'compliance', priority: 'high', actionUrl: '/compliance' },
    { userId: adminUser?.id, companyId, type: 'SYSTEM', title: 'Project Budget Alert', message: 'Dubai Marina Dredging at 85% budget', category: 'system', priority: 'medium', actionUrl: '/projects' },
  ];
  for (const n of notifications) {
    if (n.userId) await Notification.create(n);
  }
  console.log('  - Notifications seeded (10)');

  // ============ SEED DOCUMENTS (10) ============
  const documents = [
    { title: 'MV Ocean Star - General Arrangement', type: 'Technical Drawing', filePath: '/uploads/docs/GA-ocean-star.pdf', entityType: 'Asset', entityId: assets[0]?.id, companyId, assetId: assets[0]?.id, status: 'Active' },
    { title: 'CAT 320 - Operator Manual', type: 'Manual', filePath: '/uploads/docs/CAT320-manual.pdf', entityType: 'Asset', entityId: assets[1]?.id, companyId, assetId: assets[1]?.id, status: 'Active' },
    { title: 'Liebherr LTM 1100 - Load Chart', type: 'Technical Drawing', filePath: '/uploads/docs/LTM1100-loadchart.pdf', entityType: 'Asset', entityId: assets[2]?.id, companyId, assetId: assets[2]?.id, status: 'Active' },
    { title: 'Fleet Insurance Policy 2024', type: 'Insurance', filePath: '/uploads/docs/fleet-insurance-2024.pdf', entityType: 'Company', entityId: company.id, companyId, expiryDate: new Date('2025-06-01'), reminderDaysBefore: 60, status: 'Active' },
    { title: 'Safety Management Manual', type: 'Policy', filePath: '/uploads/docs/safety-manual-v3.pdf', entityType: 'Company', entityId: company.id, companyId, status: 'Active' },
    { title: 'Emergency Response Plan', type: 'Policy', filePath: '/uploads/docs/emergency-response.pdf', entityType: 'Company', entityId: company.id, companyId, status: 'Active' },
    { title: 'Volvo FH16 - Service Record', type: 'Service Record', filePath: '/uploads/docs/volvo-service.pdf', entityType: 'Asset', entityId: assets[3]?.id, companyId, assetId: assets[3]?.id, status: 'Active' },
    { title: 'Port Rashid Project Contract', type: 'Contract', filePath: '/uploads/docs/port-rashid-contract.pdf', entityType: 'Project', entityId: createdProjects[1]?.id, companyId, status: 'Active' },
    { title: 'Annual Inspection Report 2024', type: 'Report', filePath: '/uploads/docs/annual-inspection-2024.pdf', entityType: 'Company', entityId: company.id, companyId, expiryDate: new Date('2025-12-31'), status: 'Active' },
    { title: 'Environmental Compliance Cert', type: 'Certificate', filePath: '/uploads/docs/env-compliance.pdf', entityType: 'Company', entityId: company.id, companyId, expiryDate: new Date('2025-03-01'), status: 'Expired' },
  ];
  for (const d of documents) {
    await upsert(Document, { title: d.title, companyId: d.companyId }, d);
  }
  console.log('  - Documents seeded (10)');

  // ============ SEED WORK ORDERS (10) ============
  const woVessel = await Vessel.findOne();
  const allComponents = await Component.findAll({ limit: 10 });
  const allJobs = await MaintenanceJob.findAll({ limit: 10 });
  const chiefEng = allUsers.find(u => u.name === 'Chief Engineer') || allUsers[0];
  const fleetMgr = allUsers.find(u => u.name === 'Fleet Manager') || allUsers[1];

  const workOrders = [
    { woNumber: 'WO-2026-001', vesselId: woVessel.id, componentId: allComponents[0]?.id, maintenanceJobId: allJobs[0]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'High', status: 'In Progress', jobInstructions: 'Perform full oil change on main engine. Drain old oil, replace filter, and refill with SAE 40 marine grade oil.', scheduledDate: new Date('2026-03-20') },
    { woNumber: 'WO-2026-002', vesselId: woVessel.id, componentId: allComponents[1]?.id, maintenanceJobId: allJobs[1]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'Normal', status: 'Pending', jobInstructions: 'Replace fuel oil filter elements. Inspect housing for cracks or wear.', scheduledDate: new Date('2026-03-22') },
    { woNumber: 'WO-2026-003', vesselId: woVessel.id, componentId: allComponents[2]?.id, maintenanceJobId: allJobs[5]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'High', status: 'Completed', jobInstructions: 'Clean purifier bowl and disc stack. Check sealing ring condition.', scheduledDate: new Date('2026-03-10'), completedAt: new Date('2026-03-11'), completionReport: 'Bowl cleaned successfully. Replaced 2 worn sealing rings. Purifier test run satisfactory.' },
    { woNumber: 'WO-2026-004', vesselId: woVessel.id, componentId: allComponents[4]?.id, maintenanceJobId: allJobs[4]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'Critical', status: 'In Progress', jobInstructions: 'Calibrate fuel pump injection timing and pressure. Record all readings.', scheduledDate: new Date('2026-03-19') },
    { woNumber: 'WO-2026-005', vesselId: woVessel.id, componentId: allComponents[7]?.id, maintenanceJobId: allJobs[8]?.id, assignedToId: fleetMgr?.id, assetId: assets[0]?.id, priority: 'Normal', status: 'Pending', jobInstructions: 'Adjust cargo winch brake tension. Test under load after adjustment.', scheduledDate: new Date('2026-03-25') },
    { woNumber: 'WO-2026-006', vesselId: woVessel.id, componentId: allComponents[8]?.id, maintenanceJobId: allJobs[7]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'High', status: 'Completed', jobInstructions: 'Inspect generator bearings for wear and vibration. Replace if needed.', scheduledDate: new Date('2026-03-05'), completedAt: new Date('2026-03-06'), completionReport: 'Bearings within tolerance. Lubricated and re-seated. Next inspection in 2000 hours.' },
    { woNumber: 'WO-2026-007', vesselId: woVessel.id, componentId: allComponents[9]?.id, maintenanceJobId: allJobs[9]?.id, assignedToId: fleetMgr?.id, assetId: assets[0]?.id, priority: 'Critical', status: 'Pending', jobInstructions: 'Conduct emergency generator load test. Run at 100% for 1 hour. Record voltage and frequency.', scheduledDate: new Date('2026-03-28') },
    { woNumber: 'WO-2026-008', vesselId: woVessel.id, componentId: allComponents[3]?.id, maintenanceJobId: allJobs[2]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'Normal', status: 'Completed', jobInstructions: 'Inspect piston rings for wear. Measure ring gap and groove clearance.', scheduledDate: new Date('2026-02-28'), completedAt: new Date('2026-03-01'), completionReport: 'All piston rings within spec. Ring gaps measured and logged. No replacement needed this cycle.' },
    { woNumber: 'WO-2026-009', vesselId: woVessel.id, componentId: allComponents[5]?.id, maintenanceJobId: allJobs[3]?.id, assignedToId: chiefEng?.id, assetId: assets[0]?.id, priority: 'High', status: 'In Progress', jobInstructions: 'Measure cylinder liner bore diameter at multiple points. Check for ovality and taper.', scheduledDate: new Date('2026-03-18') },
    { woNumber: 'WO-2026-010', vesselId: woVessel.id, componentId: allComponents[6]?.id, maintenanceJobId: allJobs[6]?.id, assignedToId: fleetMgr?.id, assetId: assets[0]?.id, priority: 'Normal', status: 'Pending', jobInstructions: 'Perform auxiliary engine overhaul. Includes top-end inspection, valve adjustment, and injector service.', scheduledDate: new Date('2026-04-01') },
  ];

  for (const wo of workOrders) {
    await upsert(WorkOrder, { woNumber: wo.woNumber }, wo);
  }
  console.log('  - Work Orders seeded (10)');

  // ============ SEED MAINTENANCE HISTORY (10) ============
  const createdWOs = await WorkOrder.findAll({ order: [['id', 'ASC']], limit: 10 });

  const maintHistory = [
    { componentId: allComponents[0]?.id, workOrderId: createdWOs[2]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-03-11'), runningHours: 12500, remarks: 'Purifier bowl cleaned. Replaced 2 worn sealing rings. Test run satisfactory.', jobOutcome: 'Completed' },
    { componentId: allComponents[3]?.id, workOrderId: createdWOs[7]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-03-01'), runningHours: 11800, remarks: 'All piston rings within spec. Ring gaps measured and logged.', jobOutcome: 'Completed' },
    { componentId: allComponents[8]?.id, workOrderId: createdWOs[5]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-03-06'), runningHours: 8200, remarks: 'Generator bearings within tolerance. Lubricated and re-seated.', jobOutcome: 'Completed' },
    { componentId: allComponents[0]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-02-15'), runningHours: 12000, remarks: 'Routine oil change performed on main engine. Old oil drained, filter replaced, refilled with SAE 40.', jobOutcome: 'Completed' },
    { componentId: allComponents[1]?.id, performedById: fleetMgr?.id, performedAt: new Date('2026-02-20'), runningHours: 6500, remarks: 'Auxiliary engine 1 top-end inspection. Valve clearances adjusted. All within limits.', jobOutcome: 'Completed' },
    { componentId: allComponents[4]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-01-25'), runningHours: 11200, remarks: 'Fuel pump calibrated. Injection timing set to spec. Pressure readings logged.', jobOutcome: 'Completed' },
    { componentId: allComponents[7]?.id, performedById: fleetMgr?.id, performedAt: new Date('2026-02-10'), runningHours: 3400, remarks: 'Cargo winch brake pads replaced. Load tested at 25 tonnes - holding correctly.', jobOutcome: 'Completed' },
    { componentId: allComponents[9]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-01-15'), runningHours: 1500, remarks: 'Emergency generator monthly test. Ran at full load for 1 hour. Voltage and frequency stable.', jobOutcome: 'Completed' },
    { componentId: allComponents[2]?.id, performedById: chiefEng?.id, performedAt: new Date('2026-02-05'), runningHours: 9800, remarks: 'Fuel oil purifier disc stack cleaned. Gravity disc replaced. Bowl reassembled and tested.', jobOutcome: 'Completed' },
    { componentId: allComponents[5]?.id, performedById: fleetMgr?.id, performedAt: new Date('2026-01-30'), runningHours: 11500, remarks: 'Cylinder liner measurements taken. Bore within limits. Minor glazing noted - will monitor.', jobOutcome: 'Deferred' },
  ];

  for (const mh of maintHistory) {
    await MaintenanceHistory.create(mh);
  }
  console.log('  - Maintenance History seeded (10)');

  console.log('\n✅ Seed completed successfully! All tables have 10 sample records.');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => sequelize.close());
