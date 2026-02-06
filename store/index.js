import {
	defineStore
} from 'pinia'
import {
	getStorage,
	setStorage
} from '@/utils/storage'

const STORAGE_KEY = 'wheel_lottery_data'

export const useWheelStore = defineStore('wheel', {
	state: () => ({
		wheels: [],
		currentWheelId: null
	}),
	getters: {
		currentWheel: (state) => {
			return state.wheels.find(wheel => wheel.id === state.currentWheelId) || null
		}
	},
	actions: {
		loadFromStorage() {
			const data = getStorage(STORAGE_KEY)
			if (data) {
				this.wheels = data.wheels || []
				this.currentWheelId = data.currentWheelId || null
			}
		},
		saveToStorage() {
			setStorage(STORAGE_KEY, {
				wheels: this.wheels,
				currentWheelId: this.currentWheelId
			})
		},
		addWheel(wheel) {
			this.wheels.push(wheel)
			this.saveToStorage()
		},
		updateWheel(updatedWheel) {
			const index = this.wheels.findIndex(w => w.id === updatedWheel.id)
			if (index !== -1) {
				this.wheels[index] = updatedWheel
				this.saveToStorage()
			}
		},
		deleteWheel(id) {
			this.wheels = this.wheels.filter(w => w.id !== id)
			if (this.currentWheelId === id) {
				this.currentWheelId = null
			}
			this.saveToStorage()
		},
		setCurrentWheel(id) {
			this.currentWheelId = id
			this.saveToStorage()
		}
	}
})