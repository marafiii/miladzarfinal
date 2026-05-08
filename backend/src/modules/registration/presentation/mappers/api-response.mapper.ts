export function toApiSuccess<T>(data: T, statusCode = 200) {
  return {
    data,
    meta: {
      status_code: statusCode,
      timestamp: new Date().toISOString(),
    },
  };
}
