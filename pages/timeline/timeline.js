// pages/timeline/timeline.js
const app = getApp()

Page({
  data: {
    records: [],
    filteredRecords: [],
    filterType: 'all',
    filterOptions: [
      { value: 'all', label: '全部' },
      { value: 'checkin', label: '入住验房' },
      { value: 'problem', label: '房屋问题' },
      { value: 'damage', label: '物品损坏' },
      { value: 'repair', label: '维修记录' },
      { value: 'other', label: '其他' }
    ]
  },

  onLoad() {
    this.loadRecords()
  },

  onShow() {
    this.loadRecords()
  },

  loadRecords() {
    const houseId = app.globalData.currentHouse?.id
    const records = app.getRecords(houseId)
    
    // 格式化时间
    const formattedRecords = records.map(r => ({
      ...r,
      dateStr: this.formatDate(r.createdAt),
      timeStr: this.formatTime(r.createdAt)
    }))

    this.setData({ 
      records: formattedRecords,
      filteredRecords: formattedRecords 
    })
  },

  // 筛选
  onFilterChange(e) {
    const type = e.currentTarget.dataset.value
    this.setData({ filterType: type })
    
    if (type === 'all') {
      this.setData({ filteredRecords: this.data.records })
    } else {
      const filtered = this.data.records.filter(r => r.type === type)
      this.setData({ filteredRecords: filtered })
    }
  },

  // 查看详情
  viewDetail(e) {
    const record = e.currentTarget.dataset.record
    // 显示详情弹窗或跳转详情页
    wx.showModal({
      title: record.typeName,
      content: `${record.dateStr} ${record.timeStr}\n${record.note || '无备注'}\n照片数：${record.photos.length}`,
      showCancel: false
    })
  },

  // 删除记录
  deleteRecord(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这条存证记录吗？',
      success: (res) => {
        if (res.confirm) {
          app.deleteRecord(id)
          this.loadRecords()
          wx.showToast({
            title: '已删除',
            icon: 'success'
          })
        }
      }
    })
  },

  // 预览照片
  previewPhotos(e) {
    const photos = e.currentTarget.dataset.photos
    const urls = photos.map(p => p.path)
    wx.previewImage({
      urls
    })
  },

  // 格式化日期
  formatDate(timestamp) {
    const date = new Date(timestamp)
    const y = date.getFullYear()
    const m = (date.getMonth() + 1).toString().padStart(2, '0')
    const d = date.getDate().toString().padStart(2, '0')
    return `${y}-${m}-${d}`
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp)
    const h = date.getHours().toString().padStart(2, '0')
    const min = date.getMinutes().toString().padStart(2, '0')
    return `${h}:${min}`
  }
})
