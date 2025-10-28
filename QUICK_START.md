# 快速启动指南

这是一个5分钟快速启动指南，帮助你快速运行PDF思维导图生成器。

## 🚀 快速开始（3步）

### 步骤1：安装依赖

```bash
npm install
```

**如果安装速度慢，可以使用国内镜像：**
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### 步骤2：启动开发服务器

**方法1：使用批处理文件（推荐）**
```bash
# 正常启动（不自动打开控制台）
双击运行：启动应用（无控制台）.bat

# 测试实时生成功能
双击运行：测试实时生成功能.bat

# 测试通义千问API
双击运行：测试通义千问API.bat
```

**方法2：命令行启动**
```bash
npm run dev
```

应用将自动打开，等待几秒钟加载完成。

**🔧 调试模式**
如需查看详细日志信息：
1. 在应用中按 **F12** 打开开发者工具
2. 切换到 **Console** 标签页
3. 查看详细的处理日志和错误信息

### 步骤3：使用应用

1. **上传PDF**
   - 拖拽PDF文件到窗口
   - 或点击上传区域选择文件

2. **查看思维导图**
   - 等待10-20秒自动生成
   - 使用鼠标拖拽和缩放

3. **导出结果**
   - 点击右侧导出按钮
   - 选择格式并保存

就这么简单！🎉

## 📦 打包为exe（Windows）

```bash
npm run build:win
```

打包好的exe在 `release` 文件夹中。

## ⚡ 常见问题

### 安装失败？

尝试清理缓存：
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### 启动失败？

检查Node.js版本：
```bash
node --version  # 应该 >= 16.0
npm --version   # 应该 >= 8.0
```

### PDF解析不出来？

- 确保是文字型PDF（非扫描版）
- 检查PDF文件大小（<50MB）
- 尝试其他PDF文件

## 🎯 下一步

- 阅读 [README.md](./README.md) 了解详细功能
- 阅读 [USAGE.md](./USAGE.md) 学习高级用法
- 查看 [CHANGELOG.md](./CHANGELOG.md) 了解版本历史

## 💡 提示

- 第一次运行会下载Electron，需要等待
- 开发模式会自动打开DevTools
- 推荐使用Chrome浏览器内核

## 🆘 需要帮助？

- 查看 [Issues](https://github.com/yourusername/pdf-mindmap-app/issues)
- 发送邮件：your.email@example.com

---

祝使用愉快！如果有帮助，请给个⭐Star！







