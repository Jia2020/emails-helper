# PDF 分页发件助手

![deployment](https://img.shields.io/badge/Vercel-Ready-brightgreen)

一个强大的 PDF 分页和批量邮件发送工具。支持上传 PDF、自动拆页、为每个收件人分配特定页面、生成自定义 PDF，最后一键批量发送。

## 功能特性

✨ **PDF 处理**
- 支持上传单个或多个 PDF 文件
- 自动合并多个 PDF
- 自动拆分为单页
- 页面预览和重命名
- 批量下载合成 PDF

✉️ **邮件发送**
- 支持两种发送模式：SMTP 直连 和 EmailJS
- 为每个收件人分配不同页面
- 自动生成自定义 PDF 作为附件
- 支持自定义邮件主题和内容
- 常用收件人保存功能

🚀 **部署**
- 完全适配 Vercel 无服务器架构
- 前端：React + Vite
- 后端：Vercel Serverless Functions
- 支持 SMTP 邮件发送和 EmailJS 集成

## 快速开始

### 本地开发

```bash
# 安装根目录依赖（用于 SMTP 支持）
npm install

# 安装客户端依赖
cd client
npm install
cd ..

# 启动开发服务器
npm run dev

# 访问 http://localhost:5173
```

### 部署到 Vercel

#### 方式一：使用 Vercel CLI

```bash
npm i -g vercel
vercel
```

#### 方式二：连接 GitHub

1. 推送代码到 GitHub
2. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
3. 点击「New Project」
4. 选择你的 GitHub 仓库
5. 点击「Deploy」

## 配置邮箱

### 选项 1：SMTP 直连（本地开发）

❌ **Vercel 线上不支持** - Vercel 容器无外网访问权限

适用于本地开发：
1. 配置你的邮箱 SMTP 服务器
2. 使用「应用专用密码」而非登录密码
3. 示例：
   - **Gmail**: SMTP 地址 `smtp.gmail.com`，端口 `465`
   - **QQ 邮箱**: SMTP 地址 `smtp.qq.com`，端口 `465`
   - **163 邮箱**: SMTP 地址 `smtp.163.com`，端口 `465`

### 选项 2：EmailJS（推荐用于 Vercel 线上部署）

✅ **Vercel 线上完全支持**

1. 访问 [EmailJS 官网](https://www.emailjs.com) 免费注册
2. 连接你的邮箱服务（如 Gmail、QQ 等）
3. 创建邮件模板，定义以下变量：
   - `to_email` - 收件人邮箱
   - `to_name` - 收件人姓名
   - `from_name` - 发件人姓名
   - `subject` - 邮件主题
   - `message` - 邮件内容
   - `attachment` - PDF 附件
4. 复制 Service ID、Public Key、Template ID
5. 填入应用配置中

## 项目结构

```
emails-helper/
├── api/
│   └── email.js              # Vercel Serverless Function
├── client/                   # React + Vite 前端
│   ├── src/
│   │   ├── components/       # React 组件
│   │   ├── api.js           # API 调用
│   │   ├── pdfUtils.js      # PDF 处理工具
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
├── package.json
├── vercel.json              # Vercel 配置
└── README.md
```

## API 端点

### POST `/api/email`

#### 测试 SMTP 连接

```javascript
{
  "action": "test",
  "host": "smtp.gmail.com",
  "port": 465,
  "secure": true,
  "user": "your-email@gmail.com",
  "pass": "your-app-password"
}
```

#### 发送邮件

```javascript
{
  "action": "send",
  "smtp": {
    "host": "smtp.gmail.com",
    "port": 465,
    "secure": true,
    "user": "your-email@gmail.com",
    "pass": "your-app-password"
  },
  "from": { "name": "发件人", "email": "sender@example.com" },
  "to": { "name": "收件人", "email": "recipient@example.com" },
  "subject": "PDF 文件",
  "text": "您好，附件是发给您的 PDF 文件，请查收。",
  "attachments": [
    {
      "filename": "document.pdf",
      "contentType": "application/pdf",
      "content": "base64-encoded-content"
    }
  ]
}
```

## 使用说明

1. **配置邮箱**
   - 选择邮箱服务商或自定义 SMTP
   - 填写邮箱地址和密码/授权码
   - 点击「测试连接」验证

2. **上传 PDF**
   - 拖拽或点击选择 PDF 文件
   - 支持一次选择多个 PDF（自动合并）
   - 自动拆分为单页显示

3. **分配页面**
   - 添加收件人
   - 选择页面并拖拽到收件人卡片
   - 可为每个收件人自定义邮件主题和内容

4. **生成 PDF**
   - 点击「生成新 PDF」合成收件人对应的页面
   - PDF 会自动保存在内存中

5. **发送邮件**
   - 拖拽 PDF 到发送区或点击「发送邮件」
   - 或点击「全部发送」一键发送所有

## 技术栈

- **前端**: React 18, Vite, Tailwind-like CSS
- **后端**: Node.js, Express (本地) / Vercel Functions (线上)
- **PDF 处理**: pdf-lib, pdfjs-dist
- **邮件**: Nodemailer, EmailJS

## 浏览器兼容性

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## 常见问题

**Q: 为什么线上部署后 SMTP 直连不工作？**
A: Vercel 容器没有外网访问权限。请改用 EmailJS 或部署在自己的服务器上。

**Q: 如何获取 Gmail 应用专用密码？**
A: 
1. 打开 [Google Account Security](https://myaccount.google.com/security)
2. 启用「2-Step Verification」
3. 在 「App passwords」中生成 16 位密码
4. 使用该密码作为邮箱密码

**Q: PDF 处理是否需要后端？**
A: 不需要。PDF 拆分、合并、预览全部在浏览器中进行，使用 pdf-lib 和 pdfjs-dist 库。

## 许可证

MIT

## 支持

遇到问题？[提交 Issue](https://github.com/Jia2020/emails-helper/issues)
