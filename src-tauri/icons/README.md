# 图标文件说明

## 当前图标源文件

仓库内维护的主图标源文件：

```bash
icons/source.svg
```

修改这个文件后，可重新生成整套平台图标：

```bash
npx tauri icon ./src-tauri/icons/source.svg
```

## 需要的图标尺寸

Tauri 需要以下尺寸的图标文件：

```
icons/
├── 32x32.png          # 32x32 像素
├── 128x128.png        # 128x128 像素
├── 128x128@2x.png     # 256x256 像素 (Retina)
├── icon.icns          # Mac 应用图标 (多尺寸集合)
└── icon.ico           # Windows 图标 (可选)
```

## 生成图标的方法

### 方法 1: 使用在线工具

1. 准备一个 512x512 的 PNG 图标
2. 访问 https://icon.kitchen/
3. 上传图标，选择样式
4. 下载生成的图标包
5. 解压后复制到 `src-tauri/icons/` 目录

### 方法 2: 使用 tauri-icon 工具

```bash
# 安装
npm install -g @tauri-apps/cli

# 生成图标 (需要 512x512 的 source.png)
npx tauri icon ./src-tauri/icons/source.png
```

### 方法 3: 手动转换

```bash
# 使用 ImageMagick
convert source.png -resize 32x32 icons/32x32.png
convert source.png -resize 128x128 icons/128x128.png
convert source.png -resize 256x256 icons/128x128@2x.png

# 生成 .icns (需要 macOS)
mkdir icon.iconset
convert source.png -resize 16x16 icon.iconset/icon_16x16.png
convert source.png -resize 32x32 icon.iconset/icon_16x16@2x.png
convert source.png -resize 32x32 icon.iconset/icon_32x32.png
convert source.png -resize 64x64 icon.iconset/icon_32x32@2x.png
convert source.png -resize 128x128 icon.iconset/icon_128x128.png
convert source.png -resize 256x256 icon.iconset/icon_128x128@2x.png
convert source.png -resize 256x256 icon.iconset/icon_256x256.png
convert source.png -resize 512x512 icon.iconset/icon_256x256@2x.png
convert source.png -resize 512x512 icon.iconset/icon_512x512.png
convert source.png -resize 1024x1024 icon.iconset/icon_512x512@2x.png
iconutil -c icns icon.iconset -o icons/icon.icns
```

## 开发说明

当前仓库已经包含可直接使用的正式 `SVG` 图标源，一般不再需要临时占位图标。

## 图标设计建议

- **简洁明了** - 避免过多细节
- **高对比度** - 在深色/浅色背景下都清晰
- **有意义** - 体现应用功能（模型切换）
- **独特性** - 容易识别

## 推荐尺寸

**主要使用:** 512x512 PNG
- 用于生成所有其他尺寸
- 用于 GitHub 仓库展示
- 用于应用商店
