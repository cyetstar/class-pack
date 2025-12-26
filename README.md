# 书包整理助手 - 微信小程序

一个辅助学生整理书包的微信小程序，帮助管理课程和书籍，让整理书包变得简单有趣。

## 功能特性

### 1. 课程录入
- 支持录入周一至周五的课程安排
- 每节课可选择不同学科
- 支持添加、删除课程

### 2. 书籍管理
- 管理各学科的课本（语文、数学、英语、科学等）
- **拍照识别功能**：通过拍摄书籍封面自动识别课本题目，实现快速录入
- 支持手动添加书籍
- 支持编辑和删除书籍

### 3. 查看课程表
- 查看任意一天（周一至周五）的课程安排
- 按课程分组显示所需书籍
- 显示每个学科需要携带的书籍数量

### 4. 整理书包
- 点击"放进书包"开始整理
- 点击书籍卡片，书籍会以动画效果飞入书包
- 实时显示整理进度
- 按学科分组显示书籍

### 5. 完成提示
- 当所有书籍都放入书包后，显示庆祝动画
- "书籍带全，真棒！"的鼓励提示

## 技术栈

- 微信小程序原生开发
- 本地存储（wx.setStorageSync / wx.getStorageSync）
- CSS3 动画
- OCR识别（需要接入实际OCR API）

## 项目结构

```
class-pack/
├── app.js                 # 小程序入口文件
├── app.json              # 全局配置
├── app.wxss              # 全局样式
├── pages/                # 页面目录
│   ├── index/           # 首页
│   ├── course/          # 课程录入页面
│   ├── book/            # 书籍管理页面
│   ├── schedule/        # 课程表查看页面
│   └── pack/            # 整理书包页面
├── utils/                # 工具类
│   ├── storage.js       # 数据存储工具
│   ├── api.js           # API调用工具（OCR和DeepSeek）
│   ├── config.js        # API配置文件（包含密钥）
│   └── config.example.js # API配置模板
└── images/               # 图片资源（需要自行添加）
```

## 使用说明

### 1. 配置小程序
- 在 `project.config.json` 中配置你的小程序 AppID
- 在微信开发者工具中导入项目

### 2. API配置

小程序使用了以下第三方API服务，需要配置API密钥：

#### 配置步骤

1. **复制配置文件模板**
   ```bash
   cp utils/config.example.js utils/config.js
   ```

2. **编辑配置文件**
   
   打开 `utils/config.js`，填入你的API密钥：
   
   ```javascript
   module.exports = {
     // DeepSeek API配置
     deepseekAPIKey: "your-deepseek-api-key-here",
     deepseekAPIURL: "https://api.deepseek.com/v1/chat/completions",
   
     // 百度OCR配置
     baiduOCRAPIKey: "your-baidu-ocr-api-key-here",
     baiduOCRSecretKey: "your-baidu-ocr-secret-key-here",
   };
   ```

3. **获取API密钥**
   
   - **DeepSeek API**：访问 [DeepSeek官网](https://www.deepseek.com/) 注册账号并获取API密钥
   - **百度OCR API**：访问 [百度智能云](https://cloud.baidu.com/) 开通文字识别服务并获取API Key和Secret Key

4. **配置小程序合法域名**
   
   在微信公众平台配置以下合法域名：
   - `https://api.deepseek.com` - DeepSeek API
   - `https://aip.baidubce.com` - 百度OCR API

⚠️ **重要提示**：
- `utils/config.js` 文件包含敏感信息，已在 `.gitignore` 中，不会被提交到版本控制
- 请妥善保管你的API密钥，不要泄露给他人
- 建议定期更换API密钥以提高安全性

### 3. 添加图片资源
需要在 `images/` 目录下添加以下图片（或使用占位符）：
- `bg.jpg` - 首页背景图
- `bg2.jpg` - 内页背景图
- `btn.png` - 按钮背景图
- `bag.png` - 书包图标
- `default-book.png` - 默认书籍封面

### 4. OCR识别功能
小程序使用百度OCR进行图片文字识别，然后通过DeepSeek API进行语义分析，自动提取书籍名称和课程信息。配置好API密钥后即可使用拍照识别功能。

### 5. 数据存储
所有数据使用微信小程序的本地存储：
- 课程数据：`courses` key
- 书籍数据：`books` key

## 开发注意事项

1. **API配置**：必须配置 `utils/config.js` 文件中的API密钥，否则拍照识别功能无法使用
2. **合法域名**：需要在微信公众平台配置API服务的合法域名，否则在真机上无法调用API
3. **图片资源**：需要添加实际的图标和占位图片
4. **动画效果**：使用了CSS3动画，在不同设备上可能需要调整
5. **数据持久化**：使用本地存储，清除小程序数据会丢失所有信息

## 功能扩展建议

- 添加云存储功能，支持多设备同步
- 添加提醒功能，每天提醒整理书包
- 添加统计功能，记录整理书包的历史
- 支持自定义学科和课程
- 添加书籍分类（课本、练习册、作业本等）

## 许可证

MIT License

