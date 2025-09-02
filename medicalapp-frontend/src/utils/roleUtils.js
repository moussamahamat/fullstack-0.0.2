// Role-based access control utility functions for secretary RBAC

/**
 * Check if the user has a secretary role
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user is a secretary
 */
export const isSecretary = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  return role === 'secretary';
};

/**
 * Check if the user has admin role
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user is an admin
 */
export const isAdmin = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  return role === 'admin';
};

/**
 * Check if the user has doctor role
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user is a doctor
 */
export const isDoctor = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  return role === 'doctor';
};

/**
 * Check if the user has employee role
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user is an employee
 */
export const isEmployee = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  return role === 'employee';
};

/**
 * Check if the user has patient role
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user is a patient
 */
export const isPatient = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  return role === 'patient';
};

/**
 * Check if the user can access sensitive medical data
 * Secretary role should NOT be able to access:
 * - Prescriptions
 * - Lab results  
 * - Medical records
 * - Vital signs
 * - Surgical history
 * - Family medical history
 * - Patient allergies
 * - Chronic conditions
 * - Config data
 * - Appointment status
 * 
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user can access sensitive medical data
 */
export const canAccessSensitiveMedicalData = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  
  // Secretary cannot access sensitive medical data
  if (role === 'secretary') return false;
  
  // All other roles can access sensitive medical data
  return ['admin', 'doctor', 'employee', 'patient'].includes(role);
};

/**
 * Check if the user can manage appointments (view and edit)
 * Secretary can VIEW appointments but cannot access appointment STATUS
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user can manage appointments
 */
export const canManageAppointments = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  
  // Secretary can manage appointments but not appointment status
  return ['admin', 'doctor', 'employee', 'secretary', 'patient'].includes(role);
};

/**
 * Check if the user can access appointment status
 * Secretary should NOT be able to access appointment status
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user can access appointment status
 */
export const canAccessAppointmentStatus = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  
  // Secretary cannot access appointment status
  if (role === 'secretary') return false;
  
  // All other roles can access appointment status
  return ['admin', 'doctor', 'employee', 'patient'].includes(role);
};

/**
 * Check if the user can access config data
 * Secretary should NOT be able to access config data
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user can access config data
 */
export const canAccessConfig = (user) => {
  if (!user) return false;
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  
  // Secretary cannot access config data
  if (role === 'secretary') return false;
  
  // Only admin and employee can access config
  return ['admin', 'employee'].includes(role);
};

/**
 * Get user role display name
 * @param {Object} user - User object from auth state
 * @returns {string} - Display name for the user role
 */
export const getUserRoleDisplayName = (user) => {
  if (!user) return 'Guest';
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();
  
  const roleNames = {
    'admin': 'Administrator',
    'doctor': 'Doctor',
    'employee': 'Employee', 
    'secretary': 'Secretary',
    'patient': 'Patient'
  };
  
  return roleNames[role] || 'Unknown';
};

/**
 * Check if the user should see medical record components restricted from secretary
 * @param {Object} user - User object from auth state
 * @returns {boolean} - True if user should see restricted medical components
 */
export const shouldShowRestrictedMedicalComponents = (user) => {
  return canAccessSensitiveMedicalData(user);
};