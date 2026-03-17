// pages/record/record.js
const app = getApp()

// 存证类型配置
const TYPE_CONFIG = {
  checkin: { name: '入住验房', icon: '🏠' },
  problem: { name: '房屋问题', icon: '⚠️' },
  damage: { name: '物品损坏', icon: '🔨' },
  repair: { name: '维修记录', icon: '🔧' },
  other: { name: '其他存证', icon: '📝' }
}

Page({
  data: {
    type: 'checkin',
    typeName: '入住验房',
    typeIcon: '🏠',
    photos: [],
    note: '',
    location: null,
    isSaving: false
  },

  onLoad(options) {
    const type = options.type || 'checkin'
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.other
    
    this.setData({
      type,
      typeName: config.name,
      typeIcon: config.icon
    })

    // 获取位置
    this.getLocation()
  },

  // 获取位置
  async getLocation() {
    try {
      const location = await new Promise((resolve, reject) => {
        wx.getLocation({
          type: 'gcj02',
          success: resolve,
          fail: reject
        })
      })
      this.setData({ location })
    } catch (e) {
      console.log('获取位置失败', e)
    }
  },

  // 拍照
  takePhoto() {
    const count = 9 - this.data.photos.length
    if (count <= 0) {
      wx.showToast({
        title: '最多9张照片',
        icon: 'none'
      })
      return
    }

    wx.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: ['camera', 'album'],
      success: (res) => {
        const newPhotos = res.tempFiles.map(file => ({
          path: file.tempFilePath,
          size: file.size
        }))
        
        this.setData({
          photos: [...this.data.photos, ...newPhotos]
        })
      }
    })
  },

  // 预览照片
  previewPhoto(e) {
    const index = e.currentTarget.dataset.index
    const urls = this.data.photos.map(p => p.path)
    
    wx.previewImage({
      current: urls[index],
      urls
    })
  },

  // 删除照片
  deletePhoto(e) {
    const index = e.currentTarget.dataset.index
    const photos = this.data.photos.filter((_, i) => i !== index)
    this.setData({ photos })
  },

  // 输入备注
  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  // 保存存证
  async saveRecord() {
    if (this.data.photos.length === 0) {
      wx.showToast({
        title: '请至少拍一张照片',
        icon: 'none'
      })
      return
    }

    this.setData({ isSaving: true })

    try {
      // 生成带水印的照片
      const watermarkedPhotos = await this.addWatermarks()

      // 构建记录
      const record = {
        id: `record_${Date.now()}`,
        houseId: app.globalData.currentHouse?.id,
        type: this.data.type,
        typeName: this.data.typeName,
        photos: watermarkedPhotos,
        note: this.data.note,
        location: this.data.location ? `${this.data.location.latitude},${this.data.location.longitude}` : '',
        createdAt: Date.now(),
        createdAtStr: this.formatTime(Date.now())
      }

      // 保存
      app.saveRecord(record)

      wx.showToast({
        title: '存证成功',
        icon: 'success'
      })

      // 返回首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)

    } catch (e) {
      console.error('保存失败', e)
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      })
    } finally {
      this.setData({ isSaving: false })
    }
  },

  // 添加水印
  addWatermarks() {
    return Promise.all(
      this.data.photos.map(photo => this.addWatermark(photo.path))
    )
  },

  // 单张图片加水印
  addWatermark(imagePath) {
    return new Promise((resolve) => {
      const time = this.formatTime(Date.now())
      const location = this.data.location 
        ? `${this.data.location.latitude.toFixed(4)},${this.data.location.longitude.toFixed(4)}`
        : '未知位置'

      // 简化版：直接返回原路径，实际项目用 Canvas 加水印
      // TODO: 实现真正的水印叠加
      resolve({
        path: imagePath,
        watermark: {
          time,
          location
        }
      })
    })
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp)
    const y = date.getFullYear()
    const m = (date.getMonth() + 1).toString().padStart(2, '0')
    const d = date.getDate().toString().padStart(2, '0')
    const h = date.getHours().toString().padStart(2, '0')
    const min = date.getMinutes().toString().padStart(2, '0')
    const sec = date.getSeconds().toString().padStart(2, '0')
    return `${y}-${m}-${d} ${h}:${min}:${sec}`
  }
})
