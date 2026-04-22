# 密码管理器 (Password Manager)

> 一款轻量极简的本地密码管理器，安全存储您的账号密码

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.2.2-green.svg)](https://github.com/duo2333/password-manager/releases)
[![Platform](https://img.shields.io/badge/Platform-Windows-lightgrey.svg)](https://github.com/duo2333/password-manager/releases)

## 📖 项目简介

密码管理器是一款**完全离线**的本地密码管理工具，采用 AES-256 加密算法保护您的敏感数据。无需联网、无需注册账号，所有数据都安全存储在您的本地设备上。

### 核心特点

- 🔒 **完全离线** - 数据永远留在您的设备上
- 🔐 **AES-256 加密** - 行业先进的数据加密保护
- ⚡ **轻量极速** - 基于 Electron + Vite，启动迅速
- 🎨 **现代界面** - 简洁美观的扁平化设计
- 📦 **便携使用** - 无需安装，解压即用

---

## ✨ 功能特性

### 密码管理
- ✅ 添加/编辑/删除密码条目
- ✅ 自定义名称（如"GitHub 账号"、"公司邮箱"）
- ✅ 网站、用户名、密码、备注完整记录
- ✅ 多标签分类管理
- ✅ 实时搜索（支持名称、网站、用户名、标签）

### 安全保护
- ✅ 主密码保护（PBKDF2 密钥派生）
- ✅ AES-256-CBC 加密存储
- ✅ 修改主密码功能
- ✅ 剪贴板 12 秒自动清除
- ✅ 锁定功能（一键返回解锁界面）

### 便捷操作
- ✅ 密码生成器（可配置长度、字符类型）
- ✅ 一键复制（用户名/密码）
- ✅ 打开网站（自动在浏览器打开）
- ✅ 悬浮快捷窗口（右下角弹出，15 秒自动关闭）
- ✅ 全局快捷键 `Alt+Shift+P` 唤起

### 数据管理
- ✅ 导入/导出（支持 JSON 和 CSV 格式）
- ✅ CSV 编码智能识别（UTF-8 / GBK）
- ✅ 批量导入支持

---

## 📁 数据存储

### 存储位置

| 系统 | 路径 |
|------|------|
| Windows | `%APPDATA%\Password Manager\data.json` |


### 数据结构

```json
{
  "version": "1.0.0",
  "salt": "随机盐值（用于密钥派生）",
  "masterKeyHash": "主密码哈希值（用于验证）",
  "encryptedEntries": {
    "iv": "初始化向量",
    "ciphertext": "加密后的密码数据",
    "salt": "加密盐值"
  }
}
```

### 安全说明

- **主密码不存储**：系统只存储主密码的哈希值，用于验证身份
- **数据加密**：所有密码条目使用 AES-256-CBC 加密
- **密钥派生**：使用 PBKDF2 算法，防止暴力破解
- **每次加密使用随机 IV**：防止相同明文产生相同密文

---

## 🚀 快速开始

### 系统要求

- Windows 10/11（64 位）
- 至少 200MB 可用磁盘空间

### 安装方式

#### 下载可执行文件

1. 前往 [Releases](https://github.com/duo2333/password-manager/releases) 下载最新版本
2. 解压到任意目录
3. 双击 `Password Manager.exe` 运行



### 首次使用

1. 启动软件后，设置您的**主密码**（请牢记，无法找回）
2. 点击 `+` 添加第一个密码条目
3. 填写名称、网站、用户名、密码等信息
4. 点击保存即可

---

## 📖 使用指南

### 添加密码

1. 点击顶部工具栏的 `＋` 按钮
2. 填写以下信息：
   - **名称**：自定义名称（如"GitHub 账号"）
   - **网站**：网站域名（如 `github.com`）
   - **用户名**：登录用户名或邮箱
   - **密码**：登录密码（可点击 🎲 自动生成）
   - **标签**：输入后回车添加（支持多标签）
   - **备注**：可选备注信息
3. 点击 **保存**

### 复制密码

#### 方式一：列表直接复制
- 点击密码卡片上的 `📋` 按钮复制密码
- 点击用户名旁的 `📋` 按钮复制用户名

#### 方式二：悬浮快捷窗口（推荐）
1. 点击密码卡片上的 `🌐` 按钮
2. 浏览器自动打开网站
3. 右下角弹出悬浮窗口，点击 **复制账号** 或 **复制密码**
4. 窗口 15 秒后自动关闭

### 搜索密码

在顶部搜索框输入关键词，支持搜索：
- 名称
- 网站
- 用户名
- 标签

### 标签筛选

点击左侧边栏的标签，快速筛选对应分类的密码。

### 导入/导出

#### 导出
1. 点击 `📤` 导出按钮
2. 选择格式：
   - **确定** = JSON 格式
   - **取消** = CSV 格式（Excel 可打开）

#### 导入
1. 点击 `📥` 导入按钮
2. 选择 JSON 或 CSV 文件
3. 如果是 CSV 文件，选择编码：
   - **确定** = UTF-8（软件导出的格式）
   - **取消** = GBK（Excel 编辑的格式）

### 修改主密码

1. 点击 `⚙️` 设置按钮
2. 点击 **修改主密码**
3. 输入当前密码和新密码
4. 点击 **确认修改**

### 锁定软件

点击 `🔒` 按钮，软件返回解锁界面，需要重新输入主密码。

---

## 🏗️ 技术架构

### 技术栈

| 技术 | 用途 |
|------|------|
| Electron 28 | 桌面应用框架 |
| Vite 5 | 前端构建工具 |
| HTML/CSS/JS | 前端界面（无框架） |
| crypto-js | AES-256 加密 |
| electron-builder | 应用打包 |

### 项目结构

```
password-manager/
├── package.json              # 项目配置
├── vite.config.js            # Vite 构建配置
├── src/
│   ├── main/                 # Electron 主进程
│   │   ├── index.js          # 主入口、IPC 通信
│   │   ├── preload.js        # 预加载脚本
│   │   ├── crypto.js         # 加密模块
│   │   └── storage.js        # 数据存储模块
│   └── renderer/             # 渲染进程（前端）
│       ├── index.html        # 主页面
│       ├── float-window.html # 悬浮窗口页面
│       ├── css/
│       │   ├── style.css     # 主样式
│       │   └── float-window.css # 悬浮窗口样式
│       └── js/
│           ├── app.js        # 入口文件
│           ├── ui.js         # UI 逻辑
│           ├── generator.js  # 密码生成器
│           └── float-window.js # 悬浮窗口逻辑
└── build/                    # 构建输出
```

### 加密流程

```
用户输入主密码
    ↓
PBKDF2 密钥派生
    ↓
生成主密钥 + 哈希值
    ↓
哈希值用于验证身份
主密钥用于 AES-256 加密/解密
    ↓
加密数据保存到 data.json
```

---

## 📋 版本历史

### v1.2.2（最新）- 2026-04-21

**新增功能**：
- 导入 CSV 时支持编码选择（UTF-8 / GBK）
- 导出 CSV 自动添加 UTF-8 BOM 标记

**修复问题**：
- 修复 Excel 编辑的 CSV 导入后中文显示乱码的问题

### v1.2.1 - 2026-04-21

**修复问题**：
- 修复 CSV 导入后没有数据的问题
- 新增 `parseCSVLine` 函数，正确解析 CSV 格式

**改进**：
- 支持多种 CSV 格式（带引号/无引号/混合）
- 降低最少字段要求（只需网站、用户名、密码）

### v1.2.0 - 2026-04-21

**新增功能**：
- 名称字段：添加密码时可输入自定义名称
- 修改主密码：设置弹窗新增修改主密码功能

**优化改进**：
- 悬浮窗口位置：从左下角移至右下角
- 悬浮窗口样式：蓝色强调边框 + 加深阴影

### v1.1.0 - 2026-04-21

**新增功能**：
- 悬浮快捷窗口：点击 🌐 打开网站时弹出
- 窗口特性：右下角显示、毛玻璃效果、15 秒自动关闭

### v1.0.0 - 2026-04-21

**初始版本**：
- 主密码保护
- AES-256 加密存储
- 密码增删改查
- 密码生成器
- 标签分类
- 导入/导出

---

## 🔧 开发指南

### 开发环境

```bash
# 安装 Node.js（推荐 v18+）
# https://nodejs.org/

# 克隆项目
git clone https://github.com/duo2333/password-manager.git
cd password-manager

# 安装依赖
npm install

# 开发模式
npm run electron:dev

# 构建前端
npm run build

# 打包 Windows
npm run electron:build:win
```

### 构建命令

| 命令                           | 说明            |
| ---------------------------- | ------------- |
| `npm run dev`                | 启动 Vite 开发服务器 |
| `npm run build`              | 构建前端资源        |
| `npm run electron:dev`       | Electron 开发模式 |
| `npm run electron:build`     | 打包所有平台        |
| `npm run electron:build:win` | 仅打包 Windows   |

### 打包配置

在 `package.json` 的 `build` 字段中配置：

```json
{
  "build": {
    "appId": "com.simple-password-manager.app",
    "productName": "Password Manager",
    "directories": {
      "output": "release"
    },
    "win": {
      "target": [
        {
          "target": "dir",
          "arch": ["x64"]
        }
      ]
    }
  }
}
```

---

## 📝 常见问题

### Q: 忘记主密码怎么办？

A: 出于安全设计，主密码无法找回。如果忘记主密码，您需要：
1. 删除 `%APPDATA%\Password Manager\data.json` 文件
2. 重新启动软件，设置新的主密码
3. **注意**：此操作会丢失所有已保存的密码数据

### Q: 数据文件可以备份吗？

A: 可以。备份 `%APPDATA%\Password Manager\data.json` 文件即可。恢复时将文件放回原位置即可。

### Q: 支持多设备同步吗？

A: 当前版本仅支持本地存储。如需多设备同步，可以手动复制 `data.json` 文件到其他设备。

### Q: 为什么 CSV 导入后中文乱码？

A: 请在导入时选择正确的编码：
- 软件导出的 CSV 选择 **UTF-8**
- Excel 编辑的 CSV 选择 **GBK**

### Q: 剪贴板多久清除？

A: 复制密码后 12 秒自动清除剪贴板，防止密码泄露。

---

## 📄 许可证

本项目采用 [MIT 许可证](LICENSE)。

---

## 🙏 致谢

- [Electron](https://www.electronjs.org/) - 桌面应用框架
- [Vite](https://vitejs.dev/) - 前端构建工具
- [crypto-js](https://github.com/brix/crypto-js) - 加密库
- [electron-builder](https://www.electron.build/) - 应用打包工具

---

## 📧 反馈与支持

如有问题或建议，请通过以下方式联系：

- [提交 Issue](https://github.com/duo2333/password-manager/issues)
- [发起 Pull Request](https://github.com/duo2333/password-manager/pulls)

---

**安全提示**：请妥善保管您的主密码，它是保护您所有密码数据的唯一钥匙。
