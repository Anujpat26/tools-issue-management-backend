const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).+$/;
const MOBILE_REGEX = /^\d{1,10}$/;

export const MECHANIC_LEVELS = ['EXPERT', 'MEDIUM', 'NEW_RECRUIT', 'TRAINEE'];

export function validateRegistration(body) {
  const errors = [];

  if (!body.name || body.name.trim().length < 2) {
    errors.push('Name is required (min 2 characters)');
  }

  if (!body.email || !EMAIL_REGEX.test(body.email)) {
    errors.push('Valid email is required');
  }

  if (!body.mobile || !MOBILE_REGEX.test(body.mobile)) {
    errors.push('Mobile number must be numeric and max 10 characters');
  }

  if (!body.password || !PASSWORD_REGEX.test(body.password)) {
    errors.push('Password must be alphanumeric with at least one special character');
  }

  if (!body.level || !MECHANIC_LEVELS.includes(body.level)) {
    errors.push('Level must be one of: Expert, Medium, New Recruit, Trainee');
  }

  return errors;
}

export function validateLogin(body) {
  const errors = [];
  if (!body.email || !EMAIL_REGEX.test(body.email)) {
    errors.push('Valid email is required');
  }
  if (!body.password) {
    errors.push('Password is required');
  }
  return errors;
}

export function validateTool(body) {
  const errors = [];
  if (!body.name || body.name.trim().length < 2) {
    errors.push('Tool name is required');
  }
  if (!body.category || body.category.trim().length < 2) {
    errors.push('Tool category is required');
  }
  if (!body.inventoryNumber || body.inventoryNumber.trim().length < 1) {
    errors.push('Inventory number is required');
  }
  const qty = parseInt(String(body.quantity), 10);
  if (isNaN(qty) || qty < 0) {
    errors.push('Quantity must be a non-negative number');
  }
  return errors;
}
