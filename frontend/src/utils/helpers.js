import { format, formatDistanceToNow, parseISO } from 'date-fns'

/**
 * Format date to display format
 */
export const formatDate = (date, formatStr = 'dd MMM yyyy') => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr)
  } catch (error) {
    return '-'
  }
}

/**
 * Format date and time
 */
export const formatDateTime = (date, formatStr = 'dd MMM yyyy HH:mm') => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr)
  } catch (error) {
    return '-'
  }
}

/**
 * Format date as relative time (e.g., "2 days ago")
 */
export const formatDateRelative = (date) => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return formatDistanceToNow(dateObj, { addSuffix: true })
  } catch (error) {
    return '-'
  }
}

/**
 * Format currency
 */
export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
  }).format(amount)
}

/**
 * Format percentage
 */
export const formatPercentage = (value, decimals = 2) => {
  return `${(value * 100).toFixed(decimals)}%`
}

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return '-'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`
  }
  if (cleaned.length === 12) {
    return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 7)} ${cleaned.slice(7)}`
  }
  return phone
}

/**
 * Validate email
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate phone number
 */
export const validatePhoneNumber = (phone) => {
  const phoneRegex = /^(\+91|0)?[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/\D/g, ''))
}

/**
 * Validate password strength
 */
export const validatePasswordStrength = (password) => {
  const strength = {
    score: 0,
    feedback: [],
  }

  if (password.length >= 8) strength.score++
  else strength.feedback.push('At least 8 characters')

  if (password.length >= 12) strength.score++
  else if (password.length === 0) ;
  else strength.feedback.push('At least 12 characters for strong password')

  if (/[a-z]/.test(password)) strength.score++
  else strength.feedback.push('Include lowercase letters')

  if (/[A-Z]/.test(password)) strength.score++
  else strength.feedback.push('Include uppercase letters')

  if (/\d/.test(password)) strength.score++
  else strength.feedback.push('Include numbers')

  if (/[!@#$%^&*]/.test(password)) strength.score++
  else strength.feedback.push('Include special characters')

  return strength
}

/**
 * Get initials from name
 */
export const getInitials = (name) => {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

/**
 * Truncate string
 */
export const truncateString = (str, length = 50) => {
  if (!str) return '-'
  return str.length > length ? `${str.slice(0, length)}...` : str
}

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Get status color class
 */
export const getStatusColor = (status, colorMap) => {
  return colorMap?.[status] || 'gray'
}

/**
 * Generate random color
 */
export const getRandomColor = () => {
  const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500']
  return colors[Math.floor(Math.random() * colors.length)]
}

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Create error message from response
 */
export const getErrorMessage = (error) => {
  if (typeof error === 'string') return error
  if (error?.message) return error.message
  if (error?.error) return error.error
  return 'An error occurred'
}
