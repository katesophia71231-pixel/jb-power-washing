export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (typeof error === 'string' && error.trim()) return error
  if (error?.response?.data?.message && typeof error.response.data.message === 'string') {
    return error.response.data.message
  }
  if (error?.message && typeof error.message === 'string') return error.message
  return fallback
}

export function normalizeApiError(error) {
  return {
    message: getApiErrorMessage(error),
    status: Number.isInteger(error?.response?.status) ? error.response.status : null,
    code: typeof error?.code === 'string' ? error.code : null,
  }
}
