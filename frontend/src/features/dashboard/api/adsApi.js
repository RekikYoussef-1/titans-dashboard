import { api } from '../../../shared/api/client'

export const get = (url, params) => api.get(url, { params }).then((r) => r.data)