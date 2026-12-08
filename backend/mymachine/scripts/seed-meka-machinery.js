/**
 * MEKA Group - Machinery Register Seed
 * Source: "LIST OF MACHINERY OWNED BY US AND AVAILABLE WITH US" (PDF)
 *
 * Creates one Asset row per physical unit so each machine can carry its own
 * maintenance schedule, engine hours and allocation. Line items with Qty > 1
 * are expanded and suffixed (MEKA-A11-01 .. MEKA-A11-03).
 *
 * Idempotent: re-running updates existing rows (matched on code / assetCode)
 * instead of duplicating. Existing demo assets (AST-xxx) are left untouched.
 */
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import sequelize from '../src/config/database.js';
import {
  Company, EquipmentCategory, EquipmentType, EquipmentSubType, Asset,
} from '../src/models/index.js';

const SOURCE = 'MEKA List of Machinery (PDF)';

async function upsert(Model, where, data) {
  const existing = await Model.findOne({ where });
  if (existing) {
    await existing.update(data);
    return existing;
  }
  return Model.create({ ...where, ...data });
}

// ── Equipment types missing from the base seed, keyed to existing categories ──
const NEW_TYPES = [
  { code: 'MARINE_PONTOON', name: 'Pontoon', categoryCode: 'MARINE' },
  { code: 'LIFT_WINCH', name: 'Winch', categoryCode: 'LIFTING' },
  { code: 'LIFT_GRAB_BUCKET', name: 'Grab Bucket', categoryCode: 'LIFTING' },
  { code: 'CONST_ROCKBREAKER', name: 'Rock Breaker', categoryCode: 'CONSTRUCTION' },
  { code: 'CONST_BATCHING_PLANT', name: 'Concrete Batching Plant', categoryCode: 'CONSTRUCTION' },
  { code: 'CONST_MIXER', name: 'Concrete Mixer', categoryCode: 'CONSTRUCTION' },
  { code: 'CONST_VIBRATOR', name: 'Concrete Vibrator', categoryCode: 'CONSTRUCTION' },
  { code: 'CONST_TESTING', name: 'Material Testing Equipment', categoryCode: 'CONSTRUCTION' },
  { code: 'ELEC_CABLE', name: 'Transmission Cable', categoryCode: 'ELECTRICAL' },
  { code: 'ELEC_LIGHTING', name: 'Lighting Equipment', categoryCode: 'ELECTRICAL' },
  { code: 'SURV_LEVEL', name: 'Levelling Instrument', categoryCode: 'SURVEY' },
  { code: 'SURV_THEODOLITE', name: 'Theodolite', categoryCode: 'SURVEY' },
  { code: 'SURV_COMPASS', name: 'Navigation Compass', categoryCode: 'SURVEY' },
  { code: 'SURV_VIBRATION_METER', name: 'Vibration Meter', categoryCode: 'SURVEY' },
  { code: 'SURV_DISTOMAT', name: 'Distomat / EDM Target', categoryCode: 'SURVEY' },
  { code: 'SITE_LAB', name: 'Quality Control Lab', categoryCode: 'SITE_INFRA' },
  { code: 'SITE_DRAFTING', name: 'Drafting Equipment', categoryCode: 'SITE_INFRA' },
];

// ── Sub-types the MEKA fleet needs (typeCode may be a base-seed or new type) ──
const NEW_SUBTYPES = [
  { code: 'MARINE_DREDGER_CSD', name: 'Cutter Suction Dredger', typeCode: 'MARINE_DREDGER' },
  { code: 'MARINE_DREDGER_BACKHOE', name: 'Backhoe Dredger', typeCode: 'MARINE_DREDGER' },
  { code: 'MARINE_BARGE_HOPPER', name: 'Hopper Barge', typeCode: 'MARINE_BARGE' },
  { code: 'MARINE_BOAT_TOWING', name: 'Steel Towing Boat', typeCode: 'MARINE_BOAT' },
  { code: 'MARINE_PONTOON_PORTABLE', name: 'Portable Pontoon', typeCode: 'MARINE_PONTOON' },
  { code: 'MINE_DRILL_WAGON', name: 'Wagon Drill', typeCode: 'MINE_DRILL' },
  { code: 'IND_COMP_PORTABLE', name: 'Portable Air Compressor', typeCode: 'IND_COMPRESSOR' },
  { code: 'LIFT_WINCH_MARINE', name: 'Marine Winch', typeCode: 'LIFT_WINCH' },
  { code: 'LIFT_GRAB_CLAMSHELL', name: 'Clamshell Grab Bucket', typeCode: 'LIFT_GRAB_BUCKET' },
  { code: 'LIFT_GRAB_ROCK', name: 'Rock Bucket', typeCode: 'LIFT_GRAB_BUCKET' },
  { code: 'LIFT_GRAB_COAL', name: 'Coal Bucket', typeCode: 'LIFT_GRAB_BUCKET' },
  { code: 'LIFT_CRANE_HYDRA', name: 'Hydra Mobile Crane', typeCode: 'LIFT_CRANE_MOBILE' },
  { code: 'CONST_ROCKBREAKER_UW', name: 'Underwater Rock Breaker', typeCode: 'CONST_ROCKBREAKER' },
  { code: 'CONST_ROCKBREAKER_PAVE', name: 'Pavement Breaker', typeCode: 'CONST_ROCKBREAKER' },
  { code: 'CONST_ROCKBREAKER_RIPPER', name: 'Vibro Ripper', typeCode: 'CONST_ROCKBREAKER' },
  { code: 'CONST_BATCH_FULL', name: 'Concrete Batching Plant', typeCode: 'CONST_BATCHING_PLANT' },
  { code: 'CONST_BATCH_MINI', name: 'Mini Batching Plant', typeCode: 'CONST_BATCHING_PLANT' },
  { code: 'CONST_MIXER_DIESEL', name: 'Diesel Concrete Mixer', typeCode: 'CONST_MIXER' },
  { code: 'CONST_VIB_DIESEL', name: 'Diesel Vibrator', typeCode: 'CONST_VIBRATOR' },
  { code: 'CONST_VIB_ELECTRIC', name: 'Electric Vibrator', typeCode: 'CONST_VIBRATOR' },
  { code: 'CONST_VIB_PETROL', name: 'Petrol Vibrator', typeCode: 'CONST_VIBRATOR' },
  { code: 'CONST_TEST_CUBE', name: 'Concrete Cube Testing Machine', typeCode: 'CONST_TESTING' },
  { code: 'IND_WELD_HDPE', name: 'Butt Fusion HDPE Welder', typeCode: 'IND_WELDING' },
  { code: 'IND_WELD_TRANSFORMER', name: 'Welding Transformer', typeCode: 'IND_WELDING' },
  { code: 'IND_PUMP_WATER', name: 'Water Pump', typeCode: 'IND_PUMP' },
  { code: 'IND_GEN_PORTABLE', name: 'Portable Lighting Generator', typeCode: 'IND_GENERATOR' },
  { code: 'ELEC_CABLE_TRANS', name: 'Transmission Cable', typeCode: 'ELEC_CABLE' },
  { code: 'ELEC_LIGHT_FLOOD', name: 'Flood Light', typeCode: 'ELEC_LIGHTING' },
  { code: 'SURV_GPS_DGPS', name: 'DGPS Transponder', typeCode: 'SURV_GPS' },
  { code: 'SURV_LEVEL_AUTO', name: 'Levelling Instrument', typeCode: 'SURV_LEVEL' },
  { code: 'SURV_THEO_DIGITAL', name: 'Theodolite', typeCode: 'SURV_THEODOLITE' },
  { code: 'SURV_COMPASS_GPS', name: 'Directional Finding Compass', typeCode: 'SURV_COMPASS' },
  { code: 'SURV_VIB_METER', name: 'Vibration Meter', typeCode: 'SURV_VIBRATION_METER' },
  { code: 'SURV_DISTOMAT_TARGET', name: 'Distomat Target', typeCode: 'SURV_DISTOMAT' },
  { code: 'SITE_LAB_CONCRETE', name: 'Design Mix Concrete Lab', typeCode: 'SITE_LAB' },
  { code: 'SITE_DRAFT_BOARD', name: 'Drafting Board', typeCode: 'SITE_DRAFTING' },
];

// ── The register itself, transcribed from the PDF ──
// ref = Sr. No. within its section; qty = Qty/Nos. column
const SECTIONS = [
  {
    code: 'A',
    name: 'DREDGING / TRANSPORT EQUIPMENTS',
    items: [
      { ref: '1', name: 'Cutter Suction Dredger CSD - MEKA-2', model: 'IHC Beaver 1200', manufacturer: 'IHC, Holland', qty: 1, subType: 'MARINE_DREDGER_CSD' },
      { ref: '2', name: 'Cutter Suction Dredger CSD - MEKA-3', model: 'IHC Beaver 5014C', manufacturer: 'IHC, Holland', qty: 1, subType: 'MARINE_DREDGER_CSD' },
      { ref: '3', name: 'Backhoe Dredger - Hansita III', capacity: '36m x 12m x 2.35m', manufacturer: 'India', qty: 1, subType: 'MARINE_DREDGER_BACKHOE' },
      { ref: '4', name: 'Hopper Barge - MV Sea Bird', capacity: '500 Cum', manufacturer: 'India', qty: 1, subType: 'MARINE_BARGE_HOPPER' },
      { ref: '5', name: 'Flat Top Barge - SAN 120', capacity: '37.50m x 12.50m x 2.50m', manufacturer: 'India', qty: 1, subType: 'MARINE_BARGE_FLAT' },
      { ref: '6', name: 'Pontoon Mounted Wagon Drill', capacity: '100mm dia', qty: 3, subType: 'MINE_DRILL_WAGON' },
      { ref: '7', name: 'Atlas Copco Air Compressor', model: 'XAH 210', manufacturer: 'Atlas Copco', qty: 3, subType: 'IND_COMP_PORTABLE' },
      { ref: '8', name: 'Portable Pontoon for Shallow Water Dredging', capacity: 'various sizes', qty: 1, subType: 'MARINE_PONTOON_PORTABLE' },
      { ref: '9', name: 'Portable Hopper Barge', capacity: '2 Nos. - 12m x 3m x 3m', qty: 1, subType: 'MARINE_BARGE_HOPPER', note: '1 Set' },
      { ref: '10', name: 'Hydraulic Underwater Rockbreaker', capacity: 'with extension boom', model: 'Montabert BRH 501', manufacturer: 'Montabert, France', qty: 2, subType: 'CONST_ROCKBREAKER_UW' },
      { ref: '11', name: 'Winch', capacity: '10 T. cap', qty: 3, subType: 'LIFT_WINCH_MARINE' },
      { ref: '12', name: 'Winch', capacity: '5 T. cap', qty: 6, subType: 'LIFT_WINCH_MARINE' },
      { ref: '13', name: 'Air Compressor', model: 'VT 6 & VT 4', manufacturer: 'Atlas Copco, India', qty: 2, subType: 'IND_COMP_PORTABLE' },
      { ref: '14a', name: 'Clamshell Grab Bucket', capacity: '2.0 cum', qty: 3, subType: 'LIFT_GRAB_CLAMSHELL' },
      { ref: '14b', name: 'Rock Bucket', capacity: '2.5 cum', qty: 3, subType: 'LIFT_GRAB_ROCK' },
      { ref: '14c', name: 'Rock Bucket', capacity: '0.5 cum', qty: 3, subType: 'LIFT_GRAB_ROCK' },
      { ref: '14d', name: 'Clamshell Grab Bucket', capacity: '0.75 cum', qty: 1, subType: 'LIFT_GRAB_CLAMSHELL' },
      { ref: '14e', name: 'Coal Bucket', capacity: '4.0 cum', qty: 4, subType: 'LIFT_GRAB_COAL' },
      { ref: '15a', name: 'Steel Towing Boat - Hansrani', qty: 1, subType: 'MARINE_BOAT_TOWING' },
      { ref: '15b', name: 'Steel Towing Boat - Hans Sriniwas', qty: 1, subType: 'MARINE_BOAT_TOWING' },
    ],
  },
  {
    code: 'B',
    name: 'EARTHMOVING EQUIPMENTS',
    items: [
      { ref: '1', name: 'Hydraulic Excavator', capacity: '0.90 cum', manufacturer: 'L&T Poclain', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '2', name: 'Hydraulic Excavator 90 CK with Extension Arm', model: '90 CK', manufacturer: 'L&T Poclain', qty: 2, subType: 'CONST_EXC_TRACK' },
      { ref: '3', name: 'Hydraulic Excavator PC-200', model: 'PC-200', manufacturer: 'L&T Komatsu', qty: 2, subType: 'CONST_EXC_TRACK' },
      { ref: '4', name: 'Excavator PC 210', model: 'PC 210', manufacturer: 'L&T Komatsu', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '5', name: 'Hydraulic Shovel Excavator', capacity: '1.25 cum Bucket Cap.', manufacturer: 'Tata Hitachi', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '6', name: 'HM Loader (2021)', manufacturer: 'Hindustan Motors', buildYear: 2021, qty: 1, subType: 'CONST_LOAD_FRONT' },
      { ref: '7', name: 'Tata Loader (3036)', model: '3036', capacity: '2 Cum', manufacturer: 'Tata Hitachi', qty: 1, subType: 'CONST_LOAD_FRONT' },
      { ref: '8', name: 'Hydraulic Backhoe', capacity: '1.5 cum', manufacturer: 'Tata Hitachi', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '9', name: 'Excavator EX-300', model: 'EX-300', capacity: '1.5 cum', manufacturer: 'Tata Hitachi', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '10', name: 'Excavator EX-350', model: 'EX-350', capacity: '2.0 cum', manufacturer: 'Tata Hitachi', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '11', name: 'Excavator EX-400', model: 'EX-400', capacity: '2.5 cum', manufacturer: 'Tata Hitachi', qty: 1, subType: 'CONST_EXC_TRACK' },
      { ref: '12', name: 'Caterpillar Dozer D6', model: 'D6', capacity: '18 Ton Capacity', manufacturer: 'Caterpillar', qty: 2, subType: 'CONST_BULL_STD' },
    ],
  },
  {
    code: 'C',
    name: 'CRANE',
    items: [
      { ref: '1', name: "H.M. 101 Crane with 90' boom", model: 'H.M. 101', capacity: '75 tons', manufacturer: 'Hind Marine', qty: 1, subType: 'LIFT_CRANE_CRAWLER' },
      { ref: '2', name: "Tata BLC 1055 with 130' boom", model: 'BLC 1055', capacity: '100 tons', manufacturer: 'Tata', qty: 1, subType: 'LIFT_CRANE_CRAWLER' },
      { ref: '3', name: 'Manitowoc Crane', capacity: '100 tons Crawler', manufacturer: 'Manitowoc / American', qty: 1, subType: 'LIFT_CRANE_CRAWLER' },
      { ref: '4', name: 'Manitowoc Crane Model 4000', model: '4000', capacity: '150 tons Crawler', manufacturer: 'Manitowoc / American', qty: 1, subType: 'LIFT_CRANE_CRAWLER' },
      { ref: '5', name: 'Tyre Crane Lorain', capacity: '90 tons', manufacturer: 'Lorain / American', qty: 1, subType: 'LIFT_CRANE_RT' },
      { ref: '6', name: 'Hydra', capacity: '12 T', manufacturer: 'Escorts', qty: 1, subType: 'LIFT_CRANE_HYDRA' },
    ],
  },
  {
    code: 'D',
    name: 'HDPE PIPE WELDING MACHINES',
    items: [
      { ref: '1', name: 'Butt Fusion HDPE Pipe Welding Machine - PT 1600', model: 'PT 1600', capacity: 'Suitable for welding 1000 mm to 1600 mm dia HDPE pipes', manufacturer: 'ITS PIPETECH', qty: 1, subType: 'IND_WELD_HDPE' },
      { ref: '2', name: 'Butt Fusion HDPE Pipe Welding Machine - WHDW2000', model: 'WHDW2000', capacity: 'Suitable for welding 1600 mm to 2000 mm dia HDPE pipes', manufacturer: 'WASSERTEK MACHINERY LLC', qty: 1, subType: 'IND_WELD_HDPE' },
      { ref: '3', name: 'Butt Fusion HDPE Pipe Welding Machine - WHDW2600', model: 'WHDW2600', capacity: 'Suitable for welding 2200 mm to 2600 mm dia HDPE pipes', manufacturer: 'WASSERTEK MACHINERY LLC', qty: 1, subType: 'IND_WELD_HDPE' },
    ],
  },
  {
    code: 'E',
    name: 'CONSTRUCTION EQUIPMENTS',
    items: [
      { ref: '1', name: 'Concrete Batching Plant', qty: 1, subType: 'CONST_BATCH_FULL', note: '1 Unit' },
      { ref: '2', name: 'Mini Batching Plant', qty: 1, subType: 'CONST_BATCH_MINI', note: '1 Unit' },
      { ref: '3', name: 'Diesel Concrete Mixer', qty: 3, subType: 'CONST_MIXER_DIESEL' },
      { ref: '4a', name: 'Vibrator - Diesel Operated', manufacturer: 'Greaves', qty: 3, subType: 'CONST_VIB_DIESEL' },
      { ref: '4b', name: 'Vibrator - Electric', manufacturer: 'Lombardini', qty: 3, subType: 'CONST_VIB_ELECTRIC' },
      { ref: '4c', name: 'Vibrator - Petrol Engine', qty: 2, subType: 'CONST_VIB_PETROL' },
      { ref: '5', name: 'Welding Transformer with Gas Cutting Equipment', qty: 5, subType: 'IND_WELD_TRANSFORMER' },
      { ref: '6', name: 'Transmission Cable', capacity: '25 sq.m, 2.2 km long', qty: 1, subType: 'ELEC_CABLE_TRANS' },
      { ref: '7', name: 'Flood Light Lamp', capacity: '100 Watts', qty: 12, subType: 'ELEC_LIGHT_FLOOD' },
      { ref: '8', name: 'Concrete Cube Testing Machine', qty: 2, subType: 'CONST_TEST_CUBE' },
      { ref: '9', name: 'Water Pump', capacity: '5 HP', manufacturer: 'Kirloskar', qty: 8, subType: 'IND_PUMP_WATER' },
      { ref: '10a', name: 'Single Phase Lighting Generator - Diesel Operated', manufacturer: 'Kirloskar', qty: 1, subType: 'IND_GEN_DIESEL' },
      { ref: '10b', name: 'Single Phase Lighting Generator - Sriram Honda', manufacturer: 'Sriram Honda', qty: 3, subType: 'IND_GEN_PORTABLE' },
      { ref: '11', name: 'Pavement Breaker', qty: 2, subType: 'CONST_ROCKBREAKER_PAVE' },
      { ref: '12', name: 'Vibro Ripper', model: 'ACE / VR-31', qty: 1, subType: 'CONST_ROCKBREAKER_RIPPER' },
    ],
  },
  {
    code: 'F',
    name: 'SUPPORTING SERVICES',
    items: [
      { ref: '1', name: 'Distomat Target', qty: 1, subType: 'SURV_DISTOMAT_TARGET' },
      { ref: '2a', name: 'Levelling Instrument', manufacturer: 'Japan', qty: 3, subType: 'SURV_LEVEL_AUTO' },
      { ref: '2b', name: 'Theodolite', manufacturer: 'Nikon, Japan', qty: 2, subType: 'SURV_THEO_DIGITAL' },
      { ref: '3', name: 'Drafting Board', capacity: '2.3 m x 1.5 m', manufacturer: 'Kilburn', qty: 1, subType: 'SITE_DRAFT_BOARD' },
      { ref: '4', name: 'Quality Control Lab for Design Mix Concrete', qty: 2, subType: 'SITE_LAB_CONCRETE' },
      { ref: '5', name: 'DGPS Transponder', manufacturer: 'Japan', qty: 1, subType: 'SURV_GPS_DGPS' },
      { ref: '6', name: 'Navigator Directional Finding Compass - GP II Plus', model: 'GP II Plus', manufacturer: 'Garmin', qty: 1, subType: 'SURV_COMPASS_GPS' },
      { ref: '7', name: 'Vibration Meter', model: 'ACD - D93R', qty: 1, subType: 'SURV_VIB_METER' },
    ],
  },
];

async function run() {
  await sequelize.authenticate();

  const company = await Company.findOne({ where: { code: 'DEFAULT' } });
  if (!company) throw new Error('No company found - run `npm run db:seed` first.');
  const companyId = company.id;

  // Categories are already seeded; index them by code.
  const cats = {};
  for (const c of await EquipmentCategory.findAll()) cats[c.code] = c;

  const types = {};
  for (const t of await EquipmentType.findAll()) types[t.code] = t;
  for (const t of NEW_TYPES) {
    const category = cats[t.categoryCode];
    if (!category) throw new Error(`Missing category ${t.categoryCode} for type ${t.code}`);
    types[t.code] = await upsert(EquipmentType, { code: t.code }, {
      name: t.name, categoryId: category.id,
    });
  }

  const subTypes = {};
  for (const s of await EquipmentSubType.findAll()) subTypes[s.code] = s;
  for (const s of NEW_SUBTYPES) {
    const type = types[s.typeCode];
    if (!type) throw new Error(`Missing type ${s.typeCode} for subtype ${s.code}`);
    subTypes[s.code] = await upsert(EquipmentSubType, { code: s.code }, {
      name: s.name, equipmentTypeId: type.id,
    });
  }

  let created = 0;
  for (const section of SECTIONS) {
    for (const item of section.items) {
      const subType = subTypes[item.subType];
      if (!subType) throw new Error(`Unknown subtype ${item.subType} for "${item.name}"`);

      for (let unit = 1; unit <= item.qty; unit++) {
        // Single-unit items keep a clean code; multi-unit items get -01, -02 ...
        const suffix = item.qty > 1 ? `-${String(unit).padStart(2, '0')}` : '';
        const assetCode = `MEKA-${section.code}${item.ref}${suffix}`;
        const name = item.qty > 1 ? `${item.name} #${unit}` : item.name;

        await upsert(Asset, { assetCode }, {
          companyId,
          equipmentSubTypeId: subType.id,
          name,
          manufacturer: item.manufacturer || null,
          model: item.model || null,
          capacity: item.capacity || null,
          buildYear: item.buildYear || null,
          status: 'Active',
          metadata: {
            source: SOURCE,
            section: section.code,
            sectionName: section.name,
            srNo: item.ref,
            qtyInGroup: item.qty,
            unitIndex: unit,
            ...(item.note ? { qtyNote: item.note } : {}),
          },
        });
        created++;
      }
    }
  }

  const total = await Asset.count({ where: { deletedAt: null } });
  console.log(`\n✅ MEKA machinery seeded.`);
  console.log(`   Equipment types added/updated : ${NEW_TYPES.length}`);
  console.log(`   Sub-types added/updated       : ${NEW_SUBTYPES.length}`);
  console.log(`   Machinery units written       : ${created}`);
  console.log(`   Total active assets in DB     : ${total}`);

  await sequelize.close();
}

run().catch(async (err) => {
  console.error('❌ Seed failed:', err.message);
  await sequelize.close();
  process.exit(1);
});
