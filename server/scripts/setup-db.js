/**
 * Database Setup Script
 * Creates the database and all tables for MEKA Asset Management
 * Run: npm run db:setup
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { countries } from '../data/countries.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const DB_NAME = process.env.DB_NAME || 'meka_asset_management';

async function setupDatabase() {
  let connection;

  try {
    console.log('Connecting to MySQL...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    console.log(`Creating database: ${DB_NAME}`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.query(`USE \`${DB_NAME}\``);

    console.log('Creating tables...');

    // Organizations
    await connection.query(`
      CREATE TABLE IF NOT EXISTS currency (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        symbol VARCHAR(10) NOT NULL,
        rate DECIMAL(15,4) DEFAULT 1.0000,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS financial_year (
        id INT AUTO_INCREMENT PRIMARY KEY,
        year VARCHAR(20) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS country (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(10) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        iso_code VARCHAR(10),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS state (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(10) NOT NULL,
        name VARCHAR(100) NOT NULL,
        country_id INT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (country_id) REFERENCES country(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS city (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        state_id INT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (state_id) REFERENCES state(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS location (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        address TEXT,
        city_id INT,
        pincode VARCHAR(20),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (city_id) REFERENCES city(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS company (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        code VARCHAR(50) NOT NULL UNIQUE,
        registration_no VARCHAR(100),
        gstin VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS branch (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(50) NOT NULL,
        company_id INT,
        location_id INT,
        manager VARCHAR(100),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES company(id),
        FOREIGN KEY (location_id) REFERENCES location(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS department (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(50) NOT NULL,
        branch_id INT,
        head VARCHAR(100),
        employees INT DEFAULT 0,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (branch_id) REFERENCES branch(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS designation (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(50) NOT NULL,
        level VARCHAR(50),
        department VARCHAR(100),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS account_header (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(50),
        category VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Master
    await connection.query(`
      CREATE TABLE IF NOT EXISTS customer (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        contact VARCHAR(100),
        phone VARCHAR(50),
        email VARCHAR(100),
        gstin VARCHAR(50),
        city VARCHAR(100),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS vendor (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        contact VARCHAR(100),
        phone VARCHAR(50),
        email VARCHAR(100),
        gstin VARCHAR(50),
        city VARCHAR(100),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS general (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        category VARCHAR(50),
        value TEXT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS unit (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        symbol VARCHAR(20),
        type VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS terms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        days INT DEFAULT 0,
        description TEXT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS tax (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        rate DECIMAL(8,2) DEFAULT 0,
        type VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS hsn_code (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(20) NOT NULL,
        description TEXT,
        gst_rate DECIMAL(8,2) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS category (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        parent_id INT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_id) REFERENCES category(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS product (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        category_id INT,
        unit_id INT,
        hsn_code_id INT,
        price DECIMAL(15,2) DEFAULT 0,
        min_stock INT DEFAULT 0,
        max_stock INT DEFAULT 100,
        current_stock INT DEFAULT 0,
        default_location_id INT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES category(id),
        FOREIGN KEY (unit_id) REFERENCES unit(id),
        FOREIGN KEY (hsn_code_id) REFERENCES hsn_code(id),
        FOREIGN KEY (default_location_id) REFERENCES location(id)
      )
    `);
    try {
      await connection.query('ALTER TABLE product ADD COLUMN min_stock INT DEFAULT 0');
    } catch (e) { if (e.code !== 'ER_DUP_FIELDNAME') throw e; }
    try {
      await connection.query('ALTER TABLE product ADD COLUMN max_stock INT DEFAULT 100');
    } catch (e) { if (e.code !== 'ER_DUP_FIELDNAME') throw e; }
    try {
      await connection.query('ALTER TABLE product ADD COLUMN current_stock INT DEFAULT 0');
    } catch (e) { if (e.code !== 'ER_DUP_FIELDNAME') throw e; }
    try {
      await connection.query('ALTER TABLE product ADD COLUMN default_location_id INT');
    } catch (e) { if (e.code !== 'ER_DUP_FIELDNAME') throw e; }

    await connection.query(`
      CREATE TABLE IF NOT EXISTS price_list (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        valid_from DATE,
        valid_to DATE,
        products_count INT DEFAULT 0,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_parameter (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(50),
        value VARCHAR(255),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_parameter_details (
        id INT AUTO_INCREMENT PRIMARY KEY,
        parameter_id INT,
        asset_type VARCHAR(100),
        value VARCHAR(255),
        unit VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parameter_id) REFERENCES asset_parameter(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS income_tax_act (
        id INT AUTO_INCREMENT PRIMARY KEY,
        section VARCHAR(50) NOT NULL,
        description TEXT,
        rate VARCHAR(100),
        applicable_from DATE,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS company_act (
        id INT AUTO_INCREMENT PRIMARY KEY,
        section VARCHAR(50) NOT NULL,
        description TEXT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // People
    await connection.query(`
      CREATE TABLE IF NOT EXISTS employee (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        designation_id INT,
        department_id INT,
        branch_id INT,
        email VARCHAR(100),
        phone VARCHAR(50),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (designation_id) REFERENCES designation(id),
        FOREIGN KEY (department_id) REFERENCES department(id),
        FOREIGN KEY (branch_id) REFERENCES branch(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS vessel_type (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS vessel (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        imo_number VARCHAR(50) UNIQUE,
        call_sign VARCHAR(50),
        flag VARCHAR(100),
        vessel_type_id INT,
        build_year INT,
        gross_tonnage DECIMAL(15,2),
        status VARCHAR(20) DEFAULT 'Active',
        deleted_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vessel_type_id) REFERENCES vessel_type(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_department (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vessel_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(50) NOT NULL,
        description TEXT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vessel_id) REFERENCES vessel(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_maintenance_job (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        estimated_hours DECIMAL(8,2),
        procedures TEXT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_component (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vessel_id INT NOT NULL,
        department_id INT,
        parent_id INT,
        name VARCHAR(200) NOT NULL,
        code VARCHAR(50) NOT NULL,
        component_type VARCHAR(100),
        manufacturer VARCHAR(100),
        model VARCHAR(100),
        serial_number VARCHAR(100),
        running_hours DECIMAL(12,2),
        status VARCHAR(20) DEFAULT 'Active',
        deleted_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vessel_id) REFERENCES vessel(id),
        FOREIGN KEY (department_id) REFERENCES pms_department(id),
        FOREIGN KEY (parent_id) REFERENCES pms_component(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_maintenance_schedule (
        id INT AUTO_INCREMENT PRIMARY KEY,
        component_id INT NOT NULL,
        maintenance_job_id INT NOT NULL,
        vessel_id INT NOT NULL,
        interval_type VARCHAR(50) NOT NULL,
        interval_value INT NOT NULL,
        last_done_at TIMESTAMP NULL,
        last_done_hours DECIMAL(12,2),
        next_due_at TIMESTAMP NULL,
        next_due_hours DECIMAL(12,2),
        is_overdue TINYINT(1) DEFAULT 0,
        status VARCHAR(20) DEFAULT 'Active',
        deleted_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (component_id) REFERENCES pms_component(id),
        FOREIGN KEY (maintenance_job_id) REFERENCES pms_maintenance_job(id),
        FOREIGN KEY (vessel_id) REFERENCES vessel(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS role (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_user (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(200) NOT NULL,
        role_id INT NOT NULL,
        is_active TINYINT(1) DEFAULT 1,
        last_login_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (role_id) REFERENCES role(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_work_order (
        id INT AUTO_INCREMENT PRIMARY KEY,
        wo_number VARCHAR(50) NOT NULL UNIQUE,
        vessel_id INT NOT NULL,
        component_id INT,
        maintenance_job_id INT,
        assigned_to_id INT,
        priority VARCHAR(20) DEFAULT 'Normal',
        status VARCHAR(30) DEFAULT 'Pending',
        scheduled_date DATE,
        completed_at TIMESTAMP NULL,
        job_instructions TEXT,
        completion_report TEXT,
        deleted_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vessel_id) REFERENCES vessel(id),
        FOREIGN KEY (component_id) REFERENCES pms_component(id),
        FOREIGN KEY (maintenance_job_id) REFERENCES pms_maintenance_job(id),
        FOREIGN KEY (assigned_to_id) REFERENCES pms_user(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_maintenance_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        component_id INT NOT NULL,
        work_order_id INT,
        maintenance_job_id INT,
        performed_by_id INT,
        performed_at DATETIME NOT NULL,
        running_hours DECIMAL(12,2),
        job_outcome VARCHAR(50) DEFAULT 'Success',
        remarks TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (component_id) REFERENCES pms_component(id),
        FOREIGN KEY (work_order_id) REFERENCES pms_work_order(id),
        FOREIGN KEY (maintenance_job_id) REFERENCES pms_maintenance_job(id),
        FOREIGN KEY (performed_by_id) REFERENCES pms_user(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS pms_spare_part (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(200) NOT NULL,
        current_stock DECIMAL(12,2) DEFAULT 0,
        min_stock DECIMAL(12,2) DEFAULT 0,
        unit VARCHAR(20) DEFAULT 'PCS',
        location VARCHAR(200),
        vessel_id INT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vessel_id) REFERENCES vessel(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT,
        date DATE NOT NULL,
        check_in TIME,
        check_out TIME,
        hours DECIMAL(5,2),
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS leave_record (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT,
        leave_type VARCHAR(50),
        from_date DATE,
        to_date DATE,
        days INT,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS payroll (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT,
        month VARCHAR(50),
        basic DECIMAL(15,2) DEFAULT 0,
        allowances DECIMAL(15,2) DEFAULT 0,
        deductions DECIMAL(15,2) DEFAULT 0,
        net_salary DECIMAL(15,2) DEFAULT 0,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employee(id)
      )
    `);

    // Assets
    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_master (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        category_id INT,
        brand VARCHAR(100),
        model VARCHAR(100),
        unit_id INT,
        hsn_code_id INT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES category(id),
        FOREIGN KEY (unit_id) REFERENCES unit(id),
        FOREIGN KEY (hsn_code_id) REFERENCES hsn_code(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset (
        id INT AUTO_INCREMENT PRIMARY KEY,
        asset_master_id INT,
        serial_no VARCHAR(100),
        location_id INT,
        purchase_date DATE,
        purchase_invoice VARCHAR(100),
        purchase_value DECIMAL(15,2) DEFAULT 0,
        current_value DECIMAL(15,2) DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (asset_master_id) REFERENCES asset_master(id),
        FOREIGN KEY (location_id) REFERENCES location(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_assign (
        id INT AUTO_INCREMENT PRIMARY KEY,
        asset_id INT,
        employee_id INT,
        department_id INT,
        location_id INT,
        assign_date DATE,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (asset_id) REFERENCES asset(id),
        FOREIGN KEY (employee_id) REFERENCES employee(id),
        FOREIGN KEY (department_id) REFERENCES department(id),
        FOREIGN KEY (location_id) REFERENCES location(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_transfer (
        id INT AUTO_INCREMENT PRIMARY KEY,
        asset_id INT,
        from_location_id INT,
        to_location_id INT,
        from_employee_id INT,
        to_employee_id INT,
        transfer_date DATE,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (asset_id) REFERENCES asset(id),
        FOREIGN KEY (from_location_id) REFERENCES location(id),
        FOREIGN KEY (to_location_id) REFERENCES location(id),
        FOREIGN KEY (from_employee_id) REFERENCES employee(id),
        FOREIGN KEY (to_employee_id) REFERENCES employee(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_return (
        id INT AUTO_INCREMENT PRIMARY KEY,
        asset_id INT,
        returned_by INT,
        return_date DATE,
        condition_status VARCHAR(50),
        reason TEXT,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (asset_id) REFERENCES asset(id),
        FOREIGN KEY (returned_by) REFERENCES employee(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_service (
        id INT AUTO_INCREMENT PRIMARY KEY,
        asset_id INT,
        service_type VARCHAR(100),
        due_date DATE,
        last_service_date DATE,
        vendor VARCHAR(200),
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (asset_id) REFERENCES asset(id)
      )
    `);

    // Trading
    await connection.query(`
      CREATE TABLE IF NOT EXISTS hire_asset (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ref_no VARCHAR(100) NOT NULL,
        asset_name VARCHAR(200),
        vendor_id INT,
        hire_date DATE,
        return_date DATE,
        rate DECIMAL(15,2) DEFAULT 0,
        qty INT DEFAULT 1,
        amount DECIMAL(15,2) DEFAULT 0,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendor(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_in (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ref_no VARCHAR(100) NOT NULL,
        asset_name VARCHAR(200),
        vendor_id INT,
        date DATE,
        qty INT DEFAULT 1,
        rate DECIMAL(15,2) DEFAULT 0,
        amount DECIMAL(15,2) DEFAULT 0,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendor(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS asset_out (
        id INT AUTO_INCREMENT PRIMARY KEY,
        invoice VARCHAR(100),
        asset_name VARCHAR(200),
        customer_id INT,
        date DATE,
        due_date DATE,
        qty INT DEFAULT 1,
        rate DECIMAL(15,2) DEFAULT 0,
        amount DECIMAL(15,2) DEFAULT 0,
        remark TEXT,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customer(id)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS hire_asset_assign (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ref_no VARCHAR(100),
        asset_name VARCHAR(200),
        assigned_to VARCHAR(200),
        location VARCHAR(200),
        assign_date DATE,
        expected_return DATE,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS hire_asset_transfer (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ref_no VARCHAR(100),
        asset_name VARCHAR(200),
        from_location VARCHAR(200),
        to_location VARCHAR(200),
        from_person VARCHAR(200),
        to_person VARCHAR(200),
        transfer_date DATE,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS hire_asset_return (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ref_no VARCHAR(100),
        asset_name VARCHAR(200),
        returned_by VARCHAR(200),
        return_date DATE,
        condition_status VARCHAR(50),
        charges DECIMAL(15,2) DEFAULT 0,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Daily Equipment Log & Fuel Consumption
    await connection.query(`
      CREATE TABLE IF NOT EXISTS daily_equipment_log (
        id INT AUTO_INCREMENT PRIMARY KEY,
        company VARCHAR(200),
        mob_date DATE,
        project VARCHAR(200),
        location VARCHAR(200),
        log_date DATE,
        vendor_name VARCHAR(200),
        equipment_type VARCHAR(200),
        equipment_id_no VARCHAR(100),
        running_hrs_agreement DECIMAL(10,2),
        total_manpower INT DEFAULT 0,
        operator_name VARCHAR(200),
        field_engineer_name VARCHAR(200),
        client_name VARCHAR(200),
        remarks TEXT,
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS daily_equipment_log_detail (
        id INT AUTO_INCREMENT PRIMARY KEY,
        log_id INT,
        shift VARCHAR(20),
        start_time TIME,
        end_time TIME,
        working_hrs DECIMAL(10,2) DEFAULT 0,
        breakdown_hrs DECIMAL(10,2) DEFAULT 0,
        idle_hrs DECIMAL(10,2) DEFAULT 0,
        fuel_issued_l DECIMAL(12,2) DEFAULT 0,
        fuel_level_start DECIMAL(12,2),
        fuel_level_end DECIMAL(12,2),
        oil_level VARCHAR(50),
        meter_start DECIMAL(12,2),
        meter_end DECIMAL(12,2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (log_id) REFERENCES daily_equipment_log(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS equipment_log_manpower (
        id INT AUTO_INCREMENT PRIMARY KEY,
        log_id INT,
        shift VARCHAR(20),
        name VARCHAR(200),
        mobile_no VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (log_id) REFERENCES daily_equipment_log(id) ON DELETE CASCADE
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS fuel_consumption_record (
        id INT AUTO_INCREMENT PRIMARY KEY,
        record_date DATE,
        equipment_vessel_name VARCHAR(200),
        rob_today_ltr DECIMAL(12,2) DEFAULT 0,
        daily_consumption_ltr DECIMAL(12,2) DEFAULT 0,
        running_hrs_per_day DECIMAL(10,2) DEFAULT 0,
        qty_received_ltr DECIMAL(12,2) DEFAULT 0,
        received_from_vessel VARCHAR(200),
        qty_transferred_ltr DECIMAL(12,2) DEFAULT 0,
        delivered_to_vessel VARCHAR(200),
        organization_name VARCHAR(200),
        remarks TEXT,
        report_month VARCHAR(20),
        validated_by VARCHAR(200),
        status VARCHAR(20) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed initial data (country, state, city)
    console.log('Seeding initial data...');
    const [countryRows] = await connection.query('SELECT COUNT(*) as c FROM country');
    if (countryRows[0].c === 0) {
      for (const [code, name, iso_code] of countries) {
        await connection.query(
          'INSERT INTO country (code, name, iso_code, status) VALUES (?, ?, ?, ?)',
          [code, name, iso_code, 'Active']
        );
      }
      console.log('  - Countries seeded');
    }
    const [stateRows] = await connection.query('SELECT COUNT(*) as c FROM state');
    if (stateRows[0].c === 0) {
      const [[india]] = await connection.query('SELECT id FROM country WHERE code = ?', ['IN']);
      const indiaId = india?.id || 1;
      await connection.query(`
        INSERT INTO state (code, name, country_id, status) VALUES
        ('MH', 'Maharashtra', ?, 'Active'),
        ('DL', 'Delhi', ?, 'Active'),
        ('KA', 'Karnataka', ?, 'Active'),
        ('TN', 'Tamil Nadu', ?, 'Active'),
        ('GJ', 'Gujarat', ?, 'Active'),
        ('TS', 'Telangana', ?, 'Active'),
        ('UP', 'Uttar Pradesh', ?, 'Active'),
        ('WB', 'West Bengal', ?, 'Active'),
        ('RJ', 'Rajasthan', ?, 'Active')
      `, [indiaId, indiaId, indiaId, indiaId, indiaId, indiaId, indiaId, indiaId, indiaId]);
      console.log('  - States seeded');
    }
    const [cityRows] = await connection.query('SELECT COUNT(*) as c FROM city');
    if (cityRows[0].c === 0) {
      const [states] = await connection.query('SELECT id, name FROM state');
      const stateMap = Object.fromEntries(states.map((s) => [s.name, s.id]));
      const cities = [
        ['Mumbai', 'Maharashtra'],
        ['Delhi', 'Delhi'],
        ['Bangalore', 'Karnataka'],
        ['Pune', 'Maharashtra'],
        ['Chennai', 'Tamil Nadu'],
        ['Hyderabad', 'Telangana'],
        ['Ahmedabad', 'Gujarat'],
        ['Kolkata', 'West Bengal'],
        ['Jaipur', 'Rajasthan'],
        ['Lucknow', 'Uttar Pradesh'],
      ];
      for (const [cityName, stateName] of cities) {
        const stateId = stateMap[stateName] || null;
        await connection.query('INSERT INTO city (name, state_id, status) VALUES (?, ?, ?)', [cityName, stateId, 'Active']);
      }
      console.log('  - Cities seeded');
    }
    const [locationRows] = await connection.query('SELECT COUNT(*) as c FROM location');
    if (locationRows[0].c === 0) {
      const [cities] = await connection.query('SELECT id, name FROM city');
      const cityMap = Object.fromEntries(cities.map((c) => [c.name, c.id]));
      const locations = [
        ['Head Office', '123 Business Park, Mumbai', 'Mumbai', '400001'],
        ['Branch Office - Delhi', '456 Corporate Tower, Delhi', 'Delhi', '110001'],
        ['Warehouse - Pune', '789 Industrial Area, Pune', 'Pune', '411001'],
        ['Regional Office - Bangalore', '321 Tech Park, Bangalore', 'Bangalore', '560001'],
        ['Distribution Center - Hyderabad', '654 Logistics Hub, Hyderabad', 'Hyderabad', '500001'],
      ];
      for (const [name, address, cityName, pincode] of locations) {
        const cityId = cityMap[cityName] || null;
        await connection.query(
          'INSERT INTO location (name, address, city_id, pincode, status) VALUES (?, ?, ?, ?, ?)',
          [name, address, cityId, pincode, 'Active']
        );
      }
      console.log('  - Locations seeded');
    }
    const [companyRows] = await connection.query('SELECT COUNT(*) as c FROM company');
    if (companyRows[0].c === 0) {
      await connection.query(`
        INSERT INTO company (name, code, registration_no, gstin, status) VALUES
        ('MEKA Industries Ltd', 'MEKA001', 'U12345MH2020PLC123456', '27AABCU9603R1ZM', 'Active'),
        ('MEKA Construction Pvt Ltd', 'MEKA002', 'U45678DL2021PTC234567', '07AABCU9603R2ZN', 'Active'),
        ('MEKA Infrastructure Ltd', 'MEKA003', 'U78901KA2022PLC345678', '29AABCU9603R3ZO', 'Active')
      `);
      console.log('  - Companies seeded');
    }
    const [branchRows] = await connection.query('SELECT COUNT(*) as c FROM branch');
    if (branchRows[0].c === 0) {
      const [companies] = await connection.query('SELECT id, name FROM company');
      const [locations] = await connection.query('SELECT id, name FROM location');
      const companyMap = Object.fromEntries(companies.map((c) => [c.name, c.id]));
      const locationMap = Object.fromEntries(locations.map((l) => [l.name, l.id]));
      const branches = [
        ['Mumbai Branch', 'BR001', 'MEKA Industries Ltd', 'Head Office', 'Rajesh Kumar'],
        ['Delhi Branch', 'BR002', 'MEKA Industries Ltd', 'Branch Office - Delhi', 'Priya Sharma'],
        ['Pune Branch', 'BR003', 'MEKA Construction Pvt Ltd', 'Warehouse - Pune', 'Amit Patel'],
        ['Bangalore Branch', 'BR004', 'MEKA Infrastructure Ltd', 'Regional Office - Bangalore', 'Sneha Reddy'],
      ];
      for (const [name, code, companyName, locationName, manager] of branches) {
        const companyId = companyMap[companyName] || null;
        const locationId = locationMap[locationName] || null;
        await connection.query(
          'INSERT INTO branch (name, code, company_id, location_id, manager, status) VALUES (?, ?, ?, ?, ?, ?)',
          [name, code, companyId, locationId, manager, 'Active']
        );
      }
      console.log('  - Branches seeded');
    }
    const [deptRows] = await connection.query('SELECT COUNT(*) as c FROM department');
    if (deptRows[0].c === 0) {
      const [branches] = await connection.query('SELECT id, name FROM branch');
      const branchMap = Object.fromEntries(branches.map((b) => [b.name, b.id]));
      const departments = [
        ['Finance', 'FIN', 'Mumbai Branch', 'Vikram Singh', 25],
        ['Human Resources', 'HR', 'Mumbai Branch', 'Anita Desai', 15],
        ['Operations', 'OPS', 'Mumbai Branch', 'Ramesh Iyer', 50],
        ['Sales & Marketing', 'S&M', 'Delhi Branch', 'Kavita Mehta', 30],
        ['IT & Technology', 'IT', 'Bangalore Branch', 'Arjun Nair', 40],
        ['Procurement', 'PROC', 'Pune Branch', 'Sunil Joshi', 20],
      ];
      for (const [name, code, branchName, head, employees] of departments) {
        const branchId = branchMap[branchName] || null;
        await connection.query(
          'INSERT INTO department (name, code, branch_id, head, employees, status) VALUES (?, ?, ?, ?, ?, ?)',
          [name, code, branchId, head, employees, 'Active']
        );
      }
      console.log('  - Departments seeded');
    }
    const [desigRows] = await connection.query('SELECT COUNT(*) as c FROM designation');
    if (desigRows[0].c === 0) {
      const designations = [
        ['Chief Executive Officer', 'CEO', 'C-Level', 'Executive', 'Active'],
        ['Chief Financial Officer', 'CFO', 'C-Level', 'Finance', 'Active'],
        ['General Manager', 'GM', 'Senior', 'Operations', 'Active'],
        ['Manager', 'MGR', 'Middle', 'All', 'Active'],
        ['Senior Executive', 'SE', 'Junior', 'All', 'Active'],
        ['Executive', 'EXE', 'Junior', 'All', 'Active'],
        ['Assistant', 'AST', 'Entry', 'All', 'Active'],
      ];
      for (const [name, code, level, department, status] of designations) {
        await connection.query(
          'INSERT INTO designation (name, code, level, department, status) VALUES (?, ?, ?, ?, ?)',
          [name, code, level, department, status]
        );
      }
      console.log('  - Designations seeded');
    }
    const [ahRows] = await connection.query('SELECT COUNT(*) as c FROM account_header');
    if (ahRows[0].c === 0) {
      const accountHeaders = [
        ['AH001', 'Fixed Assets', 'Asset', 'Non-Current', 'Active'],
        ['AH002', 'Current Assets', 'Asset', 'Current', 'Active'],
        ['AH003', 'Capital', 'Equity', 'Equity', 'Active'],
        ['AH004', 'Revenue', 'Income', 'Income', 'Active'],
        ['AH005', 'Expenses', 'Expense', 'Expense', 'Active'],
        ['AH006', 'Liabilities', 'Liability', 'Current', 'Active'],
      ];
      for (const [code, name, type, category, status] of accountHeaders) {
        await connection.query(
          'INSERT INTO account_header (code, name, type, category, status) VALUES (?, ?, ?, ?, ?)',
          [code, name, type, category, status]
        );
      }
      console.log('  - Account headers seeded');
    }
    const [custRows] = await connection.query('SELECT COUNT(*) as c FROM customer');
    if (custRows[0].c === 0) {
      const customers = [
        ['CUST001', 'Ashutosh Enterprise', 'Ashutosh Kumar', '+91-9876543210', 'ashutosh@enterprise.com', '27AABCU9603R1ZM', 'Mumbai', 'Active'],
        ['CUST002', 'Dynamic Enterprise', 'Rajesh Mehta', '+91-9876543211', 'rajesh@dynamic.com', '07AABCU9603R2ZN', 'Delhi', 'Active'],
        ['CUST003', 'Tech Solutions Ltd', 'Priya Sharma', '+91-9876543212', 'priya@techsol.com', '29AABCU9603R3ZO', 'Bangalore', 'Active'],
        ['CUST004', 'Global Industries', 'Amit Patel', '+91-9876543213', 'amit@global.com', '24AABCU9603R4ZP', 'Pune', 'Active'],
        ['CUST005', 'Prime Construction', 'Sneha Reddy', '+91-9876543214', 'sneha@prime.com', '36AABCU9603R5ZQ', 'Hyderabad', 'Active'],
      ];
      for (const [code, name, contact, phone, email, gstin, city, status] of customers) {
        await connection.query(
          'INSERT INTO customer (code, name, contact, phone, email, gstin, city, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [code, name, contact, phone, email, gstin, city, status]
        );
      }
      console.log('  - Customers seeded');
    }
    const [vendRows] = await connection.query('SELECT COUNT(*) as c FROM vendor');
    if (vendRows[0].c === 0) {
      const vendors = [
        ['VEND001', 'Deependra Kumar', 'Deependra Kumar', '+91-9876543220', 'deependra@vendor.com', '27AABCU9603V1ZM', 'Mumbai', 'Active'],
        ['VEND002', 'Dinesh Enterprise', 'Dinesh Patel', '+91-9876543221', 'dinesh@enterprise.com', '07AABCU9603V2ZN', 'Delhi', 'Active'],
        ['VEND003', 'ABC Construction Equipment', 'Vikram Singh', '+91-9876543222', 'vikram@abc.com', '29AABCU9603V3ZO', 'Bangalore', 'Active'],
        ['VEND004', 'Heavy Machinery Co.', 'Ramesh Iyer', '+91-9876543223', 'ramesh@heavy.com', '24AABCU9603V4ZP', 'Pune', 'Active'],
        ['VEND005', 'BuildTech Solutions', 'Kavita Mehta', '+91-9876543224', 'kavita@buildtech.com', '36AABCU9603V5ZQ', 'Hyderabad', 'Active'],
      ];
      for (const [code, name, contact, phone, email, gstin, city, status] of vendors) {
        await connection.query(
          'INSERT INTO vendor (code, name, contact, phone, email, gstin, city, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [code, name, contact, phone, email, gstin, city, status]
        );
      }
      console.log('  - Vendors seeded');
    }
    const [genRows] = await connection.query('SELECT COUNT(*) as c FROM general');
    if (genRows[0].c === 0) {
      const generals = [
        ['GEN001', 'General Settings', 'System', 'Default', 'Active'],
        ['GEN002', 'Default Currency', 'Financial', 'INR', 'Active'],
        ['GEN003', 'Default Financial Year', 'Financial', '2024-2025', 'Active'],
        ['GEN004', 'Company Logo', 'System', 'logo.png', 'Active'],
        ['GEN005', 'Email Settings', 'Communication', 'smtp.gmail.com', 'Active'],
      ];
      for (const [code, name, category, value, status] of generals) {
        await connection.query(
          'INSERT INTO general (code, name, category, value, status) VALUES (?, ?, ?, ?, ?)',
          [code, name, category, value, status]
        );
      }
      console.log('  - General settings seeded');
    }
    const [unitRows] = await connection.query('SELECT COUNT(*) as c FROM unit');
    if (unitRows[0].c === 0) {
      const units = [
        ['UNIT001', 'Piece', 'PCS', 'Count', 'Active'],
        ['UNIT002', 'Kilogram', 'KG', 'Weight', 'Active'],
        ['UNIT003', 'Meter', 'M', 'Length', 'Active'],
        ['UNIT004', 'Liter', 'L', 'Volume', 'Active'],
        ['UNIT005', 'Square Meter', 'SQ M', 'Area', 'Active'],
        ['UNIT006', 'Cubic Meter', 'CUM', 'Volume', 'Active'],
      ];
      for (const [code, name, symbol, type, status] of units) {
        await connection.query(
          'INSERT INTO unit (code, name, symbol, type, status) VALUES (?, ?, ?, ?, ?)',
          [code, name, symbol, type, status]
        );
      }
      console.log('  - Units seeded');
    }
    const [termsRows] = await connection.query('SELECT COUNT(*) as c FROM terms');
    if (termsRows[0].c === 0) {
      const terms = [
        ['TERM001', 'Net 30', 30, 'Payment due within 30 days', 'Active'],
        ['TERM002', 'Net 60', 60, 'Payment due within 60 days', 'Active'],
        ['TERM003', 'Due on Receipt', 0, 'Payment due immediately', 'Active'],
        ['TERM004', 'Net 15', 15, 'Payment due within 15 days', 'Active'],
        ['TERM005', 'Net 45', 45, 'Payment due within 45 days', 'Active'],
      ];
      for (const [code, name, days, description, status] of terms) {
        await connection.query(
          'INSERT INTO terms (code, name, days, description, status) VALUES (?, ?, ?, ?, ?)',
          [code, name, days, description, status]
        );
      }
      console.log('  - Terms seeded');
    }
    const [taxRows] = await connection.query('SELECT COUNT(*) as c FROM tax');
    if (taxRows[0].c === 0) {
      const taxes = [
        ['TAX001', 'GST 5%', 5, 'GST', 'Active'],
        ['TAX002', 'GST 12%', 12, 'GST', 'Active'],
        ['TAX003', 'GST 18%', 18, 'GST', 'Active'],
        ['TAX004', 'GST 28%', 28, 'GST', 'Active'],
        ['TAX005', 'IGST 18%', 18, 'IGST', 'Active'],
      ];
      for (const [code, name, rate, type, status] of taxes) {
        await connection.query(
          'INSERT INTO tax (code, name, rate, type, status) VALUES (?, ?, ?, ?, ?)',
          [code, name, rate, type, status]
        );
      }
      console.log('  - Taxes seeded');
    }
    const [hsnRows] = await connection.query('SELECT COUNT(*) as c FROM hsn_code');
    if (hsnRows[0].c === 0) {
      const hsnCodes = [
        ['8429', 'Self-propelled bulldozers, excavators, road rollers', 18, 'Active'],
        ['8704', 'Motor vehicles for transport of goods', 28, 'Active'],
        ['8414', 'Air or vacuum pumps, compressors and fans', 18, 'Active'],
        ['8474', 'Machinery for sorting, crushing, grinding', 18, 'Active'],
        ['8701', 'Tractors', 12, 'Active'],
      ];
      for (const [code, description, gstRate, status] of hsnCodes) {
        await connection.query(
          'INSERT INTO hsn_code (code, description, gst_rate, status) VALUES (?, ?, ?, ?)',
          [code, description, gstRate, status]
        );
      }
      console.log('  - HSN codes seeded');
    }
    const [catRows] = await connection.query('SELECT COUNT(*) as c FROM category');
    if (catRows[0].c === 0) {
      await connection.query(`
        INSERT INTO category (code, name, parent_id, status) VALUES
        ('CAT001', 'Construction Equipment', NULL, 'Active'),
        ('CAT002', 'Vehicles', NULL, 'Active'),
        ('CAT003', 'Excavators', 1, 'Active'),
        ('CAT004', 'Cranes', 1, 'Active'),
        ('CAT005', 'Cars', 2, 'Active'),
        ('CAT006', 'Trucks', 2, 'Active')
      `);
      console.log('  - Categories seeded');
    }
    const [prodRows] = await connection.query('SELECT COUNT(*) as c FROM product');
    if (prodRows[0].c === 0) {
      const [cats] = await connection.query('SELECT id, name FROM category');
      const [units] = await connection.query('SELECT id, name, symbol FROM unit');
      const [hsn] = await connection.query('SELECT id, code FROM hsn_code');
      const catMap = Object.fromEntries(cats.map((c) => [c.name, c.id]));
      const unitMap = Object.fromEntries([...units.map((u) => [u.name, u.id]), ...units.map((u) => [u.symbol, u.id])]);
      const hsnMap = Object.fromEntries(hsn.map((h) => [h.code, h.id]));
      const products = [
        ['PROD001', 'JCB Excavator 220', 'Excavators', 'Piece', '8429', 2500000],
        ['PROD002', 'TATA Truck 407', 'Trucks', 'Piece', '8704', 850000],
        ['PROD003', 'Crane 50 Ton', 'Cranes', 'Piece', '8429', 15000000],
        ['PROD004', 'Concrete Mixer', 'Construction Equipment', 'Piece', '8474', 450000],
        ['PROD005', 'TATA Car F2 Hold', 'Cars', 'Piece', '8704', 459723],
      ];
      for (const [code, name, catName, unitName, hsnCode, price] of products) {
        const catId = catMap[catName] || null;
        const unitId = unitMap[unitName] || unitMap['PCS'] || null;
        const hsnId = hsnMap[hsnCode] || null;
        await connection.query(
          'INSERT INTO product (code, name, category_id, unit_id, hsn_code_id, price, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [code, name, catId, unitId, hsnId, price, 'Active']
        );
      }
      console.log('  - Products seeded');
    }
    const [plRows] = await connection.query('SELECT COUNT(*) as c FROM price_list');
    if (plRows[0].c === 0) {
      const priceLists = [
        ['PL001', 'Standard Price List', '2024-01-01', '2024-12-31', 50, 'Active'],
        ['PL002', 'Wholesale Price List', '2024-01-01', '2024-12-31', 45, 'Active'],
        ['PL003', 'Retail Price List', '2024-01-01', '2024-12-31', 50, 'Active'],
        ['PL004', 'Special Price List', '2024-06-01', '2024-06-30', 20, 'Active'],
      ];
      for (const [code, name, validFrom, validTo, productsCount, status] of priceLists) {
        await connection.query(
          'INSERT INTO price_list (code, name, valid_from, valid_to, products_count, status) VALUES (?, ?, ?, ?, ?, ?)',
          [code, name, validFrom, validTo, productsCount, status]
        );
      }
      console.log('  - Price lists seeded');
    }
    const [apRows] = await connection.query('SELECT COUNT(*) as c FROM asset_parameter');
    if (apRows[0].c === 0) {
      const params = [
        ['AP001', 'Depreciation Rate', 'Percentage', '15.00', 'Active'],
        ['AP002', 'Useful Life (Years)', 'Number', '10', 'Active'],
        ['AP003', 'Residual Value %', 'Percentage', '5.00', 'Active'],
        ['AP004', 'Insurance Required', 'Boolean', 'Yes', 'Active'],
        ['AP005', 'Maintenance Schedule', 'Text', 'Monthly', 'Active'],
      ];
      for (const [code, name, type, value, status] of params) {
        await connection.query(
          'INSERT INTO asset_parameter (code, name, type, value, status) VALUES (?, ?, ?, ?, ?)',
          [code, name, type, value, status]
        );
      }
      console.log('  - Asset parameters seeded');
    }
    const [apdRows] = await connection.query('SELECT COUNT(*) as c FROM asset_parameter_details');
    if (apdRows[0].c === 0) {
      const [[p1]] = await connection.query('SELECT id FROM asset_parameter WHERE code = ?', ['AP001']);
      const [[p2]] = await connection.query('SELECT id FROM asset_parameter WHERE code = ?', ['AP002']);
      const [[p3]] = await connection.query('SELECT id FROM asset_parameter WHERE code = ?', ['AP003']);
      const details = [
        [p1?.id, 'Vehicle', '20.00', '%', 'Active'],
        [p1?.id, 'Machinery', '15.00', '%', 'Active'],
        [p2?.id, 'Vehicle', '8', 'Years', 'Active'],
        [p2?.id, 'Machinery', '10', 'Years', 'Active'],
        [p3?.id, 'Vehicle', '10.00', '%', 'Active'],
      ];
      for (const [paramId, assetType, value, unit, status] of details) {
        if (paramId) {
          await connection.query(
            'INSERT INTO asset_parameter_details (parameter_id, asset_type, value, unit, status) VALUES (?, ?, ?, ?, ?)',
            [paramId, assetType, value, unit, status]
          );
        }
      }
      console.log('  - Asset parameter details seeded');
    }
    const [itaRows] = await connection.query('SELECT COUNT(*) as c FROM income_tax_act');
    if (itaRows[0].c === 0) {
      const ita = [
        ['32', 'Depreciation on assets', '15%', '2020-04-01', 'Active'],
        ['43B', 'Deduction of certain expenses only on payment', 'N/A', '2024-04-01', 'Active'],
        ['80C', 'Deduction in respect of life insurance premia, etc.', 'Up to ₹1.5L', '2023-04-01', 'Active'],
        ['194A', 'TDS on interest other than interest on securities', '10%', '2020-04-01', 'Active'],
      ];
      for (const [section, description, rate, applicableFrom, status] of ita) {
        await connection.query(
          'INSERT INTO income_tax_act (section, description, rate, applicable_from, status) VALUES (?, ?, ?, ?, ?)',
          [section, description, rate, applicableFrom, status]
        );
      }
      console.log('  - Income tax act seeded');
    }
    const [caRows] = await connection.query('SELECT COUNT(*) as c FROM company_act');
    if (caRows[0].c === 0) {
      const ca = [
        ['2(20)', 'Definition of Company', 'Active'],
        ['135', 'Corporate Social Responsibility', 'Active'],
        ['149', 'Company to have Board of Directors', 'Active'],
        ['186', 'Loan and investment by company', 'Active'],
        ['188', 'Related party transactions', 'Active'],
      ];
      for (const [section, description, status] of ca) {
        await connection.query(
          'INSERT INTO company_act (section, description, status) VALUES (?, ?, ?)',
          [section, description, status]
        );
      }
      console.log('  - Company act seeded');
    }
    const [amRows] = await connection.query('SELECT COUNT(*) as c FROM asset_master');
    if (amRows[0].c === 0) {
      const [cats] = await connection.query('SELECT id, name FROM category');
      const [units] = await connection.query('SELECT id, symbol FROM unit');
      const [hsn] = await connection.query('SELECT id, code FROM hsn_code');
      const catMap = Object.fromEntries(cats.map((c) => [c.name, c.id]));
      const unitMap = Object.fromEntries(units.map((u) => [u.symbol, u.id]));
      const hsnMap = Object.fromEntries(hsn.map((h) => [h.code, h.id]));
      const masters = [
        ['AST/0001', 'Batching Plant', 'Construction Equipment', 'Schwing Stetter', 'CP 30', 'PCS', '8429'],
        ['AST/0002', 'Car 40010', 'Cars', 'TATA', 'F2 Hold', 'PCS', '8704'],
        ['AST/0003', 'Car 20000', 'Cars', 'TATA', '450FT', 'PCS', '8704'],
        ['AST/0004', 'Excavator', 'Excavators', 'Caterpillar', '320D', 'PCS', '8429'],
        ['AST/0005', 'Dump Truck', 'Trucks', 'Ashok Leyland', 'U-Truck 2523', 'PCS', '8704'],
      ];
      for (const [code, name, catName, brand, model, unitSym, hsnCode] of masters) {
        const catId = catMap[catName] || null;
        const unitId = unitMap[unitSym] || null;
        const hsnId = hsnMap[hsnCode] || null;
        await connection.query(
          'INSERT INTO asset_master (code, name, category_id, brand, model, unit_id, hsn_code_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [code, name, catId, brand, model, unitId, hsnId, 'Active']
        );
      }
      console.log('  - Asset masters seeded');
    }
    const [aRows] = await connection.query('SELECT COUNT(*) as c FROM asset');
    if (aRows[0].c === 0) {
      const [masters] = await connection.query('SELECT id, code, name FROM asset_master');
      const [locs] = await connection.query('SELECT id, name FROM location');
      const masterMap = Object.fromEntries(masters.map((m) => [m.code, m.id]));
      const locMap = Object.fromEntries(locs.map((l) => [l.name, l.id]));
      const assets = [
        ['AST/0001', 'Mumbai Office', '2020-01-15', 'INV-001', 2500000, 2000000],
        ['AST/0002', 'Delhi Branch', '2020-04-15', 'INV-002', 459723, 350000],
        ['AST/0003', 'Pune Branch', '2021-10-06', 'INV-003', 459723, 400000],
        ['AST/0004', 'Bangalore Site', '2021-05-22', 'INV-004', 2500000, 2200000],
        ['AST/0005', 'Mumbai Warehouse', '2022-03-10', 'INV-005', 850000, 750000],
      ];
      for (const [code, locName, purchaseDate, invoice, purchaseValue, currentValue] of assets) {
        const masterId = masterMap[code] || null;
        const locId = locMap[locName] || null;
        if (masterId) {
          await connection.query(
            'INSERT INTO asset (asset_master_id, serial_no, location_id, purchase_date, purchase_invoice, purchase_value, current_value, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [masterId, code + '-001', locId, purchaseDate, invoice, purchaseValue, currentValue, 'Active']
          );
        }
      }
      console.log('  - Assets seeded');
    }
    const [empRows] = await connection.query('SELECT COUNT(*) as c FROM employee');
    if (empRows[0].c === 0) {
      const [desigs] = await connection.query('SELECT id, name FROM designation');
      const [depts] = await connection.query('SELECT id, name FROM department');
      const [branches] = await connection.query('SELECT id, name FROM branch');
      const desigMap = Object.fromEntries(desigs.map((d) => [d.name, d.id]));
      const deptMap = Object.fromEntries(depts.map((d) => [d.name, d.id]));
      const branchMap = Object.fromEntries(branches.map((b) => [b.name, b.id]));
      const employees = [
        ['EMP001', 'Rajesh Kumar', 'General Manager', 'Operations', 'Mumbai Branch', 'rajesh@meka.com', '+91-9876543301'],
        ['EMP002', 'Priya Sharma', 'Manager', 'Sales & Marketing', 'Delhi Branch', 'priya@meka.com', '+91-9876543302'],
        ['EMP003', 'Amit Patel', 'Manager', 'Procurement', 'Pune Branch', 'amit@meka.com', '+91-9876543303'],
        ['EMP004', 'Sneha Reddy', 'Senior Executive', 'IT & Technology', 'Bangalore Branch', 'sneha@meka.com', '+91-9876543304'],
        ['EMP005', 'Vikram Singh', 'Chief Financial Officer', 'Finance', 'Mumbai Branch', 'vikram@meka.com', '+91-9876543305'],
      ];
      for (const [code, name, desigName, deptName, branchName, email, phone] of employees) {
        const desigId = desigMap[desigName] || null;
        const deptId = deptMap[deptName] || null;
        const branchId = branchMap[branchName] || null;
        await connection.query(
          'INSERT INTO employee (code, name, designation_id, department_id, branch_id, email, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [code, name, desigId, deptId, branchId, email, phone, 'Active']
        );
      }
      console.log('  - Employees seeded');
    }
    const [payRows] = await connection.query('SELECT COUNT(*) as c FROM payroll');
    if (payRows[0].c === 0) {
      const [[emp1]] = await connection.query('SELECT id FROM employee WHERE code = ?', ['EMP001']);
      if (emp1) {
        await connection.query(
          'INSERT INTO payroll (employee_id, month, basic, allowances, deductions, net_salary, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [emp1.id, 'January 2024', 50000, 15000, 5000, 60000, 'Paid']
        );
        await connection.query(
          'INSERT INTO payroll (employee_id, month, basic, allowances, deductions, net_salary, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [emp1.id, 'February 2024', 50000, 15000, 5000, 60000, 'Pending']
        );
      }
      console.log('  - Payroll seeded');
    }
    const [attRows] = await connection.query('SELECT COUNT(*) as c FROM attendance');
    if (attRows[0].c === 0) {
      const [[emp1]] = await connection.query('SELECT id FROM employee WHERE code = ?', ['EMP001']);
      if (emp1) {
        await connection.query(
          'INSERT INTO attendance (employee_id, date, check_in, check_out, hours, status) VALUES (?, ?, ?, ?, ?, ?)',
          [emp1.id, '2024-02-15', '09:00:00', '18:00:00', 9, 'Present']
        );
      }
      console.log('  - Attendance seeded');
    }
    const [leaveRows] = await connection.query('SELECT COUNT(*) as c FROM leave_record');
    if (leaveRows[0].c === 0) {
      const [[emp1]] = await connection.query('SELECT id FROM employee WHERE code = ?', ['EMP001']);
      if (emp1) {
        await connection.query(
          'INSERT INTO leave_record (employee_id, leave_type, from_date, to_date, days, status) VALUES (?, ?, ?, ?, ?, ?)',
          [emp1.id, 'Sick Leave', '2024-02-10', '2024-02-11', 2, 'Approved']
        );
      }
      console.log('  - Leave records seeded');
    }

    // Seed vessel types and vessels
    const [vtCount] = await connection.query('SELECT COUNT(*) as c FROM vessel_type');
    if (vtCount[0].c === 0) {
      await connection.query(
        "INSERT INTO vessel_type (code, name) VALUES ('BULK', 'Bulk Carrier'), ('TANKER', 'Tanker'), ('CONTAINER', 'Container Ship'), ('GENERAL', 'General Cargo')"
      );
      console.log('  - Vessel types seeded');
    }
    const [vCount] = await connection.query('SELECT COUNT(*) as c FROM vessel');
    if (vCount[0].c === 0) {
      const [[bulkType]] = await connection.query('SELECT id FROM vessel_type WHERE code = ?', ['BULK']);
      await connection.query(
        'INSERT INTO vessel (name, imo_number, call_sign, flag, vessel_type_id, build_year, gross_tonnage, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ['MV Ocean Star', '9123456', 'V7OS', 'Marshall Islands', bulkType?.id || null, 2015, 45000, 'Active']
      );
      await connection.query(
        'INSERT INTO vessel (name, imo_number, call_sign, flag, vessel_type_id, build_year, gross_tonnage, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ['MV Pacific Dawn', '9234567', 'V8PD', 'Panama', bulkType?.id || null, 2018, 52000, 'Active']
      );
      await connection.query(
        'INSERT INTO vessel (name, imo_number, call_sign, flag, vessel_type_id, build_year, gross_tonnage, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ['MV Atlantic Explorer', '9345678', 'V9AE', 'Liberia', bulkType?.id || null, 2020, 48000, 'Active']
      );
      console.log('  - Vessels seeded (MV Ocean Star, MV Pacific Dawn, MV Atlantic Explorer)');
    }

    // Seed PMS departments and components
    const [pdCount] = await connection.query('SELECT COUNT(*) as c FROM pms_department');
    if (pdCount[0].c === 0) {
      const [[v1]] = await connection.query('SELECT id FROM vessel LIMIT 1');
      if (v1) {
        await connection.query(
          'INSERT INTO pms_department (vessel_id, name, code, description) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)',
          [v1.id, 'Engine Room', 'ENG', 'Main propulsion and machinery', v1.id, 'Deck Department', 'DECK', 'Deck operations', v1.id, 'Electrical', 'ELEC', 'Electrical systems']
        );
        const [[d1]] = await connection.query('SELECT id FROM pms_department WHERE vessel_id = ? AND code = ?', [v1.id, 'ENG']);
        const [[d2]] = await connection.query('SELECT id FROM pms_department WHERE vessel_id = ? AND code = ?', [v1.id, 'DECK']);
        const [[d3]] = await connection.query('SELECT id FROM pms_department WHERE vessel_id = ? AND code = ?', [v1.id, 'ELEC']);
        const [compRows] = await connection.query('SELECT COUNT(*) as c FROM pms_component');
        if (compRows[0].c === 0 && d1 && d2 && d3) {
          await connection.query(
            'INSERT INTO pms_component (vessel_id, department_id, name, code, component_type, manufacturer, model, running_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [v1.id, d1.id, 'Main Engine', 'ME-001', 'Engine', 'MAN', 'B&W 6S50MC', 12500]
          );
          await connection.query(
            'INSERT INTO pms_component (vessel_id, department_id, name, code, component_type, manufacturer, model, running_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [v1.id, d1.id, 'Auxiliary Engine 1', 'AE-001', 'Engine', 'MAN', 'L23/30', 8200]
          );
          await connection.query(
            'INSERT INTO pms_component (vessel_id, department_id, name, code, component_type, manufacturer, model, running_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [v1.id, d1.id, 'Fuel Oil Purifier', 'FOP-001', 'Purifier', 'Alfa Laval', 'S909', 5600]
          );
          await connection.query(
            'INSERT INTO pms_component (vessel_id, department_id, name, code, component_type, manufacturer, model, running_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [v1.id, d2.id, 'Main Cargo Winch', 'MCW-001', 'Winch', 'MacGregor', 'Cargo Winch', 3200]
          );
          await connection.query(
            'INSERT INTO pms_component (vessel_id, department_id, name, code, component_type, manufacturer, model, running_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [v1.id, d3.id, 'Main Generator 1', 'MG-001', 'Generator', 'ABB', 'AMG 1000', 9500]
          );
          console.log('  - PMS departments and components seeded');
        }
      }
    }

    // Seed maintenance jobs
    const [mjCount] = await connection.query('SELECT COUNT(*) as c FROM pms_maintenance_job');
    if (mjCount[0].c === 0) {
      const jobs = [
        ['MJ-001', 'Oil Change - Main Engine', 'Preventive', 4],
        ['MJ-002', 'Filter Replacement - Fuel Oil', 'Preventive', 2],
        ['MJ-003', 'Piston Ring Inspection', 'Preventive', 8],
        ['MJ-004', 'Cylinder Liner Measurement', 'Condition Based', 6],
        ['MJ-005', 'Fuel Pump Calibration', 'Preventive', 3],
        ['MJ-006', 'Purifier Bowl Cleaning', 'Preventive', 2],
        ['MJ-007', 'Auxiliary Engine Overhaul', 'Preventive', 24],
        ['MJ-008', 'Generator Bearing Inspection', 'Preventive', 4],
        ['MJ-009', 'Cargo Winch Brake Adjustment', 'Preventive', 2],
        ['MJ-010', 'Emergency Generator Test', 'Preventive', 1],
      ];
      for (const [code, name, category, hours] of jobs) {
        await connection.query(
          'INSERT INTO pms_maintenance_job (code, name, category, estimated_hours) VALUES (?, ?, ?, ?)',
          [code, name, category, hours]
        );
      }
      console.log('  - Maintenance jobs seeded');
    }

    // Seed maintenance schedules
    const [msCount] = await connection.query('SELECT COUNT(*) as c FROM pms_maintenance_schedule');
    if (msCount[0].c === 0) {
      const [[v1]] = await connection.query('SELECT id FROM vessel LIMIT 1');
      const [comps] = await connection.query('SELECT id FROM pms_component WHERE deleted_at IS NULL LIMIT 5');
      const [jobs] = await connection.query('SELECT id FROM pms_maintenance_job LIMIT 5');
      if (v1 && comps?.length > 0 && jobs?.length > 0) {
        const now = new Date();
        const nextDue = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
        const c0 = comps[0]?.id; const c1 = comps[1]?.id; const c2 = comps[2]?.id; const c4 = comps[4]?.id ?? comps[0]?.id;
        const j0 = jobs[0]?.id; const j1 = jobs[1]?.id ?? j0; const j2 = jobs[2]?.id ?? j0; const j3 = jobs[3]?.id ?? j0; const j4 = jobs[4]?.id ?? j0;
        const schedules = [
          [c0, j0, 'RUNNING_HOURS', 500, 12000],
          [c0, j2, 'RUNNING_HOURS', 8000, 12000],
          [c2, j1, 'DAYS', 30, null],
          [c1, j3, 'RUNNING_HOURS', 10000, 8000],
          [c4, j4, 'RUNNING_HOURS', 5000, 9500],
        ];
        for (const [compId, jobId, itype, ival, lastHrs] of schedules) {
          if (compId && jobId) {
            await connection.query(
              'INSERT INTO pms_maintenance_schedule (component_id, maintenance_job_id, vessel_id, interval_type, interval_value, last_done_at, last_done_hours, next_due_at, is_overdue) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
              [compId, jobId, v1.id, itype, ival, now, lastHrs, nextDue, 0]
            );
          }
        }
        console.log('  - Maintenance schedules seeded');
      }
    }

    // Seed Ship PMS auth users (Admin, Manager, Supervisor, Worker)
    const bcrypt = (await import('bcryptjs')).default;
    const [roleCount] = await connection.query('SELECT COUNT(*) as c FROM role');
    if (roleCount[0].c === 0) {
      await connection.query(
        "INSERT INTO role (code, name) VALUES ('ADMIN', 'Admin'), ('MANAGER', 'Manager'), ('SUPERVISOR', 'Supervisor'), ('WORKER', 'Worker')"
      );
      console.log('  - Roles seeded');
    }
    const [userCount] = await connection.query('SELECT COUNT(*) as c FROM pms_user');
    if (userCount[0].c === 0) {
      const hash = await bcrypt.hash('admin123', 10);
      const [[adminRole]] = await connection.query('SELECT id FROM role WHERE code = ?', ['ADMIN']);
      const [[managerRole]] = await connection.query('SELECT id FROM role WHERE code = ?', ['MANAGER']);
      const [[supervisorRole]] = await connection.query('SELECT id FROM role WHERE code = ?', ['SUPERVISOR']);
      const [[workerRole]] = await connection.query('SELECT id FROM role WHERE code = ?', ['WORKER']);
      if (adminRole && managerRole && supervisorRole && workerRole) {
        await connection.query(
          'INSERT INTO pms_user (email, password_hash, name, role_id) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)',
          [
            'admin@shippms.com', hash, 'Admin User', adminRole.id,
            'manager@shippms.com', hash, 'Manager User', managerRole.id,
            'supervisor@shippms.com', hash, 'Supervisor User', supervisorRole.id,
            'worker@shippms.com', hash, 'Worker User', workerRole.id,
          ]
        );
        console.log('  - Ship PMS auth users seeded (admin@shippms.com, manager@shippms.com, supervisor@shippms.com, worker@shippms.com / admin123)');
      }
    }

    // Seed work orders (requires vessels, components, jobs, users)
    const [woCount] = await connection.query('SELECT COUNT(*) as c FROM pms_work_order');
    if (woCount[0].c === 0) {
      const [[v1]] = await connection.query('SELECT id FROM vessel LIMIT 1');
      const [[c1]] = await connection.query('SELECT id FROM pms_component LIMIT 1');
      const [[j1]] = await connection.query('SELECT id FROM pms_maintenance_job LIMIT 1');
      const [[u1]] = await connection.query('SELECT id FROM pms_user LIMIT 1');
      if (v1 && c1 && j1 && u1) {
        const today = new Date().toISOString().slice(0, 10);
        await connection.query(
          `INSERT INTO pms_work_order (wo_number, vessel_id, component_id, maintenance_job_id, assigned_to_id, priority, status, scheduled_date)
           VALUES ('WO-001', ?, ?, ?, ?, 'High', 'Pending', ?), ('WO-002', ?, ?, ?, ?, 'Normal', 'In Progress', ?)`,
          [v1.id, c1.id, j1.id, u1.id, today, v1.id, c1.id, j1.id, u1.id, today]
        );
        console.log('  - Work orders seeded');
      }
    }

    // Seed maintenance history (requires components, jobs, users, work orders)
    const [mhCount] = await connection.query('SELECT COUNT(*) as c FROM pms_maintenance_history');
    if (mhCount[0].c === 0) {
      const [[c1]] = await connection.query('SELECT id FROM pms_component LIMIT 1');
      const [[j1]] = await connection.query('SELECT id FROM pms_maintenance_job LIMIT 1');
      const [[u1]] = await connection.query('SELECT id FROM pms_user LIMIT 1');
      const [[wo1]] = await connection.query('SELECT id FROM pms_work_order LIMIT 1');
      if (c1 && j1 && u1 && wo1) {
        const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
        await connection.query(
          `INSERT INTO pms_maintenance_history (component_id, work_order_id, maintenance_job_id, performed_by_id, performed_at, running_hours, job_outcome, remarks)
           VALUES (?, ?, ?, ?, ?, 12500, 'Success', 'Routine oil change completed'), (?, ?, ?, ?, ?, 8300, 'Success', 'Filter replacement')`,
          [c1.id, wo1.id, j1.id, u1.id, now, c1.id, wo1.id, j1.id, u1.id, now]
        );
        console.log('  - Maintenance history seeded');
      }
    }

    // Seed spare parts (requires vessels)
    const [spCount] = await connection.query('SELECT COUNT(*) as c FROM pms_spare_part');
    if (spCount[0].c === 0) {
      const [[v1]] = await connection.query('SELECT id FROM vessel LIMIT 1');
      if (v1) {
        await connection.query(
          `INSERT INTO pms_spare_part (code, name, current_stock, min_stock, unit, location, vessel_id)
           VALUES ('SP-001', 'Engine Oil 40 SAE', 25, 10, 'L', 'Engine Room Store', ?),
                  ('SP-002', 'Oil Filter Element', 8, 5, 'PCS', 'Engine Room Store', ?),
                  ('SP-003', 'Fuel Filter', 3, 4, 'PCS', 'Engine Room Store', ?)`,
          [v1.id, v1.id, v1.id]
        );
        console.log('  - Spare parts seeded');
      }
    }

    console.log('\nDatabase and tables created successfully!');
    console.log(`\nDatabase: ${DB_NAME}`);
    console.log('Tables created: currency, financial_year, country, state, city, location,');
    console.log('company, branch, department, designation, account_header, customer, vendor,');
    console.log('general, unit, terms, tax, hsn_code, category, product, price_list,');
    console.log('asset_parameter, asset_parameter_details, income_tax_act, company_act,');
    console.log('employee, attendance, leave_record, payroll, asset_master, asset,');
    console.log('asset_assign, asset_transfer, asset_return, asset_service,');
    console.log('hire_asset, asset_in, asset_out, hire_asset_assign, hire_asset_transfer, hire_asset_return');
    console.log('\nYou can now run: npm run dev (in server folder) to start the API server.');

  } catch (error) {
    console.error('Error setting up database:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\nMake sure MySQL is running and credentials in .env are correct.');
      console.error('Copy .env.example to .env and update DB_USER and DB_PASSWORD.');
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
