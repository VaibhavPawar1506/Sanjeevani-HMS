import { useState, useEffect } from 'react'

/**
 * Custom hook for fetching data
 * @param {Function} fetchFn - Async function that returns data
 * @param {Array} dependencies - Dependencies array for useEffect
 * @param {Boolean} immediate - Whether to fetch immediately on mount
 * @returns {Object} - { data, loading, error, refetch }
 */
export const useFetch = (fetchFn, dependencies = [], immediate = true) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const refetch = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn()
      setData(result)
    } catch (err) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (immediate) {
      refetch()
    }
  }, dependencies)

  return { data, loading, error, refetch }
}

/**
 * Hook for handling form submissions with API calls
 * @param {Function} submitFn - Async function for form submission
 * @param {Function} onSuccess - Callback on success
 * @param {Function} onError - Callback on error
 * @returns {Object} - { submit, loading, error }
 */
export const useFormSubmit = (submitFn, onSuccess, onError) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (formData) => {
    setLoading(true)
    setError(null)
    try {
      const result = await submitFn(formData)
      onSuccess && onSuccess(result)
      return result
    } catch (err) {
      const errorMessage = err.message || 'An error occurred'
      setError(errorMessage)
      onError && onError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { submit, loading, error }
}

/**
 * Hook for API pagination
 * @param {Function} fetchFn - Async function that takes page and limit
 * @param {Number} initialPage - Starting page number
 * @param {Number} pageSize - Items per page
 * @returns {Object} - Pagination state and methods
 */
export const usePagination = (fetchFn, initialPage = 1, pageSize = 10) => {
  const [data, setData] = useState([])
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchPage = async (page = currentPage) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchFn(page, pageSize)
      setData(result.data || result)
      setTotalPages(result.totalPages || 1)
      setCurrentPage(page)
    } catch (err) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPage()
  }, [])

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      fetchPage(page)
    }
  }

  const nextPage = () => goToPage(currentPage + 1)
  const prevPage = () => goToPage(currentPage - 1)

  return {
    data,
    loading,
    error,
    currentPage,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
  }
}
