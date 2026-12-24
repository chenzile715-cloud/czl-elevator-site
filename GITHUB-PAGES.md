# CZL 电梯展示网站

Vue 3 + Vite 静态网站，包含首页、项目案例、工程服务、咨询状态页和隐私条款。支持七种界面语言，首页十格漫画随语言切换。

## GitHub Pages

- 目标仓库：`chenzile715-cloud/czl-elevator-site`（公开）。
- 预期网址：`https://chenzile715-cloud.github.io/czl-elevator-site/`。
- 推送 `main` 分支后，由 `.github/workflows/pages.yml` 构建并发布。
- GitHub 仓库 Settings → Pages 的发布来源选择 GitHub Actions。
- 普通本地构建使用 `npm run build`，保留 Django 所需的静态路径。
- Pages 构建使用 `npm run build:pages`，输出 `frontend/dist-pages/`。
- `PAGES_BASE_PATH` 可指定站点子目录，默认 `/czl-elevator-site/`。
- 首页、`cases/`、`services/`、`contact/`、`privacy/` 均生成独立 HTML 入口，支持直接访问和刷新。

## 咨询状态

此部署仅为静态展示，不运行 Django，不提供咨询提交、邮件通知或管理后台。咨询页会明确提示服务暂未开通，不收集或保存表单资料。以后接入后端须另行配置服务器、跨域及会话策略。

## 本地源码和资料

公开仓库只发布前端源码、公开展示素材、部署配置及本文档。数据库、后台配置、密钥、私有文件、原始资料、备份和本地运行日志不上传。素材沿用原项目中的来源和授权说明。
