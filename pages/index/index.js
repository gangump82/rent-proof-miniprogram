// pages/index/index.js
const app = getApp()

// 存证类型
const RECORD_TYPES = [
  { type: 'checkin', name: '入住验房', icon: '🏠', desc: '入住时房屋状况' },
  { type: 'problem', name: '房屋问题', icon: '⚠️', desc: '漏水、损坏等问题' },
  { type: 'damage', name: '物品损坏', icon: '🔨', desc: '家具家电损坏' },
  { type: 'repair', name: '维修记录', icon: '🔧', desc: '维修过程记录' },
  { type: 'other', name: '其他存证', icon: '📝', desc: '其他需要记录的事项' }
]

Page({
  data: {
    hasHouse: false,
    house: null,
    recentRecords: [],
    recordTypes: RECORD_TYPES,
    stats: {
      total: 0,
      checkin: 0,
      problem: 0,
      damage: 0,
      repair: 0
    }
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    // 获取当前房源
    const houses = app.getHouses()
    if (houses.length > 0) {
      this.setData({ 
        hasHouse: true, 
        house: houses[0] 
      })
      
      // 获取该房源的记录
      const records = app.getRecords(houses[0].id)
      const recentRecords = records.slice(0, 5)
      
      // 统计
      const stats = {
        total: records.length,
        checkin: records.filter(r => r.type === 'checkin').length,
        problem: records.filter(r => r.type === 'problem').length,
        damage: records.filter(r => r.type === 'damage').length,
        repair: records.filter(r => r.type === 'repair').length
      }
      
      this.setData({ recentRecords, stats })
    } else {
      this.setData({ 
        hasHouse: false, 
        house: null,
        recentRecords: [],
        stats: { total: 0, checkin: 0, problem: 0, damage: 0, repair: 0 }
      })
    }
  },

  // 添加房源
  goAddHouse() {
    wx.navigateTo({
      url: '/pages/house/house'
    })
  },

  // 选择存证类型并跳转
  selectType(e) {
    const type = e.currentTarget.dataset.type
    if (!this.data.hasHouse) {
      wx.showToast({
        title: '请先添加房源',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: `/pages/record/record?type=${type}`
    })
  },

  // 快速拍照存证
  quickRecord() {
    if (!this.data.hasHouse) {
      wx.showToast({
        title: '请先添加房源',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: '/pages/record/record?type=checkin'
    })
  },

  // 查看时间线
  goTimeline() {
    wx.switchTab({
      url: '/pages/timeline/timeline'
    })
  },

  // 导出证据包
  goExport() {
    if (this.data.stats.total === 0) {
      wx.showToast({
        title: '暂无存证记录',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: '/pages/export/export'
    })
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp)
    const m = date.getMonth() + 1
    const d = date.getDate()
    const h = date.getHours().toString().padStart(2, '0')
    const min = date.getMinutes().toString().padStart(2, '0')
    return `${m}月${d}日 ${h}:${min}`
  }
})
