<template>
	<view class="page">
		<view class="Alottery">
			<view class="AlotteryMain">
				<view class="graph-page">
					<view class="plate-wrapper" ref="plateWrapper" :style="bgColor">
						<view class="item-plate" :style="plateCss(index)" v-for="(item, index) in plateList"
							:key="index">
							<p style="font-size: 55rpx;">{{ item.prizeName }}</p>
							<!-- <img :src="item.prizeImg" alt="" /> -->
						</view>
					</view>
					<view class="btn-container">
						<view @click="extract" class="btn"></view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		onMounted,
		onBeforeUnmount
	} from 'vue'
	import {
		getWheelData
	} from '@/utils/storage'
	// 响应式数据 
	const plateList = ref([])
	const isRunning = ref(false)
	const rotateAngle = ref(0)
	const baseRunAngle = ref(360 * 5)
	const totalRunAngle = ref(0)
	const activeIndex = ref(0)
	const wrapDom = ref(null)
	const currentWheel = ref(null)
	const defaultImage = ref('https://placeholder.com/image.png')
	const plateWrapper = ref(null)
	// 计算属性 
	const bgColor = computed(() => {
		const len = plateList.value.length
		const color = ['#fda403', '#f33535']
		let colorVal = ''

		plateList.value.forEach((item, index) => {
			colorVal += `${color[index % 2]} ${(360 / len) * index}deg ${(360 / len) * (index + 1)}deg,`
		})

		return `background: conic-gradient(${colorVal.slice(0, -1)})`
	})

	const plateCss = computed(() => {
		return (i) => {
			if (!plateList.value.length) return ''
			return `
      width: ${Math.floor(2 * 485 * Math.sin(((rotateAngle.value / 2) * Math.PI) / 180))}upx;
      height: 600upx;
      transform: rotate(${rotateAngle.value * i + rotateAngle.value / 2}deg);
      transform-origin: 50% 100%;
    `
		}
	})

	const loadWheelData = () => {
		const data = getWheelData()
		console.log('Loaded wheel data:', data)

		if (data.currentWheelId && data.wheels) {
			currentWheel.value = data.wheels.find(w => w.id === data.currentWheelId)
			console.log('Current wheel:', currentWheel.value)

			if (currentWheel.value) {
				// 转换数据格式为plateList需要的结构
				plateList.value = currentWheel.value.prizes.map(item => ({
					prizeName: item.name,
					prizeImg: defaultImage.value,
					probability: item.probability
				}))

				// 初始化转盘角度 
				rotateAngle.value = 360 / plateList.value.length
				totalRunAngle.value = baseRunAngle.value + 360 - activeIndex.value * rotateAngle.value - rotateAngle
					.value / 2
			}
		}
	}

	const extract = () => {
		if (isRunning.value) return
		isRunning.value = true
		drawFu()
	}

	const drawFu = () => {
		if (!plateList.value.length) return

		// 使用本地存储的概率设置 
		const totalProb = plateList.value.reduce((sum, item) => sum + item.probability, 0)
		const random = Math.random() * totalProb
		let cumulativeProb = 0

		for (let i = 0; i < plateList.value.length; i++) {
			cumulativeProb += plateList.value[i].probability
			if (random <= cumulativeProb) {
				activeIndex.value = i
				break
			}
		}

		rotateAngle.value = 360 / plateList.value.length
		totalRunAngle.value = baseRunAngle.value + 360 - activeIndex.value * rotateAngle.value - rotateAngle.value / 2
		startRun()
	}

	const startRun = () => {
		if (!wrapDom.value) return

		wrapDom.value.setAttribute(
			'style',
			`${bgColor.value};
     transform: rotate(${totalRunAngle.value}deg);
     transition: all 4s ease;`
		)
		wrapDom.value.addEventListener('transitionend', stopRun)
	}

	const stopRun = () => {
		isRunning.value = false
		if (wrapDom.value) {
			wrapDom.value.setAttribute(
				'style',
				`${bgColor.value};
       transform: rotate(${totalRunAngle.value - baseRunAngle.value}deg);`
			)
		}

		// 抽奖结束后的处理 
		console.log('抽奖结果:', plateList.value[activeIndex.value].prizeName)
		uni.showToast({
			title: `转到: ${plateList.value[activeIndex.value].prizeName}`,
			icon: 'none',
			duration: 3000
		})
	}

	// 生命周期
	onMounted(() => {
		loadWheelData()
		wrapDom.value = document.getElementsByClassName('plate-wrapper')[0]
	})

	onBeforeUnmount(() => {
		if (wrapDom.value) {
			wrapDom.value.removeEventListener('transitionend', stopRun)
		}
	})
</script>

<style lang="scss" scoped>
	.page {
		width: 100vw;
		height: 100vh;
		background-color: #fff;
		display: flex;
		justify-content: center;

		.Alottery {
			width: 630upx;
			height: 630upx;
			background-color: #f9d76c;
			border-radius: 50%;
			display: flex;
			justify-content: center;
			align-items: center;

			.title {
				text-align: center;
				color: #fff;
				font-size: 32px;
				line-height: 4rem;
			}

			.AlotteryMain {
				width: 100%;
				height: 600upx;
				display: flex;
				justify-content: center;
				align-items: center;

				.graph-page {
					width: 1200upx;
					height: 1200upx;
					transform: scale(0.5);
					position: relative;
					/* 确保绝对定位相对于这个容器 */
				}

				.plate-wrapper {
					width: 1200upx;
					height: 1200upx;
					border-radius: 50%;
				}

				.item-plate {
					margin: auto;
					box-sizing: border-box;
					position: absolute;
					top: 0upx;
					left: 0upx;
					right: 0upx;
				}

				.item-plate img {
					width: 135upx;
					height: 135upx;
					margin-top: 30upx;
					margin: auto;
					display: block;
					padding: 10upx;
					box-sizing: border-box;
				}

				.item-plate p {
					width: 100%;
					height: 75upx;
					color: #fff;
					font-size: 22px;
					text-align: center;
					line-height: 22px;
					margin-top: 60upx;
					padding: 0 20upx;
					box-sizing: border-box;
				}

				.btn-container {
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
					width: 160px;
					height: 160px;
					z-index: 10;
				}

				.btn {
					width: 100%;
					height: 100%;
					background: url('https://www.jq22.com/demo/jquerylocal201912122316/img/btn_lottery.png') no-repeat center / 100% 100%;
					position: relative;
					cursor: pointer;
				}

				.btn::before {
					content: '';
					width: 230rpx;
					height: 230rpx;
					background: url('/static/指针.png') no-repeat center / 100% 100%;
					position: absolute;
					left: 50%;
					top: -20rpx;
					transform: translateX(-50%);
					z-index: 11;
				}
			}
		}
	}
</style>