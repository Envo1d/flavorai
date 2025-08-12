import axios from 'axios'

const axiosClient = axios.create({
	baseURL: process.env.NEXT_PUBLIC_API_URL
})

let isRefreshing = false
let failedQueue: {
	resolve: (token: string) => void
	reject: (error: any) => void
}[] = []
type OnForbidden = () => void

let onForbiddenCallback: OnForbidden | null = null

export function setOnForbidden(cb: OnForbidden) {
	onForbiddenCallback = cb
}

const processQueue = (error: any, token: string | null = null) => {
	failedQueue.forEach(({ resolve, reject }) => {
		if (error) {
			reject(error)
		} else if (token) {
			resolve(token)
		}
	})
	failedQueue = []
}

axiosClient.interceptors.request.use(
	config => {
		const token =
			typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
		if (token) {
			config.headers = config.headers ?? {}
			config.headers.Authorization = `Bearer ${token}`
		}
		return config
	},
	error => Promise.reject(error)
)

axiosClient.interceptors.response.use(
	response => response,
	async error => {
		const originalRequest = error.config

		if (
			error.response?.status === 403 &&
			error.response?.data.message === 'No refresh_token provided'
		) {
			if (onForbiddenCallback) {
				onForbiddenCallback()
			} else if (typeof window !== 'undefined') {
				window.location.href = '/auth'
			}
			return Promise.reject(error)
		}

		if (error.response?.status === 401 && !originalRequest._retry) {
			if (isRefreshing) {
				try {
					const token = await new Promise<string>((resolve, reject) => {
						failedQueue.push({ resolve, reject })
					})
					originalRequest.headers.Authorization = `Bearer ${token}`
					return axiosClient(originalRequest)
				} catch (err) {
					return Promise.reject(err)
				}
			}

			originalRequest._retry = true
			isRefreshing = true

			return new Promise((resolve, reject) => {
				axiosClient
					.get('/auth/refresh')
					.then(({ data }) => {
						axiosClient.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`
						originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
						processQueue(null, data.accessToken)
						resolve(axiosClient(originalRequest))
					})
					.catch(err => {
						processQueue(err, null)
						reject(err)
					})
					.finally(() => {
						isRefreshing = false
					})
			})
		}

		return Promise.reject(error)
	}
)

export default axiosClient
