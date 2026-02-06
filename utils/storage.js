// 统一管理本地存储 
export const setStorage = (key, value) => {
	try {
		uni.setStorageSync(key, JSON.stringify(value))
	} catch (e) {
		console.error('Storage save error:', e)
	}
}

export const getStorage = (key) => {
	try {
		const value = uni.getStorageSync(key)
		return value ? JSON.parse(value) : null
	} catch (e) {
		console.error('Storage read error:', e)
		return null
	}
}

export const removeStorage = (key) => {
	try {
		uni.removeStorageSync(key)
	} catch (e) {
		console.error('Storage remove error:', e)
	}
}

// 轮盘数据专用方法 
const STORAGE_KEY = 'wheel_lottery_data'

export const getWheelData = () => {
	return getStorage(STORAGE_KEY) || {
		wheels: [],
		currentWheelId: null
	}
}

export const saveWheelData = (data) => {
	setStorage(STORAGE_KEY, data)
}