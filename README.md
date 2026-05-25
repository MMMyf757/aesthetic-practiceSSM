# 审美感知训练 PWA

一个纯前端 PWA 原型：每天给一张图，用几个开放问题记录第一反应，并在本地生成轻量复盘。

## 当前能力

- 每天按日期自动换图
- 支持手动换一张
- 本地保存回答，不需要账号
- 记录页、周复盘、连续练习天数
- 复制备份与导入备份
- 支持部署为 HTTPS 后添加到手机主屏幕

## GitHub Pages

This repository is a static site. GitHub Pages can publish it directly from the `main` branch root:

1. Open repository Settings.
2. Go to Pages.
3. Set Source to `Deploy from a branch`.
4. Select branch `main` and folder `/ (root)`.
5. Save, then visit `https://mmmyf757.github.io/aesthetic-practiceSSM/`.

The PWA uses relative URLs so it works under the `/aesthetic-practiceSSM/` project path.

## 本地预览

当前目录是静态站点。可以用任意静态服务器打开，例如：

```bash
npx serve .
```

或者部署后直接访问线上地址。

## 部署到 Vercel

1. 新建一个 GitHub 仓库，把这些文件上传到仓库根目录。
2. 打开 Vercel，选择 `Add New Project`。
3. 导入这个仓库。
4. Framework Preset 选择 `Other`。
5. Build Command 留空。
6. Output Directory 留空或填 `.`。
7. 点击 Deploy。

部署完成后，用手机打开 Vercel 给你的 HTTPS 地址。iPhone 用 Safari 分享菜单添加到主屏幕；Android 用 Chrome 安装应用。

## 部署到 Netlify

1. 打开 Netlify，选择 `Add new site`。
2. 选择 `Deploy manually`。
3. 把整个文件夹拖进去。

如果以后接 AI 周报、云同步、推送提醒，再升级到带后端的架构。
