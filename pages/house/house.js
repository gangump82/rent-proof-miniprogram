// pages/house/house.js
const app = getApp()

Page({
  data: {
    isEdit: false,
    house: {
      id: '',
      name: '',
      address: '',
      landlord: '',
      landlordPhone: '',
      rentStart: '',
      rentEnd: '',
      deposit: '',
      monthlyRent: ''
    }
  },

  onLoad(options) {
    if (options.id) {
      // 编辑模式
      const houses = app.getHouses()
      const house = houses.find(h => h.id === options.id)
      if (house) {
        this.setData({ isEdit: true, house })
      }
    }
  },

  // 输入处理
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`house.${field}`]: e.detail.value
    })
  },

  // 日期选择
  onDateChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`house.${field}`]: e.detail.value
    })
  },

  // 保存
  save() {
    const { house } = this.data
    
    // 验证必填
    if (!house.name) {
      wx.showToast({ title: '请输入房源名称', icon: 'none' })
      return
    }

    // 生成ID
    if (!house.id) {
      house.id = `house_${Date.now()}`
    }

    // 保存
    app.saveHouse(house)

    wx.showToast({
      title: '保存成功',
      icon: 'success'
    })

    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  }
})
