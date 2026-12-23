# hidewood’s blog

[访问博客](https://hidewood.github.io/) · [学习页](https://hidewood.github.io/study/) · [文章目录](content/posts/) · [部署记录](https://github.com/hidewood/hidewood.github.io/actions/workflows/hugo.yaml)

个人技术博客的 Hugo 源码，使用 PaperMod 主题。导航和个人介绍采用英文，文章可用中文或英文撰写。站点已启用 CJK 字数统计。

## 本地预览

[发布工作流](.github/workflows/hugo.yaml) 使用 Hugo **0.170.1**。PaperMod 由 Git 子模块管理，首次获取源码时一起拉取主题。

```sh
git clone --recurse-submodules https://github.com/hidewood/hidewood.github.io.git
cd hidewood.github.io
hugo server -D
```

打开 <http://localhost:1313/>。`-D` 会显示草稿，去掉它可检查正式发布时的文章列表。

- 已经克隆但主题目录为空时，在仓库根目录运行 `git submodule update --init --recursive`。
- Windows 本机如已准备好便携 Hugo，可用 `.\.tools\hugo\hugo.exe server -D`。便携程序不随仓库分发。

## 从草稿到发布

1. 执行 `hugo new content posts/my-note.md`，打开生成的 `content/posts/my-note.md`。[默认模板](archetypes/default.md) 会创建一篇草稿。
2. 填写标题与正文。文章配图可放到 `static/images/`，正文通过 `/images/文件名` 引用。
3. 在本地预览文章和图片。准备发布时设为 `draft: false`，并确认文章日期不晚于发布时间。
4. 运行 `hugo --minify` 检查构建。提交本次改动的文章和资源，推送到 `main` 后查看 [Publish blog](.github/workflows/hugo.yaml) 的构建和部署结果。生成的 `public/` 无需提交。

## 按页面维护

| 想修改的内容 | 文件 |
| --- | --- |
| 站点标题、菜单、语言与主题选项 | [hugo.yaml](hugo.yaml) |
| 首页介绍与关于页面 | [首页模板](layouts/_partials/home_info.html) · [About](content/about.md) |
| 文章版式和样式 | [文章信息](layouts/_partials/post_meta.html) · [自定义 CSS](assets/css/extended/custom.css) |
| 学习页 | [页面配置](content/study.md) · [页面模板](layouts/study.html) · [资源目录](static/study-app/) |

学习页有独立的[打包脚本](scripts/study_pack.py)。编辑时将解包目录放在仓库之外，明文资料和口令留在本机。日常写文章只需要修改文章及其资源。

<details>
<summary>部署与历史版本</summary>

[部署脚本](scripts/deploy.ps1) 用于首次建立仓库和 Pages 配置。已经有远程仓库时，日常更新直接走现有工作流。早期文章保存在 [Hexo 博客仓库](https://github.com/hidewood/myblog)。

</details>

---

[返回项目目录](https://github.com/hidewood/hidewood/blob/main/README.zh-CN.md) · [阅读博客](https://hidewood.github.io/)
