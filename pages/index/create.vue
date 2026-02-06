<template>
	<view class="container">
		<view class="form-group">
			<text class="label">轮盘名称</text>
			<input v-model="wheel.name" placeholder="请输入轮盘名称" />
		</view>

		<view class="form-group">
			<text class="label">奖项设置</text>
			<view class="prize-list">
				<view v-for="(prize, index) in wheel.prizes" :key="index" class="prize-item">
					<input v-model="prize.name" placeholder="奖项名称" />
					<input v-model.number="prize.probability" type="number" placeholder="概率(%)" />
					<button size="mini" type="warn" @click="removePrize(index)">删除</button>
				</view>
			</view>
			<button size="mini" @click="addPrize">添加奖项</button>
		</view>

		<view class="form-group">
			<text class="label">谢谢惠顾概率</text>
			<input v-model.number="thankYouProbability" type="number" disabled />
		</view>

		<button type="primary" @click="saveWheel">保存</button>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		onMounted
	} from 'vue'
	import {
		getWheelData,
		saveWheelData
	} from '@/utils/storage'
	import {
		onLoad
	} from '@dcloudio/uni-app'
	const wheelId = ref(null)
	const wheel = ref({
		id: Date.now().toString(),
		name: '',
		prizes: [{
			name: '',
			probability: 10
		}]
	})

	// 计算谢谢惠顾概率
	const thankYouProbability = computed(() => {
		const total = wheel.value.prizes.reduce((sum, prize) => sum + (Number(prize.probability) || 0), 0)
		return Math.max(0, 100 - total)
	})
	onLoad((e) => {
		console.log(e);
		const query = e.id
		if (query) {
			wheelId.value = query
			const data = getWheelData()
			const existingWheel = data.wheels.find(w => w.id === query)
			if (existingWheel) {
				console.log(JSON.parse(JSON.stringify(existingWheel)));
				let arr = JSON.parse(JSON.stringify(existingWheel))
				arr.prizes.pop()
				wheel.value = arr
			}
		}
	})
	// 初始化数据 
	onMounted(() => {

	})

	// 添加奖项
	const addPrize = () => {
		wheel.value.prizes.push({
			name: '',
			probability: 10
		})
	}

	// 删除奖项
	const removePrize = (index) => {
		if (wheel.value.prizes.length > 1) {
			wheel.value.prizes.splice(index, 1)
		} else {
			uni.showToast({
				title: '至少保留一个奖项',
				icon: 'none'
			})
		}
	}

	// 保存轮盘
	const saveWheel = () => {
		// 验证数据
		if (!wheel.value.name.trim()) {
			uni.showToast({
				title: '请输入轮盘名称',
				icon: 'none'
			})
			return
		}

		for (const prize of wheel.value.prizes) {
			if (!prize.name.trim()) {
				uni.showToast({
					title: '请输入所有奖项名称',
					icon: 'none'
				})
				return
			}

			if (prize.probability <= 0) {
				uni.showToast({
					title: '概率必须大于0',
					icon: 'none'
				})
				return
			}
		}

		if (thankYouProbability.value < 0) {
			uni.showToast({
				title: '总概率不能超过100%',
				icon: 'none'
			})
			return
		}

		// 添加谢谢惠顾项 
		const prizesToSave = [...wheel.value.prizes]
		if (thankYouProbability.value > 0) {
			prizesToSave.push({
				name: '谢谢惠顾',
				probability: thankYouProbability.value
			})
		}

		const wheelToSave = {
			...wheel.value,
			prizes: prizesToSave
		}

		const data = getWheelData()

		if (wheelId.value) {
			// 更新现有轮盘
			const index = data.wheels.findIndex(w => w.id === wheelId.value)
			if (index !== -1) {
				data.wheels[index] = wheelToSave
			}
		} else {
			// 添加新轮盘
			data.wheels.push(wheelToSave)
		}

		saveWheelData(data)

		uni.showToast({
			title: '保存成功',
			icon: 'success'
		})

		setTimeout(() => {
			uni.navigateBack()
		}, 1500)
	}
</script>

<style>
	.container {
		padding: 20px;
	}

	.form-group {
		margin-bottom: 20px;
	}

	.label {
		display: block;
		margin-bottom: 8px;
		font-weight: bold;
	}

	input {
		border: 1px solid #ddd;
		padding: 8px;
		margin-bottom: 10px;
		width: 100%;
		box-sizing: border-box;
	}

	.prize-list {
		margin-bottom: 10px;
	}

	.prize-item {
		display: flex;
		gap: 10px;
		margin-bottom: 10px;
		align-items: center;
	}

	.prize-item input {
		flex: 1;
		margin-bottom: 0;
	}
</style>