import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Dashboard from '../pages/Dashboard';
import Organizations from '../pages/Organizations';
import Currency from '../pages/organizations/Currency';
import FinancialYear from '../pages/organizations/FinancialYear';
import Country from '../pages/organizations/Country';
import State from '../pages/organizations/State';
import City from '../pages/organizations/City';
import Location from '../pages/organizations/Location';
import Company from '../pages/organizations/Company';
import Branch from '../pages/organizations/Branch';
import Department from '../pages/organizations/Department';
import Designation from '../pages/organizations/Designation';
import AccountHeader from '../pages/organizations/AccountHeader';
import Customer from '../pages/master/Customer';
import Vendor from '../pages/master/Vendor';
import General from '../pages/master/General';
import Unit from '../pages/master/Unit';
import Terms from '../pages/master/Terms';
import Tax from '../pages/master/Tax';
import HsnCode from '../pages/master/HsnCode';
import Category from '../pages/master/Category';
import Products from '../pages/master/Products';
import PriceList from '../pages/master/PriceList';
import AssetParameter from '../pages/master/AssetParameter';
import AssetParameterDetails from '../pages/master/AssetParameterDetails';
import IncomeTaxAct from '../pages/master/IncomeTaxAct';
import CompanyAct from '../pages/master/CompanyAct';
import People from '../pages/People';
import Trading from '../pages/Trading';
import Assets from '../pages/Assets';
import Reports from '../pages/Reports';
import Tools from '../pages/Tools';
import Employees from '../pages/people/Employees';
import Attendance from '../pages/people/Attendance';
import Leaves from '../pages/people/Leaves';
import Payroll from '../pages/people/Payroll';
import HireAsset from '../pages/trading/HireAsset';
import HireAssetAssign from '../pages/trading/HireAssetAssign';
import HireAssetTransfer from '../pages/trading/HireAssetTransfer';
import HireAssetReturn from '../pages/trading/HireAssetReturn';
import AssetIn from '../pages/trading/AssetIn';
import AssetOut from '../pages/trading/AssetOut';
import AssetMaster from '../pages/assets/AssetMaster';
import AssetList from '../pages/assets/AssetList';
import AssetAssign from '../pages/assets/AssetAssign';
import AssetTransfer from '../pages/assets/AssetTransfer';
import AssetReturn from '../pages/assets/AssetReturn';
import AssetAudit from '../pages/assets/AssetAudit';
import AssetService from '../pages/assets/AssetService';
import DailyEquipmentLog from '../pages/assets/DailyEquipmentLog';
import FuelConsumptionRecord from '../pages/assets/FuelConsumptionRecord';
import Maintenance from '../pages/assets/Maintenance';
import StockReport from '../pages/reports/StockReport';
import AssetReport from '../pages/reports/AssetReport';
import Depreciation from '../pages/reports/Depreciation';
import PeoplesReport from '../pages/reports/PeoplesReport';
import PurchaseReport from '../pages/reports/trading/PurchaseReport';
import SalesReport from '../pages/reports/trading/SalesReport';
import InvoiceReport from '../pages/reports/trading/InvoiceReport';
import TodayRate from '../pages/tools/TodayRate';
import Configuration from '../pages/tools/Configuration';
import MasterSetting from '../pages/tools/MasterSetting';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="organizations/currency" element={<Currency />} />
        <Route path="organizations/financial-year" element={<FinancialYear />} />
        <Route path="organizations/country" element={<Country />} />
        <Route path="organizations/state" element={<State />} />
        <Route path="organizations/city" element={<City />} />
        <Route path="organizations/location" element={<Location />} />
        <Route path="organizations/company" element={<Company />} />
        <Route path="organizations/branch" element={<Branch />} />
        <Route path="organizations/department" element={<Department />} />
        <Route path="organizations/designation" element={<Designation />} />
        <Route path="organizations/account-header" element={<AccountHeader />} />
        <Route path="organizations/*" element={<Organizations />} />
        <Route path="master/customer" element={<Customer />} />
        <Route path="master/vendor" element={<Vendor />} />
        <Route path="master/general" element={<General />} />
        <Route path="master/unit" element={<Unit />} />
        <Route path="master/terms" element={<Terms />} />
        <Route path="master/tax" element={<Tax />} />
        <Route path="master/hsn-code" element={<HsnCode />} />
        <Route path="master/category" element={<Category />} />
        <Route path="master/products" element={<Products />} />
        <Route path="master/price-list" element={<PriceList />} />
        <Route path="master/asset-parameter" element={<AssetParameter />} />
        <Route path="master/asset-parameter-details" element={<AssetParameterDetails />} />
        <Route path="master/income-tax-act" element={<IncomeTaxAct />} />
        <Route path="master/company-act" element={<CompanyAct />} />
        <Route path="people" element={<People />} />
        <Route path="people/employees" element={<Employees />} />
        <Route path="people/attendance" element={<Attendance />} />
        <Route path="people/leaves" element={<Leaves />} />
        <Route path="people/payroll" element={<Payroll />} />
        <Route path="trading" element={<Trading />} />
        <Route path="trading/hire-asset" element={<HireAsset />} />
        <Route path="trading/hire-asset-assign" element={<HireAssetAssign />} />
        <Route path="trading/hire-asset-transfer" element={<HireAssetTransfer />} />
        <Route path="trading/hire-asset-return" element={<HireAssetReturn />} />
        <Route path="trading/asset-in" element={<AssetIn />} />
        <Route path="trading/asset-out" element={<AssetOut />} />
        <Route path="assets" element={<Assets />} />
        <Route path="assets/asset-master" element={<AssetMaster />} />
        <Route path="assets/asset-list" element={<AssetList />} />
        <Route path="assets/asset-assign" element={<AssetAssign />} />
        <Route path="assets/asset-transfer" element={<AssetTransfer />} />
        <Route path="assets/asset-return" element={<AssetReturn />} />
        <Route path="assets/asset-audit" element={<AssetAudit />} />
        <Route path="assets/asset-service" element={<AssetService />} />
        <Route path="assets/daily-equipment-log" element={<DailyEquipmentLog />} />
        <Route path="assets/fuel-consumption" element={<FuelConsumptionRecord />} />
        <Route path="assets/maintenance" element={<Maintenance />} />
        <Route path="reports" element={<Reports />} />
        <Route path="reports/trading/purchase" element={<PurchaseReport />} />
        <Route path="reports/trading/sales" element={<SalesReport />} />
        <Route path="reports/trading/invoice" element={<InvoiceReport />} />
        <Route path="reports/stock-report" element={<StockReport />} />
        <Route path="reports/asset-report" element={<AssetReport />} />
        <Route path="reports/depreciation" element={<Depreciation />} />
        <Route path="reports/peoples-report" element={<PeoplesReport />} />
        <Route path="tools" element={<Tools />} />
        <Route path="tools/today-rate" element={<TodayRate />} />
        <Route path="tools/configuration" element={<Configuration />} />
        <Route path="tools/master-setting" element={<MasterSetting />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;

