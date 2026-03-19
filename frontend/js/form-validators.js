// form-validators.js - Reusable form validation utilities

const FormValidator = {
    // Email validation
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Phone validation (Indian format)
    isValidPhone(phone) {
        const phoneRegex = /^[0-9]{10}$/;
        return phoneRegex.test(phone.replace(/\D/g, ''));
    },

    // Password validation (min 8 chars, 1 uppercase, 1 number, 1 special char)
    isValidPassword(password) {
        const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(password);
    },

    // Name validation (min 2 chars, no numbers)
    isValidName(name) {
        const nameRegex = /^[a-zA-Z\s]{2,}$/;
        return nameRegex.test(name.trim());
    },

    // Credit card validation (Luhn algorithm)
    isValidCardNumber(number) {
        const digits = number.replace(/\D/g, '');
        if (digits.length !== 16) return false;

        let sum = 0;
        let isEven = false;

        for (let i = digits.length - 1; i >= 0; i--) {
            let digit = parseInt(digits[i], 10);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    },

    // CVV validation
    isValidCVV(cvv) {
        return /^\d{3,4}$/.test(cvv);
    },

    // Credit card expiry validation
    isValidExpiry(expiry) {
        const [month, year] = expiry.split('/').map(v => parseInt(v, 10));
        if (!month || !year) return false;

        const now = new Date();
        const currentYear = now.getFullYear() % 100;
        const currentMonth = now.getMonth() + 1;

        if (year < currentYear) return false;
        if (year === currentYear && month < currentMonth) return false;

        return month >= 1 && month <= 12;
    },

    // Price validation
    isValidPrice(price) {
        const priceNum = parseFloat(price);
        return !isNaN(priceNum) && priceNum > 0;
    },

    // URL validation
    isValidURL(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    },

    // Zip code validation (Indian)
    isValidZipCode(zipCode) {
        return /^\d{6}$/.test(zipCode.replace(/\s/g, ''));
    },

    // UPI ID validation
    isValidUPI(upiId) {
        const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z]{3,}$/;
        return upiRegex.test(upiId);
    },

    // GST validation (India)
    isValidGST(gst) {
        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        return gstRegex.test(gst);
    },

    // Aadhaar validation (India)
    isValidAadhaar(aadhaar) {
        return /^\d{12}$/.test(aadhaar);
    },

    // Pan validation (India)
    isValidPAN(pan) {
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        return panRegex.test(pan);
    }
};

// Form field validator class
class FormFieldValidator {
    constructor(fieldId) {
        this.field = document.getElementById(fieldId);
        this.errorElement = null;
        this.value = '';
    }

    setErrorElement(elementId) {
        this.errorElement = document.getElementById(elementId);
        return this;
    }

    getValue() {
        return this.field?.value?.trim() || '';
    }

    validate(validatorFunc, errorMessage) {
        this.value = this.getValue();

        if (!validatorFunc(this.value)) {
            this.showError(errorMessage);
            return false;
        }

        this.clearError();
        return true;
    }

    required(errorMessage = 'This field is required') {
        const value = this.getValue();
        if (!value) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    min(length, errorMessage) {
        const value = this.getValue();
        if (value.length < length) {
            this.showError(errorMessage || `Minimum ${length} characters required`);
            return false;
        }
        this.clearError();
        return true;
    }

    max(length, errorMessage) {
        const value = this.getValue();
        if (value.length > length) {
            this.showError(errorMessage || `Maximum ${length} characters allowed`);
            return false;
        }
        this.clearError();
        return true;
    }

    email(errorMessage = 'Please enter a valid email address') {
        const value = this.getValue();
        if (!FormValidator.isValidEmail(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    phone(errorMessage = 'Please enter a valid 10-digit phone number') {
        const value = this.getValue();
        if (!FormValidator.isValidPhone(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    password(errorMessage = 'Password must have 8+ chars, 1 uppercase, 1 number, 1 special character') {
        const value = this.getValue();
        if (!FormValidator.isValidPassword(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    name(errorMessage = 'Please enter a valid name (letters only, min 2 characters)') {
        const value = this.getValue();
        if (!FormValidator.isValidName(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    cardNumber(errorMessage = 'Please enter a valid 16-digit card number') {
        const value = this.getValue();
        if (!FormValidator.isValidCardNumber(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    cvv(errorMessage = 'Please enter a valid 3 or 4 digit CVV') {
        const value = this.getValue();
        if (!FormValidator.isValidCVV(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    expiry(errorMessage = 'Please enter a valid expiry date (MM/YY)') {
        const value = this.getValue();
        if (!FormValidator.isValidExpiry(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    zipCode(errorMessage = 'Please enter a valid 6-digit pin code') {
        const value = this.getValue();
        if (!FormValidator.isValidZipCode(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    upi(errorMessage = 'Please enter a valid UPI ID (e.g., name@bank)') {
        const value = this.getValue();
        if (!FormValidator.isValidUPI(value)) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    match(otherId, errorMessage = 'Fields do not match') {
        const otherValue = document.getElementById(otherId)?.value?.trim();
        if (this.getValue() !== otherValue) {
            this.showError(errorMessage);
            return false;
        }
        this.clearError();
        return true;
    }

    showError(message) {
        if (this.field) {
            this.field.style.borderColor = 'var(--danger-color)';
            this.field.style.backgroundColor = '#fff5f5';
        }

        if (this.errorElement) {
            this.errorElement.textContent = message;
            this.errorElement.style.display = 'block';
            this.errorElement.style.color = 'var(--danger-color)';
            this.errorElement.style.fontSize = '12px';
            this.errorElement.style.marginTop = '5px';
        }
    }

    clearError() {
        if (this.field) {
            this.field.style.borderColor = '';
            this.field.style.backgroundColor = '';
        }

        if (this.errorElement) {
            this.errorElement.textContent = '';
            this.errorElement.style.display = 'none';
        }
    }
}

// Form validation utility
class FormValidationHelper {
    constructor(formSelector) {
        this.form = document.querySelector(formSelector);
        this.validators = new Map();
        this.errors = [];
    }

    addValidator(fieldId, validationRules) {
        this.validators.set(fieldId, validationRules);
        return this;
    }

    validate() {
        this.errors = [];

        this.validators.forEach((rules, fieldId) => {
            const validator = new FormFieldValidator(fieldId);
            
            rules.forEach(rule => {
                if (!rule.validate(validator)) {
                    this.errors.push({
                        field: fieldId,
                        message: rule.message
                    });
                }
            });
        });

        return this.errors.length === 0;
    }

    getErrors() {
        return this.errors;
    }

    showErrors() {
        this.errors.forEach(error => {
            const validator = new FormFieldValidator(error.field);
            validator.showError(error.message);
        });
    }

    resetForm() {
        if (this.form) {
            this.form.reset();
        }
        this.validators.forEach((rules, fieldId) => {
            new FormFieldValidator(fieldId).clearError();
        });
    }
}

// Input mask helpers
const InputMask = {
    // Format card number with spaces (1234 5678 9012 3456)
    cardNumber(input) {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            let formatted = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formatted;
        });
    },

    // Format phone number ((123) 456-7890)
    phone(input) {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 10) value = value.slice(0, 10);
            
            let formatted = '';
            if (value.length > 0) {
                formatted = value.slice(0, 3);
                if (value.length > 3) {
                    formatted += ' ' + value.slice(3, 6);
                }
                if (value.length > 6) {
                    formatted += ' ' + value.slice(6, 10);
                }
            }
            e.target.value = formatted || value;
        });
    },

    // Format expiry date (MM/YY)
    expiry(input) {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 4) value = value.slice(0, 4);
            
            let formatted = '';
            if (value.length > 0) {
                formatted = value.slice(0, 2);
                if (value.length > 2) {
                    formatted += '/' + value.slice(2, 4);
                }
            }
            e.target.value = formatted;
        });
    },

    // Format pin code (only numbers)
    zipCode(input) {
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
        });
    },

    // Format percentage (0-100)
    percentage(input) {
        input.addEventListener('input', (e) => {
            let value = parseInt(e.target.value.replace(/\D/g, '')) || 0;
            if (value > 100) value = 100;
            e.target.value = value;
        });
    }
};

// Real-time validation with debounce
function setupRealtimeValidation(form, validators) {
    const fields = form.querySelectorAll('input, textarea');
    
    fields.forEach(field => {
        field.addEventListener('input', debounce(() => {
            const fieldValidator = validators[field.id];
            if (fieldValidator) {
                fieldValidator(field);
            }
        }, 300));
    });
}

// Password strength indicator
function setupPasswordStrengthIndicator(inputId, indicatorId) {
    const input = document.getElementById(inputId);
    const indicator = document.getElementById(indicatorId);

    if (!input || !indicator) return;

    input.addEventListener('input', (e) => {
        const password = e.target.value;
        let strength = 0;

        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[@$!%*?&]/.test(password)) strength++;

        const strengthTexts = ['', 'Weak', 'Fair', 'Good', 'Strong'];
        const strengthColors = ['#999', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

        indicator.textContent = strengthTexts[strength];
        indicator.style.color = strengthColors[strength];
    });
}
