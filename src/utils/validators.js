export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email.trim())) return 'Enter a valid student email address.';
  return null;
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return null;
}

export function validatePhone(phone) {
  if (!phone || !phone.trim()) return 'Phone number is required.';
  const cleaned = phone.replace(/[\s-]/g, '');
  if (!/^(\+91)?[6-9]\d{9}$/.test(cleaned)) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }
  return null;
}

export function validatePositiveNumber(value, label = 'Value', allowZero = false) {
  if (value === '' || value === null || value === undefined) {
    return `${label} is required.`;
  }
  const num = Number(value);
  if (Number.isNaN(num)) return `${label} must be a valid number.`;
  if (allowZero ? num < 0 : num <= 0) {
    return `${label} must be ${allowZero ? '0 or greater' : 'greater than 0'}.`;
  }
  return null;
}

export function validateRequired(value, label = 'Field') {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} is required.`;
  }
  return null;
}

export function validatePdfFile(file, maxSizeMb = 15) {
  if (!file) return 'Please select a PDF file to upload.';
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) return 'Only PDF files are accepted for study resources.';
  if (file.size > maxSizeMb * 1024 * 1024) {
    return `PDF file size must be ${maxSizeMb} MB or smaller.`;
  }
  return null;
}

export function validateImageFiles(files, maxCount = 5, maxSizeMb = 5) {
  if (!files || files.length === 0) return 'Upload at least one product image.';
  if (files.length > maxCount) return `You can upload up to ${maxCount} images.`;
  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      return `"${file.name}" is not a supported image file.`;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      return `"${file.name}" exceeds the ${maxSizeMb} MB image limit.`;
    }
  }
  return null;
}
