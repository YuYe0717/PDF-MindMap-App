# 贡献指南

感谢你对PDF思维导图生成器的关注！欢迎任何形式的贡献。

## 🤝 如何贡献

### 报告Bug

如果你发现了Bug，请：

1. 检查 [Issues](https://github.com/yourusername/pdf-mindmap-app/issues) 是否已有相关问题
2. 如果没有，创建新Issue，包含：
   - 清晰的标题
   - 详细的复现步骤
   - 期望行为和实际行为
   - 系统环境信息
   - 截图（如果适用）

### 提出新功能

如果你有好的想法，请：

1. 创建Feature Request Issue
2. 描述功能的使用场景
3. 说明为什么需要这个功能
4. 如果可以，提供设计建议

### 提交代码

#### 开发流程

1. **Fork仓库**
   ```bash
   # 点击页面右上角的Fork按钮
   ```

2. **克隆到本地**
   ```bash
   git clone https://github.com/your-username/pdf-mindmap-app.git
   cd pdf-mindmap-app
   ```

3. **创建特性分支**
   ```bash
   git checkout -b feature/amazing-feature
   ```

4. **安装依赖**
   ```bash
   npm install
   ```

5. **开发和测试**
   ```bash
   npm run dev
   ```

6. **提交更改**
   ```bash
   git add .
   git commit -m "feat: 添加某某功能"
   ```

7. **推送到GitHub**
   ```bash
   git push origin feature/amazing-feature
   ```

8. **创建Pull Request**
   - 访问你的Fork仓库
   - 点击"New Pull Request"
   - 填写PR描述

#### 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

- `feat:` 新功能
- `fix:` Bug修复
- `docs:` 文档更新
- `style:` 代码格式（不影响功能）
- `refactor:` 重构
- `perf:` 性能优化
- `test:` 测试相关
- `chore:` 构建/工具配置

示例：
```bash
feat: 添加PDF批量处理功能
fix: 修复思维导图缩放问题
docs: 更新API文档
```

#### 代码规范

1. **TypeScript**
   - 使用TypeScript编写代码
   - 提供完整的类型定义
   - 避免使用`any`

2. **React组件**
   - 使用函数组件和Hooks
   - 组件单一职责
   - 提供PropTypes或TypeScript接口

3. **代码风格**
   - 使用ESLint规则
   - 2空格缩进
   - 使用单引号
   - 添加必要的注释

4. **文件结构**
   - 组件：`src/renderer/components/`
   - 工具：`src/renderer/utils/`
   - 样式：`src/renderer/styles/`
   - 主进程：`src/main/`

#### 测试

- 确保现有功能正常工作
- 添加新功能时考虑边界情况
- 手动测试所有改动

## 📝 文档

如果你的PR涉及：

- 新功能：更新README.md和USAGE.md
- API变更：更新相关文档
- 配置变更：更新配置说明

## 🎨 UI/UX

UI改动请：

- 保持Material Design风格
- 确保响应式设计
- 考虑可访问性
- 提供截图或动图

## 🔍 代码审查

PR将会被审查，审查要点：

- [ ] 代码质量
- [ ] 功能完整性
- [ ] 测试覆盖
- [ ] 文档完整
- [ ] 性能影响
- [ ] 安全性

## 🏆 贡献者

感谢所有贡献者！你的名字将出现在：

- README.md贡献者列表
- 项目Release说明
- 关于页面

## 📜 许可证

提交代码即表示你同意代码在MIT许可证下发布。

## 💬 社区

- 尊重他人
- 建设性反馈
- 友好讨论
- 帮助新人

## 🎯 优先级

当前最需要贡献的领域：

1. **功能完善**
   - [ ] PDF表格提取
   - [ ] 思维导图编辑
   - [ ] 主题切换
   - [ ] 多语言支持

2. **性能优化**
   - [ ] 大文件处理
   - [ ] 渲染性能
   - [ ] 内存管理

3. **用户体验**
   - [ ] 错误处理
   - [ ] 进度显示
   - [ ] 快捷键
   - [ ] 撤销/重做

4. **文档**
   - [ ] API文档
   - [ ] 开发指南
   - [ ] 示例代码
   - [ ] 视频教程

## 📧 联系方式

有问题？联系我们：

- Email: your.email@example.com
- Issues: [GitHub Issues](https://github.com/yourusername/pdf-mindmap-app/issues)

---

再次感谢你的贡献！🙏







