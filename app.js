// app.js
App({
  globalData: {
    currentHouse: null,
    location: null
  },

  onLaunch() {
    // 初始化
    this.initApp()
  },

  async initApp() {
    // 获取当前位置
    try {
      const location = await this.getLocation()
      this.globalData.location = location
    } catch (e) {
      console.log('获取位置失败', e)
    }

    // 检查是否有房源
    const houses = this.getHouses()
    if (houses.length > 0) {
      this.globalData.currentHouse = houses[0]
    }
  },

  // 获取位置
  getLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        success: res => resolve(res),
        fail: reject
      })
    })
  },

  // 获取房源列表
  getHouses() {
    return wx.getStorageSync('rent_proof_houses') || []
  },

  // 保存房源
  saveHouse(house) {
    const houses = this.getHouses()
    const index = houses.findIndex(h => h.id === house.id)
    if (index >= 0) {
      houses[index] = house
    } else {
      houses.unshift(house)
    }
    wx.setStorageSync('rent_proof_houses', houses)
  },

  // 获取存证记录
  getRecords(houseId) {
    const all = wx.getStorageSync('rent_proof_records') || []
    if (houseId) {
      return all.filter(r => r.houseId === houseId)
    }
    return all
  },

  // 保存存证记录
  saveRecord(record) {
    const all = this.getRecords()
    all.unshift(record)
    wx.setStorageSync('rent_proof_records', all)
  },

  // 删除存证记录
  deleteRecord(recordId) {
    const all = this.getRecords()
    const filtered = all.filter(r => r.id !== recordId)
    wx.setStorageSync('rent_proof_records', filtered)
  }
})
