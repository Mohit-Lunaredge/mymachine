const API_BASE = '/api';
const CURRENCY_STORAGE_KEY = 'meka_currency_data';
const FINANCIAL_YEAR_STORAGE_KEY = 'meka_financial_year_data';
const COUNTRY_STORAGE_KEY = 'meka_country_data';
const STATE_STORAGE_KEY = 'meka_state_data';
const CITY_STORAGE_KEY = 'meka_city_data';
const LOCATION_STORAGE_KEY = 'meka_location_data';
const COMPANY_STORAGE_KEY = 'meka_company_data';
const BRANCH_STORAGE_KEY = 'meka_branch_data';
const DEPARTMENT_STORAGE_KEY = 'meka_department_data';

// Fallback rates when API is unavailable
const FALLBACK_RATES = {
  INR: 1, USD: 83.25, EUR: 90.5, GBP: 105.75, JPY: 0.58,
  AED: 22.67, SAR: 22.2, CHF: 94.5, CAD: 61.5, AUD: 54.2,
  CNY: 11.5, SGD: 62,
};

function getStoredCurrencies() {
  try {
    const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredCurrencies(data) {
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export async function fetchApi(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };
  const res = await fetch(url, config);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || err.message || 'Request failed');
  }
  return res.json();
}

export const currencyApi = {
  async getAll() {
    try {
      return await fetchApi('/currency');
    } catch {
      return getStoredCurrencies();
    }
  },

  async getById(id) {
    try {
      return await fetchApi(`/currency/${id}`);
    } catch {
      return getStoredCurrencies().find((r) => r.id === parseInt(id, 10)) || null;
    }
  },

  async getLiveRates() {
    try {
      return await fetchApi('/currency/live-rates');
    } catch {
      return { base: 'INR', rates: FALLBACK_RATES, date: new Date().toISOString().slice(0, 10) };
    }
  },

  async refreshRates() {
    try {
      return await fetchApi('/currency/refresh-rates', { method: 'POST' });
    } catch {
      const { rates } = await this.getLiveRates();
      const stored = getStoredCurrencies();
      let updated = 0;
      for (const row of stored) {
        if (rates[row.code] != null && rates[row.code] !== Number(row.rate)) {
          row.rate = rates[row.code];
          updated++;
        }
      }
      if (updated > 0) setStoredCurrencies(stored);
      return { success: true, updated };
    }
  },

  async create(data) {
    try {
      return await fetchApi('/currency', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCurrencies();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        ...data,
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredCurrencies(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/currency/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCurrencies();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], ...data };
        setStoredCurrencies(stored);
        return stored[idx];
      }
      return { id, ...data };
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/currency/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredCurrencies().filter((r) => r.id !== parseInt(id, 10));
      setStoredCurrencies(stored);
      return { message: 'Deleted' };
    }
  },
};

function getStoredFinancialYears() {
  try {
    const stored = localStorage.getItem(FINANCIAL_YEAR_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredFinancialYears(data) {
  try {
    localStorage.setItem(FINANCIAL_YEAR_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const financialYearApi = {
  async getAll() {
    try {
      return await fetchApi('/financial-years');
    } catch {
      return getStoredFinancialYears();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/financial-years', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredFinancialYears();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        ...data,
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredFinancialYears(stored);
      return record;
    }
  },
};

function getStoredCountries() {
  try {
    const stored = localStorage.getItem(COUNTRY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredCountries(data) {
  try {
    localStorage.setItem(COUNTRY_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const countryApi = {
  async getAll() {
    try {
      return await fetchApi('/countries');
    } catch {
      return getStoredCountries();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/countries', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCountries();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        ...data,
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredCountries(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/countries/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCountries();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], ...data, status: data.status || 'Active' };
        setStoredCountries(stored);
        return stored[idx];
      }
      throw new Error('Country not found');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/countries/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredCountries().filter((r) => r.id !== parseInt(id, 10));
      setStoredCountries(stored);
      return { message: 'Deleted' };
    }
  },
};

const DEFAULT_STATES = [
  { id: 1, name: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 2, name: 'Delhi', country: 'India', status: 'Active' },
  { id: 3, name: 'Karnataka', country: 'India', status: 'Active' },
  { id: 4, name: 'Tamil Nadu', country: 'India', status: 'Active' },
  { id: 5, name: 'Gujarat', country: 'India', status: 'Active' },
  { id: 6, name: 'Telangana', country: 'India', status: 'Active' },
  { id: 7, name: 'West Bengal', country: 'India', status: 'Active' },
  { id: 8, name: 'Rajasthan', country: 'India', status: 'Active' },
  { id: 9, name: 'Uttar Pradesh', country: 'India', status: 'Active' },
  { id: 10, name: 'Madhya Pradesh', country: 'India', status: 'Active' },
];

function getStoredStates() {
  try {
    const stored = localStorage.getItem(STATE_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return parsed.length > 0 ? parsed : DEFAULT_STATES;
  } catch {
    return DEFAULT_STATES;
  }
}

function setStoredStates(data) {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const stateApi = {
  async getAll() {
    try {
      return await fetchApi('/states');
    } catch {
      return getStoredStates();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/states', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredStates();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        ...data,
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredStates(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/states/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to update state');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/states/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || 'Failed to delete state');
    }
  },
};

const DEFAULT_CITIES = [
  { id: 1, name: 'Mumbai', state: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 2, name: 'Delhi', state: 'Delhi', country: 'India', status: 'Active' },
  { id: 3, name: 'Bangalore', state: 'Karnataka', country: 'India', status: 'Active' },
  { id: 4, name: 'Hyderabad', state: 'Telangana', country: 'India', status: 'Active' },
  { id: 5, name: 'Ahmedabad', state: 'Gujarat', country: 'India', status: 'Active' },
  { id: 6, name: 'Chennai', state: 'Tamil Nadu', country: 'India', status: 'Active' },
  { id: 7, name: 'Kolkata', state: 'West Bengal', country: 'India', status: 'Active' },
  { id: 8, name: 'Pune', state: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 9, name: 'Surat', state: 'Gujarat', country: 'India', status: 'Active' },
  { id: 10, name: 'Jaipur', state: 'Rajasthan', country: 'India', status: 'Active' },
];

function getStoredCities() {
  try {
    const stored = localStorage.getItem(CITY_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return parsed.length > 0 ? parsed : DEFAULT_CITIES;
  } catch {
    return DEFAULT_CITIES;
  }
}

function setStoredCities(data) {
  try {
    localStorage.setItem(CITY_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const cityApi = {
  async getAll() {
    try {
      return await fetchApi('/cities');
    } catch {
      return getStoredCities();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/cities', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCities();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        name: data.name,
        state: data.state || '',
        country: data.country || 'India',
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredCities(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/cities/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCities();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], name: data.name, state: data.state || '', country: data.country || 'India', status: data.status || 'Active' };
        setStoredCities(stored);
        return stored[idx];
      }
      throw new Error('City not found');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/cities/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredCities().filter((r) => r.id !== parseInt(id, 10));
      setStoredCities(stored);
      return { message: 'Deleted' };
    }
  },
};

function getStoredLocations() {
  try {
    const stored = localStorage.getItem(LOCATION_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredLocations(data) {
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const locationApi = {
  async getAll() {
    try {
      return await fetchApi('/locations');
    } catch {
      return getStoredLocations();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/locations', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredLocations();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        name: data.name,
        address: data.address || '',
        city: data.city || '',
        pincode: data.pincode || '',
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredLocations(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredLocations();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], ...data };
        setStoredLocations(stored);
        return stored[idx];
      }
      throw new Error('Location not found');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/locations/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredLocations().filter((r) => r.id !== parseInt(id, 10));
      setStoredLocations(stored);
      return { message: 'Deleted' };
    }
  },
};

function getStoredCompanies() {
  try {
    const stored = localStorage.getItem(COMPANY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredCompanies(data) {
  try {
    localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const companyApi = {
  async getAll() {
    try {
      return await fetchApi('/companies');
    } catch {
      return getStoredCompanies();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/companies', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCompanies();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        name: data.name,
        code: data.code,
        registrationNo: data.registrationNo || '',
        gstin: data.gstin || '',
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredCompanies(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/companies/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredCompanies();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], name: data.name, code: data.code, registrationNo: data.registrationNo || '', gstin: data.gstin || '', status: data.status || 'Active' };
        setStoredCompanies(stored);
        return stored[idx];
      }
      throw new Error('Company not found');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/companies/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredCompanies().filter((r) => r.id !== parseInt(id, 10));
      setStoredCompanies(stored);
      return { message: 'Deleted' };
    }
  },
};

function getStoredBranches() {
  try {
    const stored = localStorage.getItem(BRANCH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredBranches(data) {
  try {
    localStorage.setItem(BRANCH_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const branchApi = {
  async getAll() {
    try {
      return await fetchApi('/branches');
    } catch {
      return getStoredBranches();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/branches', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredBranches();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        name: data.name,
        code: data.code,
        company: data.company || '',
        location: data.location || '',
        manager: data.manager || '',
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredBranches(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/branches/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredBranches();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], ...data };
        setStoredBranches(stored);
        return stored[idx];
      }
      throw new Error('Branch not found');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/branches/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredBranches().filter((r) => r.id !== parseInt(id, 10));
      setStoredBranches(stored);
      return { message: 'Deleted' };
    }
  },
};

function getStoredDepartments() {
  try {
    const stored = localStorage.getItem(DEPARTMENT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredDepartments(data) {
  try {
    localStorage.setItem(DEPARTMENT_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('localStorage failed:', e);
  }
}

export const departmentApi = {
  async getAll() {
    try {
      return await fetchApi('/departments');
    } catch {
      return getStoredDepartments();
    }
  },

  async create(data) {
    try {
      return await fetchApi('/departments', { method: 'POST', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredDepartments();
      const newId = stored.length ? Math.max(...stored.map((r) => r.id)) + 1 : 1;
      const record = {
        id: newId,
        name: data.name,
        code: data.code,
        branch: data.branch || '',
        head: data.head || '',
        employees: data.employees ?? 0,
        status: data.status || 'Active',
      };
      stored.push(record);
      setStoredDepartments(stored);
      return record;
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      const stored = getStoredDepartments();
      const idx = stored.findIndex((r) => r.id === parseInt(id, 10));
      if (idx >= 0) {
        stored[idx] = { ...stored[idx], ...data };
        setStoredDepartments(stored);
        return stored[idx];
      }
      throw new Error('Department not found');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/departments/${id}`, { method: 'DELETE' });
    } catch {
      const stored = getStoredDepartments().filter((r) => r.id !== parseInt(id, 10));
      setStoredDepartments(stored);
      return { message: 'Deleted' };
    }
  },
};

export const designationApi = {
  async getAll() {
    try {
      return await fetchApi('/designations');
    } catch {
      return [];
    }
  },

  async create(data) {
    try {
      return await fetchApi('/designations', { method: 'POST', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to add designation');
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/designations/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to update designation');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/designations/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || 'Failed to delete designation');
    }
  },
};

export const accountHeaderApi = {
  async getAll() {
    try {
      return await fetchApi('/account-headers');
    } catch {
      return [];
    }
  },

  async create(data) {
    try {
      return await fetchApi('/account-headers', { method: 'POST', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to add account header');
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/account-headers/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to update account header');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/account-headers/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || 'Failed to delete account header');
    }
  },
};

export const customerApi = {
  async getAll() {
    try {
      return await fetchApi('/customers');
    } catch {
      return [];
    }
  },

  async create(data) {
    try {
      return await fetchApi('/customers', { method: 'POST', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to add customer');
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to update customer');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/customers/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || 'Failed to delete customer');
    }
  },
};

export const vendorApi = {
  async getAll() {
    try {
      return await fetchApi('/vendors');
    } catch {
      return [];
    }
  },

  async create(data) {
    try {
      return await fetchApi('/vendors', { method: 'POST', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to add vendor');
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/vendors/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to update vendor');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/vendors/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || 'Failed to delete vendor');
    }
  },
};

export const generalApi = {
  async getAll() {
    try {
      return await fetchApi('/generals');
    } catch {
      return [];
    }
  },

  async create(data) {
    try {
      return await fetchApi('/generals', { method: 'POST', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to add general setting');
    }
  },

  async update(id, data) {
    try {
      return await fetchApi(`/generals/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || 'Failed to update general setting');
    }
  },

  async delete(id) {
    try {
      return await fetchApi(`/generals/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || 'Failed to delete general setting');
    }
  },
};

const crudApi = (path, label) => ({
  async getAll() {
    try {
      return await fetchApi(path);
    } catch {
      return [];
    }
  },
  async create(data) {
    try {
      return await fetchApi(path, { method: 'POST', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || `Failed to add ${label}`);
    }
  },
  async update(id, data) {
    try {
      return await fetchApi(`${path}/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    } catch (err) {
      throw new Error(err?.message || `Failed to update ${label}`);
    }
  },
});

const crudApiWithDelete = (path, label) => ({
  ...crudApi(path, label),
  async delete(id) {
    try {
      return await fetchApi(`${path}/${id}`, { method: 'DELETE' });
    } catch (err) {
      throw new Error(err?.message || `Failed to delete ${label}`);
    }
  },
});

export const unitApi = crudApiWithDelete('/units', 'unit');
export const termsApi = crudApiWithDelete('/terms', 'term');
export const taxApi = crudApiWithDelete('/taxes', 'tax');
export const hsnCodeApi = crudApiWithDelete('/hsn-codes', 'HSN code');
export const categoryApi = crudApiWithDelete('/categories', 'category');
export const productApi = crudApiWithDelete('/products', 'product');
export const priceListApi = crudApiWithDelete('/price-lists', 'price list');
export const assetParameterApi = crudApiWithDelete('/asset-parameters', 'asset parameter');
export const assetParameterDetailsApi = crudApiWithDelete('/asset-parameter-details', 'asset parameter detail');
export const incomeTaxActApi = crudApiWithDelete('/income-tax-acts', 'income tax act');
export const companyActApi = crudApiWithDelete('/company-acts', 'company act');

export const employeeApi = crudApiWithDelete('/employees', 'employee');
export const payrollApi = crudApiWithDelete('/payroll', 'payroll record');
export const attendanceApi = crudApiWithDelete('/attendance', 'attendance record');
export const leaveRecordApi = crudApiWithDelete('/leave-records', 'leave record');
export const hireAssetApi = crudApiWithDelete('/hire-assets', 'hire asset');
export const hireAssetAssignApi = crudApiWithDelete('/hire-asset-assigns', 'hire asset assign');
export const hireAssetTransferApi = crudApiWithDelete('/hire-asset-transfers', 'hire asset transfer');
export const hireAssetReturnApi = crudApiWithDelete('/hire-asset-returns', 'hire asset return');
export const assetInApi = crudApiWithDelete('/asset-in', 'asset in');
export const assetOutApi = crudApiWithDelete('/asset-out', 'asset out');
export const assetMasterApi = crudApiWithDelete('/asset-masters', 'asset master');
export const assetApi = crudApiWithDelete('/assets', 'asset');
export const assetAssignApi = crudApiWithDelete('/asset-assigns', 'asset assign');
export const assetTransferApi = crudApiWithDelete('/asset-transfers', 'asset transfer');
export const assetReturnApi = crudApiWithDelete('/asset-returns', 'asset return');
export const assetServiceApi = crudApiWithDelete('/asset-services', 'asset service');
export const dailyEquipmentLogApi = crudApiWithDelete('/daily-equipment-logs', 'daily equipment log');
export const fuelConsumptionApi = crudApiWithDelete('/fuel-consumption', 'fuel consumption record');

export const reportsApi = {
  getPurchase: () => fetchApi('/reports/purchase'),
  getSales: () => fetchApi('/reports/sales'),
  getInvoice: () => fetchApi('/reports/invoice'),
  getStock: () => fetchApi('/reports/stock'),
  getAsset: () => fetchApi('/reports/asset'),
  getDepreciation: () => fetchApi('/reports/depreciation'),
  getPeoples: () => fetchApi('/reports/peoples'),
};