// pages/export/export.js
const app = getApp()

Page({
  data: {
    records: [],
    selectedRecords: [],
    dateRange: 'all',
    dateRangeOptions: [
      { value: 'all', label: '全部' },
      { value: 'week', label: '最近一周' },
      { value: 'month', label: '最近一月' },
      { value: 'custom', label: '自定义' }
    ],
    isExporting: false
  },

  onLoad() {
    this.loadRecords()
  },

  loadRecords() {
    const houseId = app.globalData.currentHouse?.id
    const records = app.getRecords(houseId)
    this.setData({ 
      records,
      selectedRecords: records.map(r => r.id)
    })
  },

  // 切换日期范围
  onDateRangeChange(e) {
    const range = e.currentTarget.dataset.value
    this.setData({ dateRange: range })
    
    const now = Date.now()
    let filteredRecords = this.data.records
    
    if (range === 'week') {
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000
      filteredRecords = this.data.records.filter(r => r.createdAt >= weekAgo)
    } else if (range === 'month') {
      const monthAgo = now - 30 * 24 * 60 * 60 * 1000
      filteredRecords = this.data.records.filter(r => r.createdAt >= monthAgo)
    }
    
    this.setData({ 
      selectedRecords: filteredRecords.map(r => r.id)
    })
  },

  // 切换记录选择
  toggleRecord(e) {
    const id = e.currentTarget.dataset.id
    const selectedRecords = [...this.data.selectedRecords]
    const index = selectedRecords.indexOf(id)
    
    if (index >= 0) {
      selectedRecords.splice(index, 1)
    } else {
      selectedRecords.push(id)
    }
    
    this.setData({ selectedRecords })
  },

  // 全选/取消全选
  toggleAll() {
    if (this.data.selectedRecords.length === this.data.records.length) {
      this.setData({ selectedRecords: [] })
    } else {
      this.setData({ selectedRecords: this.data.records.map(r => r.id) })
    }
  },

  // 导出
  async exportEvidence() {
    if (this.data.selectedRecords.length === 0) {
      wx.showToast({ title: '请选择要导出的记录', icon: 'none' })
      return
    }

    this.setData({ isExporting: true })

    try {
      // 获取选中的记录
      const selectedRecords = this.data.records.filter(r => 
        this.data.selectedRecords.includes(r.id)
      )

      // 生成证据包图片（简化版：生成文字摘要）
      const content = this.generateSummary(selectedRecords)
      
      // 保存到剪贴板
      wx.setClipboardData({
        data: content,
        success: () => {
          wx.showToast({
            title: '已复制到剪贴板',
            icon: 'success'
          })
        }
      })

      // TODO: 实现图片生成功能

    } catch (e) {
      wx.showToast({
        title: '导出失败',
        icon: 'error'
      })
    } finally {
      this.setData({ isExporting: false })
    }
  },

  // 生成摘要
  generateSummary(records) {
    const house = app.globalData.currentHouse
    let content = `【租房存证汇总】\n\n`
    content += `房源：${house?.name || '未知'}\n`
    content += `地址：${house?.address || '未知'}\n`
    content += `导出时间：${this.formatTime(Date.now())}\n\n`
    content += `--- 存证记录 ---\n\n`
    
    records.forEach((r, i) => {
      content += `${i + 1}. 【${r.typeName}】\n`
      content += `   时间：${r.createdAtStr}\n`
      if (r.note) content += `   备注：${r.note}\n`
      content += `   照片：${r.photos.length}张\n\n`
    })
    
    content += `--- 共${records.length}条记录 ---\n`
    content += `\n本存证由"租房存证"小程序生成`
    
    return content
  },

  formatTime(timestamp) {
    const date = new Date(timestamp)
    const y = date.getFullYear()
    const m = (date.getMonth() + 1).toString().padStart(2, '0')
    const d = date.getDate().toString().padStart(2, '0')
    const h = date.getHours().toString().padStart(2, '0')
    const min = date.getMinutes().toString().padStart(2, '0')
    return `${y}-${m}-${d} ${h}:${min}`
  }
})
