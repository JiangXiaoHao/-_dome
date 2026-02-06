<template>
	<view class="container">
		<view class="header">
			<text class="title">我的轮盘</text>
		</view>

		<view class="wheel-list">
			<view v-for="wheel in wheels" :key="wheel.id" class="wheel-item" @click="goToPlay(wheel.id)">
				<image style="width: 60rpx;" src="/static/抽奖.png" mode="widthFix"></image>
				<text>{{ wheel.name }}</text>
				<view class="actions">
					<button size="mini" @click.stop="editWheel(wheel.id)">编辑</button>
					<button size="mini" type="warn" @click.stop="confirmDelete(wheel.id)">删除</button>
				</view>
			</view>
		</view>

		<button class="add-btn" type="primary" @click="goToCreate">新建轮盘</button>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted
	} from 'vue'
	import {
		getWheelData,
		saveWheelData
	} from '@/utils/storage'
	import {
		onShow,
	} from '@dcloudio/uni-app'
	const wheels = ref([])

	// 加载数据
	const loadData = () => {
		const data = getWheelData()
		wheels.value = data.wheels || []
	}

	// 删除轮盘 
	const deleteWheel = (id) => {
		const data = getWheelData()
		data.wheels = data.wheels.filter(w => w.id !== id)
		if (data.currentWheelId === id) {
			data.currentWheelId = null
		}
		saveWheelData(data)
		loadData()
	}

	// 确认删除
	const confirmDelete = (id) => {
		uni.showModal({
			title: '提示',
			content: '确定要删除这个轮盘吗？',
			success: (res) => {
				if (res.confirm) {
					deleteWheel(id)
				}
			}
		})
	}

	// 导航方法 
	const goToCreate = () => {
		uni.navigateTo({
			url: '/pages/index/create'
		})
	}

	const editWheel = (id) => {
		uni.navigateTo({
			url: `/pages/index/create?id=${id}`
		})
	}

	const goToPlay = (id) => {
		const data = getWheelData()
		data.currentWheelId = id
		saveWheelData(data)
		uni.navigateTo({
			url: '/pages/play/index'
		})
	}

	// 初始化 
	onMounted(() => {

	})
	onShow(() => {
		loadData()
	})
</script>

<style>
	.container {
		padding: 20px;
	}

	.header {
		margin-bottom: 20px;
	}

	.title {
		font-size: 24px;
		font-weight: bold;
	}

	.wheel-list {
		margin-bottom: 20px;
	}

	.wheel-item {
		padding: 15px;
		margin-bottom: 10px;
		border: 1px solid #eee;
		border-radius: 8px;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.actions {
		display: flex;
		gap: 10px;
	}

	.add-btn {
		margin-top: 20px;
	}
</style>