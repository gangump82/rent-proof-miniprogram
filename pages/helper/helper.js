// pages/helper/helper.js
const app = getApp()

// 文档模板
const TEMPLATES = [
  {
    id: 'deposit',
    name: '押金退还申请书',
    icon: '💰',
    desc: '申请退还押金',
    fields: ['landlord', 'landlordPhone', 'deposit', 'bankAccount']
  },
  {
    id: 'repair',
    name: '房屋维修催告函',
    icon: '🔧',
    desc: '催促房东维修',
    fields: ['landlord', 'problem', 'days']
  },
  {
    id: 'terminate',
    name: '解除合同通知书',
    icon: '📄',
    desc: '提前解除租赁合同',
    fields: ['landlord', 'reason', 'moveOutDate']
  },
  {
    id: 'complaint',
    name: '投诉举报信',
    icon: '📮',
    desc: '向相关部门投诉',
    fields: ['department', 'problem', 'evidence']
  }
]

Page({
  data: {
    templates: TEMPLATES,
    currentTemplate: null,
    showForm: false,
    formData: {},
    generatedDoc: ''
  },

  // 选择模板
  selectTemplate(e) {
    const id = e.currentTarget.dataset.id
    const template = TEMPLATES.find(t => t.id === id)
    
    // 预填充房源信息
    const house = app.globalData.currentHouse || {}
    const formData = {
      landlord: house.landlord || '',
      landlordPhone: house.landlordPhone || '',
      deposit: house.deposit || ''
    }
    
    this.setData({ 
      currentTemplate: template, 
      showForm: true,
      formData
    })
  },

  // 输入处理
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`formData.${field}`]: e.detail.value
    })
  },

  // 生成文档
  generateDoc() {
    const { currentTemplate, formData } = this.data
    let content = ''

    switch (currentTemplate.id) {
      case 'deposit':
        content = this.generateDepositDoc(formData)
        break
      case 'repair':
        content = this.generateRepairDoc(formData)
        break
      case 'terminate':
        content = this.generateTerminateDoc(formData)
        break
      case 'complaint':
        content = this.generateComplaintDoc(formData)
        break
    }

    this.setData({ generatedDoc: content })
  },

  // 押金退还申请书
  generateDepositDoc(data) {
    const house = app.globalData.currentHouse
    const date = this.formatDate(Date.now())
    
    return `押金退还申请书

尊敬的房东 ${data.landlord || '[房东姓名]'}：

本人于 _____ 年 _____ 月 _____ 日与您签订了位于 ${house?.address || '[房屋地址]'} 的房屋租赁合同，并支付押金人民币 ${data.deposit || '[金额]'} 元。

现租赁合同已到期/终止，本人已按合同约定完成房屋交接，房屋及设施完好。根据合同约定，请您在收到本申请后 _____ 日内退还押金。

收款账户信息：
户名：____________________
开户行：__________________
账号：____________________

联系人：__________________
联系电话：________________

此致

申请人：__________________
日期：${date}

---
本文档由"租房存证"小程序生成，建议配合存证记录使用
`
  },

  // 维修催告函
  generateRepairDoc(data) {
    const house = app.globalData.currentHouse
    const date = this.formatDate(Date.now())
    
    return `房屋维修催告函

尊敬的房东 ${data.landlord || '[房东姓名]'}：

本人承租您位于 ${house?.address || '[房屋地址]'} 的房屋，现就房屋维修事宜通知如下：

存在问题描述：
${data.problem || '[请描述具体问题]'}

根据《民法典》第七百一十二条规定，出租人应当履行租赁物的维修义务。请您在收到本函后 ${data.days || '7'} 日内完成维修。

如逾期未维修，本人将自行维修，费用从租金中扣除。

此致

承租人：__________________
联系电话：________________
日期：${date}

---
本文档由"租房存证"小程序生成，建议配合存证记录使用
`
  },

  // 解除合同通知书
  generateTerminateDoc(data) {
    const house = app.globalData.currentHouse
    const date = this.formatDate(Date.now())
    
    return `解除合同通知书

尊敬的房东 ${data.landlord || '[房东姓名]'}：

本人承租您位于 ${house?.address || '[房屋地址]'} 的房屋，现因以下原因申请提前解除租赁合同：

解除原因：
${data.reason || '[请填写原因]'}

计划搬离日期：${data.moveOutDate || '[日期]'}

请您在收到本通知后安排房屋交接，并按合同约定退还押金。

此致

承租人：__________________
联系电话：________________
日期：${date}

---
本文档由"租房存证"小程序生成，建议配合存证记录使用
`
  },

  // 投诉举报信
  generateComplaintDoc(data) {
    const house = app.globalData.currentHouse
    const date = this.formatDate(Date.now())
    
    return `投诉举报信

致：${data.department || '[相关部门名称]'}

投诉人信息：
姓名：____________________
联系电话：________________
住址：${house?.address || '[房屋地址]'}

被投诉人信息：
姓名：${app.globalData.currentHouse?.landlord || '[房东姓名]'}
联系电话：${app.globalData.currentHouse?.landlordPhone || '[电话]'}

投诉事项：
${data.problem || '[请描述投诉事项]'}

证据材料：
${data.evidence || '[请列出证据]'}

投诉请求：
请相关部门依法调查处理，维护投诉人的合法权益。

此致

投诉人：__________________
日期：${date}

---
本文档由"租房存证"小程序生成
`
  },

  // 复制文档
  copyDoc() {
    wx.setClipboardData({
      data: this.data.generatedDoc,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success'
        })
      }
    })
  },

  // 关闭表单
  closeForm() {
    this.setData({ 
      showForm: false, 
      currentTemplate: null,
      generatedDoc: '' 
    })
  },

  // 格式化日期
  formatDate(timestamp) {
    const date = new Date(timestamp)
    const y = date.getFullYear()
    const m = (date.getMonth() + 1).toString().padStart(2, '0')
    const d = date.getDate().toString().padStart(2, '0')
    return `${y}年${m}月${d}日`
  }
})
