# SvgTools — SVG 视觉对比与实时代码编辑工作台

**跨平台 Electron 桌面工具，用于 Image-to-SVG 视觉对比、实时分屏 SVG 代码编辑与结构化样本导出。**

[![CI](https://github.com/RincolF/SvgTools/actions/workflows/ci.yml/badge.svg)](https://github.com/RincolF/SvgTools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) | 简体中文

---

## 项目简介

在做矢量图开发或 **多模态模型 Image-to-SVG 生成/迭代修复** 时，开发者经常要在图片对比、SVG 代码调试、截图复制和编号归档之间来回切换。**SvgTools** 将这条工作流整合进一个轻量级 Electron 桌面工作台：

- **主窗口（对比与批量归档）**：批量导入图片库、拖拽原图与 SVG 渲染图并排对比、剪贴板快捷粘贴（图片或 SVG 代码）、自动递增编号文件夹并一键导出（`原图.<ext>`、`svg渲染图.<ext>`、`svg.txt`）。
- **独立 SVG 代码编辑器**：左右分栏实时预览（150ms 防抖）、同步行号、一键 XML 格式化、`Ctrl+/` 注释、`Ctrl+F` 搜索高亮跳转、缩放平移、锚点辅助、一键将渲染结果复制为 PNG 截图到剪贴板。
- **跨平台与安全加固**：通过主进程自动获取系统桌面目录（支持 Windows / macOS / Linux），对 IPC 路径、外部链接协议与 SVG 预览内容做统一安全校验。

---

## 快速开始

```bash
git clone https://github.com/RincolF/SvgTools.git
cd SvgTools
npm install
npm start
```

### 语法检查与单元测试

```bash
npm run lint
npm test
```

### 打包构建

```bash
# Windows（未打包目录，快速）
npm run build

# Windows（完整安装包）
npm run dist

# macOS / Linux
npm run build:mac
npm run build:linux
```

国内镜像加速打包可参考 [打包说明.md](打包说明.md)。

---

## 安全机制

- `contextIsolation: true` + `nodeIntegration: false`，渲染进程仅通过 `preload.js` 访问受控 IPC。
- 外部链接严格校验仅允许 `http:` / `https:` 协议。
- 保存与打开子目录拦截 `..` 和非法路径分隔符，防止目录穿越。
- SVG 预览与 PNG 导出前自动清理 `<script>`、`on*=` 内联事件和 `javascript:`/`vbscript:` 链接，降低 XSS 风险。

详见 [SECURITY.md](SECURITY.md) 与 [CONTRIBUTING.md](CONTRIBUTING.md)。

---

## 开源协议

基于 [MIT License](LICENSE) 开源。
