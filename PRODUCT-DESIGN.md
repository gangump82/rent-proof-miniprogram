# 租房维权存证 - 产品设计文档

> 产品名称：租房存证 / 房租记 / 存证通（待定）
> 平台：微信小程序
> 核心价值：为租客提供入住存证、问题记录、维权文档生成

---

## 一、产品定位

**一句话描述：** 租房人的电子证据包

**目标用户：**
- 一二线城市租房人群（18-35岁）
- 面临押金纠纷、房屋质量问题
- 需要存证维权的租客

**使用场景：**
1. 入住时拍照存档
2. 发现问题随时记录
3. 退租时生成证据包
4. 维权时一键生成文档

---

## 二、功能模块

### MVP 功能（V1.0）

```
┌─────────────────────────────────────────────────────────┐
│                    租房存证 小程序                        │
├─────────────────────────────────────────────────────────┤
│  首页                                                    │
│  ├── 当前房源卡片                                        │
│  ├── 快捷操作                                            │
│  │   ├── 📸 入住存证                                     │
│  │   ├── 📝 问题记录                                     │
│  │   ├── 📄 证据包导出                                   │
│  │   └── ⚖️ 维权助手                                     │
│  └── 存证时间线                                          │
├─────────────────────────────────────────────────────────┤
│  存证页                                                  │
│  ├── 拍照（自动加水印：时间+地点）                        │
│  ├── 选择存证类型                                        │
│  │   ├── 入住验房                                        │
│  │   ├── 房屋问题                                        │
│  │   ├── 物品损坏                                        │
│  │   ├── 维修记录                                        │
│  │   └── 其他                                            │
│  ├── 添加备注                                            │
│  └── 保存到时间线                                        │
├─────────────────────────────────────────────────────────┤
│  时间线页                                                │
│  ├── 按日期排序的存证记录                                │
│  ├── 每条记录显示：时间、类型、缩略图、备注               │
│  ├── 点击查看详情/大图                                   │
│  └── 长按删除                                            │
├─────────────────────────────────────────────────────────┤
│  导出页                                                  │
│  ├── 选择时间范围                                        │
│  ├── 选择记录类型                                        │
│  ├── 预览证据包                                          │
│  └── 导出为图片/PDF                                      │
├─────────────────────────────────────────────────────────┤
│  维权助手                                                │
│  ├── 押金退还申请书（模板）                              │
│  ├── 房屋维修催告函（模板）                              │
│  ├── 解除合同通知书（模板）                              │
│  └── 填写信息 → 生成文档                                 │
└─────────────────────────────────────────────────────────┘
```

### 后续版本（V2.0+）

- 合同扫描 + 风险条款识别
- 多房源管理
- 云端备份（微信云开发）
- 维权案例库
- 律师咨询入口

---

## 三、页面流程

```
┌──────────┐     ┌──────────┐     ┌──────────┐
│   首页   │────▶│  存证页  │────▶│  拍照    │
└──────────┘     └──────────┘     └──────────┘
     │                │                 │
     │                ▼                 ▼
     │          ┌──────────┐     ┌──────────┐
     │          │ 选择类型 │     │ 水印叠加 │
     │          └──────────┘     └──────────┘
     │                                   │
     ▼                                   ▼
┌──────────┐                       ┌──────────┐
│  时间线  │◀──────────────────────│ 保存记录 │
└──────────┘                       └──────────┘
     │
     ▼
┌──────────┐     ┌──────────┐     ┌──────────┐
│  导出页  │────▶│ 选择记录 │────▶│ 生成图片 │
└──────────┘     └──────────┘     └──────────┘
                                        │
                                        ▼
                                  ┌──────────┐
                                  │ 保存/分享│
                                  └──────────┘
```

---

## 四、数据模型

### 本地存储结构（wx.setStorageSync）

```javascript
// 房源信息
const house = {
  id: 'house_001',
  name: '阳光花园3栋502',        // 房源名称
  address: '北京市朝阳区...',     // 地址
  landlord: '张三',              // 房东姓名
  landlordPhone: '138****1234',  // 房东电话
  rentStart: '2025-01-01',       // 租期开始
  rentEnd: '2026-01-01',         // 租期结束
  deposit: 3000,                 // 押金
  monthlyRent: 5000,             // 月租
  createdAt: 1704067200000       // 创建时间
}

// 存证记录
const record = {
  id: 'record_001',
  houseId: 'house_001',
  type: 'checkin',               // checkin/problem/damage/repair/other
  typeName: '入住验房',
  photos: [
    {
      path: 'wxfile://xxx.jpg',  // 本地路径
      thumbnail: 'wxfile://xxx_thumb.jpg',
      watermark: {
        time: '2025-01-01 14:30:00',
        location: '北京市朝阳区阳光花园3栋502'
      }
    }
  ],
  note: '客厅墙面有划痕',
  createdAt: 1704095400000
}

// 存储键名
const STORAGE_KEYS = {
  HOUSES: 'rent_proof_houses',       // 房源列表
  RECORDS: 'rent_proof_records',     // 存证记录
  SETTINGS: 'rent_proof_settings'    // 设置
}
```

---

## 五、UI 设计规范

### 色彩

```
主色：#1677FF（蓝色，信任感）
辅色：#52C41A（绿色，安全）
警告：#FF4D4F（红色，问题/警示）
背景：#F5F5F5
卡片：#FFFFFF
文字：#1F1F1F（主）/ #8C8C8C（次）
```

### 字体

```
标题：32rpx / 36rpx（加粗）
正文：28rpx
辅助：24rpx
```

### 组件

- 卡片圆角：16rpx
- 按钮圆角：8rpx
- 间距：24rpx / 32rpx

---

## 六、技术实现要点

### 1. 拍照 + 水印

```javascript
// 使用 Canvas 叠加水印
async function addWatermark(imagePath, location) {
  const ctx = wx.createCanvasContext('watermarkCanvas')
  
  // 绘制原图
  const imgInfo = await getImageInfo(imagePath)
  ctx.drawImage(imagePath, 0, 0, imgInfo.width, imgInfo.height)
  
  // 水印文字
  ctx.setFontSize(24)
  ctx.setFillStyle('rgba(255,255,255,0.8)')
  ctx.fillText(`时间: ${formatTime(new Date())}`, 20, imgInfo.height - 60)
  ctx.fillText(`地点: ${location}`, 20, imgInfo.height - 30)
  
  // 导出图片
  return new Promise((resolve) => {
    ctx.draw(false, () => {
      wx.canvasToTempFilePath({
        canvasId: 'watermarkCanvas',
        success: res => resolve(res.tempFilePath)
      })
    })
  })
}
```

### 2. 本地存储管理

```javascript
// 存储管理类
class StorageManager {
  static getRecords(houseId) {
    const all = wx.getStorageSync(STORAGE_KEYS.RECORDS) || []
    return all.filter(r => r.houseId === houseId)
  }
  
  static addRecord(record) {
    const all = wx.getStorageSync(STORAGE_KEYS.RECORDS) || []
    all.unshift(record)
    wx.setStorageSync(STORAGE_KEYS.RECORDS, all)
  }
  
  static deleteRecord(recordId) {
    const all = wx.getStorageSync(STORAGE_KEYS.RECORDS) || []
    const filtered = all.filter(r => r.id !== recordId)
    wx.setStorageSync(STORAGE_KEYS.RECORDS, filtered)
  }
}
```

### 3. 导出图片

```javascript
// 生成证据包图片
async function generateEvidenceImage(records) {
  // 使用 Canvas 绘制时间线
  // 导出为长图
  // 保存到相册
}
```

### 4. 获取位置

```javascript
// 获取当前位置用于水印
function getLocation() {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        // 逆地理编码获取地址
        resolve(`${res.latitude},${res.longitude}`)
      },
      fail: reject
    })
  })
}
```

---

## 七、项目结构

```
rent-proof-miniprogram/
├── app.js                 # 小程序入口
├── app.json               # 全局配置
├── app.wxss               # 全局样式
├── pages/
│   ├── index/             # 首页
│   │   ├── index.js
│   │   ├── index.json
│   │   ├── index.wxml
│   │   └── index.wxss
│   ├── record/            # 存证页
│   ├── timeline/          # 时间线页
│   ├── export/            # 导出页
│   └── helper/            # 维权助手
├── components/
│   ├── record-card/       # 记录卡片组件
│   ├── photo-grid/        # 照片网格组件
│   └── watermark-canvas/   # 水印画布组件
├── utils/
│   ├── storage.js         # 存储工具
│   ├── watermark.js       # 水印处理
│   ├── location.js        # 位置工具
│   └── date.js            # 日期格式化
├── assets/
│   └── icons/             # 图标资源
└── templates/             # 文档模板
    ├── deposit-refund.txt # 押金退还申请书
    ├── repair-notice.txt  # 维修催告函
    └── contract-terminate.txt # 解除合同通知书
```

---

## 八、开发计划

### 第 1 周：基础框架
- [ ] 项目初始化
- [ ] 首页 UI
- [ ] 存证页 UI
- [ ] 拍照功能

### 第 2 周：核心功能
- [ ] 水印叠加
- [ ] 本地存储
- [ ] 时间线展示
- [ ] 导出功能

### 第 3 周：完善优化
- [ ] 维权文档模板
- [ ] 多房源管理
- [ ] UI 细节优化
- [ ] 测试 & 修复

---

## 九、后续迭代方向

1. **合同解析** — OCR 识别合同，标注风险条款
2. **云端备份** — 防止手机丢失数据丢失
3. **维权案例** — 收集真实案例供参考
4. **律师入口** — 对接法律服务平台

---

*文档版本：v1.0*
*更新时间：2026-03-17*
