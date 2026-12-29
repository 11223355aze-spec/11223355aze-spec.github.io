# 学校站群版 · 纯静态三页网站 使用说明

## 一、定位与隔离说明

本目录是团队网站的**纯静态补救版本**，用于独立开发版（Express + SQLite）暂时无法独立上线时，直接挂入学校站群目录或用浏览器本地打开。

- **无任何运行时依赖**：不依赖 Express、数据库、本地服务或外部 CDN；`file://` 直接双击打开即可正常显示，也可整体复制到学校站群服务器目录。
- **与独立开发版完全隔离**：本目录自包含数据、样式、脚本与素材；独立开发版位于 `academic-website-repair`，本次任务全程只读，未修改其任何文件，未对其执行 Git 提交或推送。
- **数据唯一来源**：`data/content.json`（已生成，勿改键名）；页面通过生成脚本产出的 `data/content.js` 取数，不使用 `fetch`，因此 `file://` 下也能读到数据。

> 页面内的循环占位在站群迁移时可整体替换为站群 CMS 的循环标签（见第四节）。

## 二、目录结构

```
学校站群版-静态首页\
├─ index.htm                  首页（12 个内容窗口）
├─ list.htm                   栏目列表页（URL 参数区分栏目、分页）
├─ display.htm                条目详情页（URL 参数取栏目与条目）
├─ README-站群版使用说明.md   本说明
├─ css\
│  └─ zhanqun.css             品牌样式（绿色品牌语言，980px / 760px 两档自适应）
├─ js\
│  └─ zhanqun.js              通用渲染引擎 renderList + 三页初始化逻辑
├─ data\
│  ├─ content.json            唯一数据源（已生成，禁止改键名、禁止手改内容以外的结构）
│  └─ content.js              由 tools/embed-content.js 生成的脚本数据桥接（勿手改）
├─ tools\
│  └─ embed-content.js        content.json → content.js 生成脚本（node 运行）
├─ assets\
│  ├─ brand\                  团队图标、Logo
│  ├─ hero\                   首屏大图（1280 / 640 两档）
│  ├─ teachers\               教师照片（部分教师无照片，走文字头像兜底）
│  └─ books\                  专著封面
└─ var\
   ├─ temp\                   临时验证脚本（验收用，非站点交付文件）
   └─ screenshots\            验收截图（11 张，见第八节）
```

## 三、三页与 URL 参数约定

| 页面 | 文件 | 作用 | URL 示例 |
| --- | --- | --- | --- |
| 首页 | `index.htm` | 品牌条、导航、首屏图文、团队简介、新闻/通知、方向/平台、教师分组、成果四类、加入合作、页脚 | `index.htm` |
| 列表页 | `list.htm` | 栏目标题、面包屑、条目列表、分页、右侧栏（通知公告 + 栏目导航） | `list.htm?col=news&page=2` |
| 详情页 | `display.htm` | 大标题、发布时间、来源、栏目、正文、原文链接、上一篇/返回列表/下一篇 | `display.htm?col=news&id=news-stable-001` |

**参数说明**

- `col`：栏目标识，取值见第五节 `columns` 配置（news / notices / research / papers / patents / books / awards / teachers）。
- `page`：列表页码，从 1 开始；超出总页数时自动回落到最后一页。
- `id`：条目编号，对应各栏目数组内条目 `id` 字段。
- **兜底行为**：`col` 不存在时，列表页显示“栏目不存在”；`col` 存在但 `id` 不存在时，详情页显示“内容不存在”；均不白屏。

## 四、循环标签替换位置（对应站群循环占位）

每个内容区都是一对“**标题窗口 + 内容窗口**”：标题栏（区块名 + 英文 + 数量徽标 + “更多+”）与内容框成对出现，内容框内为循环占位。HTML 中用两类标记标明循环位置：

- 注释：`<!-- LOOP: 分组.键名 -->`，标明该位置对应站群的循环标签；
- 属性：`data-loop="分组.键名"`，当前脚本据此找到循环容器；
- 模板：每个循环位置配一个 `<template id="tpl-...">`，循环时克隆该模板填充字段。

### 4.1 首页 `index.htm`（12 个窗口，12 个模板，18 处 LOOP 注释）

| 窗口 `data-window` | LOOP 注释 / `data-loop` | 模板 `tpl-*` | 数据数组（content.json 路径） | 首页条数 |
| --- | --- | --- | --- | --- |
| news | `<!-- LOOP: news.list -->` / `news.list` | `tpl-news-item` | `news.items` | 8 |
| notices | `<!-- LOOP: notices.list -->` / `notices.list` | `tpl-news-item` | `notices.items` | 5 |
| research | `<!-- LOOP: research.directions -->` / `research.directions` | `tpl-dir-card` | `research.directions` | 5 |
| platforms | `<!-- LOOP: research.platforms -->` / `research.platforms` | `tpl-platform-item` | `research.platforms` | 5 |
| teacherLeaders | `<!-- LOOP: teachers.leaders -->` / `teachers.leaders` | `tpl-teacher-leader` | `teachers.groups[leaders].items` | 1 |
| teacherCore | `<!-- LOOP: teachers.core -->` / `teachers.core` | `tpl-teacher-card` | `teachers.groups[core].items` | 8 |
| teacherYoung | `<!-- LOOP: teachers.young -->` / `teachers.young` | `tpl-teacher-card` | `teachers.groups[young].items` | 6 |
| papers | `<!-- LOOP: outputs.papers -->` / `outputs.papers` | `tpl-paper-item` | `outputs.papers` | 6 |
| patents | `<!-- LOOP: outputs.patents -->` / `outputs.patents` | `tpl-patent-item` | `outputs.patents` | 5 |
| books | `<!-- LOOP: outputs.books -->` / `outputs.books` | `tpl-book-card` | `outputs.books` | 4 |
| awards | `<!-- LOOP: outputs.awards -->` / `outputs.awards` | `tpl-award-item` | `outputs.awards` | 5 |
| join | `<!-- LOOP: join.cards -->` / `join.cards` | `tpl-join-card` | `join.cards` | 4 |

其余非循环但由数据填充的位置：

- 品牌条：`<!-- LOOP: top.links -->`，数据 `brand.topLinks`；团队名/徽标来自 `brand.name`、`brand.badge`。
- 主导航：`<!-- LOOP: nav -->`，数据 `nav`（7 项）。
- 首屏：`<!-- LOOP: hero.actions -->`，数据 `hero.actions`；标题/副标题/文案来自 `hero` 其余字段。
- 简介：`<!-- LOOP: intro.paragraphs -->`、`<!-- LOOP: intro.metrics -->`、`<!-- LOOP: intro.highlights -->`，数据 `intro.paragraphs` / `intro.metrics` / `intro.highlights`。
- 联系条：`join.contact`（地址、邮编、邮箱、学院链接）。

### 4.2 列表页 `list.htm`（3 处 LOOP 注释，4 个模板）

| 位置 | LOOP 注释 / `data-loop` | 模板 `tpl-*` | 数据 |
| --- | --- | --- | --- |
| 主栏条目列表 | `<!-- LOOP: list.items -->` / `list.items` | `tpl-list-item`（teachers 栏目用 `tpl-teacher-card`） | 按 `columns[col].source` 取数组，按页切片 |
| 侧栏通知公告 | `<!-- LOOP: side.notices -->`（无 `data-loop`，容器 `.zq-side-notices`） | `tpl-side-notice` | `notices.items` 前 5 条 |
| 侧栏栏目导航 | `<!-- LOOP: side.columns -->`（容器 `.zq-side-columns`） | `tpl-column-link` | `columns` 全部栏目 |

### 4.3 详情页 `display.htm`（3 处 LOOP 注释，无模板）

| 位置 | LOOP 注释 | 填充内容 |
| --- | --- | --- |
| 标题下信息行 | `<!-- LOOP: article.meta -->` | 发布时间 `date`、来源 `source`、栏目 `category`，缺字段则不显示该项 |
| 正文区 | `<!-- LOOP: article.body -->` | 正文段落，优先级 `detail → summary → pageSummary → note`；有 `keywords` 时追加关键词行 |
| 上一篇/下一篇 | `<!-- LOOP: article.pager -->` | 上一篇、返回列表、下一篇；首尾条目对应方向置灰“无” |

## 五、窗口与栏目如何对应

### 5.1 栏目配置 `columns`（列表页 / 详情页共用）

| `col` | `source`（数据路径） | 列表条数 `pageSize` | 栏目名 |
| --- | --- | --- | --- |
| news | `news.items` | 10 | 新闻动态 |
| notices | `notices.items` | 10 | 通知公告 |
| research | `research.directions` | 10 | 科研方向 |
| papers | `outputs.papers` | 10 | 论文 |
| patents | `outputs.patents` | 10 | 专利 |
| books | `outputs.books` | 10 | 专著 |
| awards | `outputs.awards` | 10 | 获奖 |
| teachers | `teachers.all` | 20 | 教师团队 |

列表页与详情页都按这套配置取数，**不要在脚本里另造栏目映射**。

### 5.2 首页窗口 `windows` 与栏目互链

首页每个窗口的标题、英文、条数、“更多+”链接来自 `windows.<键名>` 配置：`label` / `english` / `count` / `more.text` / `more.href`。条目标题点击跳转规则（脚本内 `WINDOW_COL` 映射）：

| 首页窗口 | 可跳转栏目 | 说明 |
| --- | --- | --- |
| news / notices / research / papers / patents / books / awards | 同名字段 | 标题链到 `display.htm?col=...&id=...` |
| teacherLeaders / teacherCore / teacherYoung | teachers | “更多+”进教师列表；教师卡片为纯展示，不进详情页 |
| platforms / join | 无详情栏目 | 链接为页内锚点（`#platforms` / `#join`） |

## 六、常用维护操作

### 6.1 增删、修改新闻（或其他条目）

1. 编辑 `data/content.json`，在对应数组内增删条目或修改字段；条目须带唯一 `id`。
2. 在站点根目录运行生成脚本，把 JSON 重新打包进脚本数据：

   ```powershell
   node tools/embed-content.js
   ```

3. 刷新浏览器即可（无需启动任何服务）。

> 注意：`data/content.js` 是脚本生成产物，不要直接手改；每次改完 JSON 都要重跑上面的命令。

### 6.2 改主导航

编辑 `content.json` 的 `nav` 数组：`text` 为显示名，`href` 为链接（站内用 `index.htm` / `list.htm?col=...` / `index.htm#锚点`，站外填完整网址）。改完重跑 `node tools/embed-content.js`。

### 6.3 改品牌条与页脚

- 品牌条：`brand.name`、`brand.badge`、`brand.icon`、`brand.topLinks`（学校首页 / 学校门户链接）。
- **团队徽标**：页头使用 `assets/brand/team-icon-200.png`（透明底，56px 显示，由高清横版 `team-logo.png` 的徽标部分裁切而来，边缘无白底方块）；`assets/brand/team-icon-64.png` 为浏览器标签页图标。若站群方要求换成白底徽章，把 `brand.icon` 改回 `assets/brand/team-icon-100.png` 并去掉 `.zq-top__icon` 的透明背景样式即可，原白底图标仍保留未删除。
- 页脚：`footer.copyright`、`footer.address`、`footer.postcode`、`footer.email`。
- 联系条：`join.contact`（`address` 为数组、`postcode`、`email`、`official`）。
- **邮箱占位文案**：JSON 中邮箱为空时，页面统一显示中性文案“邮箱：待团队补充”（该文案写在 `js/zhanqun.js` 的兜底逻辑里，页面不出现任何内部字段路径）。待团队确认真实邮箱后，在 `content.json` 的 `join.contact.email`（联系条）与 `footer.email`（页脚）填写，重跑 `node tools/embed-content.js` 即可替换；JSON 中原有的 `emailNote` 字段不再被页面读取。

### 6.4 改分页条数

- 单栏目每页条数：改 `columns.<栏目>.pageSize`（如教师栏目现为 20）。
- 默认每页条数：`pagination.pageSize`（当前 10）；`pagination.pageSizeOptions` 为预留选项，当前静态版未提供条数切换下拉。
- 首页各窗口展示条数：改 `windows.<窗口>.count`；“更多+”链接在 `windows.<窗口>.more.href`。
- **新闻动态 / 通知公告两窗口等高**：首页该行使用 `zq-row--equal`（CSS 中 `align-items: stretch` + 窗口设为纵向 flex、内容框 `flex: 1 1 auto`），因此两窗口高度始终一致；两窗口间距由 `.zq-row` 的 `column-gap: 24px` 控制。科研方向 / 科研平台那一行同样使用 `zq-row--equal`，平台列表条目在窗口内纵向均分撑满（`.zq-row--equal .zq-platform-list__item { flex: 1 1 auto }`），所以平台窗口会被拉长到与科研方向等高的效果。
- **科研成果区（论文 / 专著 / 专利 / 获奖）**：首页用 `zq-row--grid2` 做成 2 列 2 行的窗口网格——第一行“论文 | 专著”、第二行“专利 | 获奖”。同一行的两个窗口自动等高（grid 默认拉伸），两行左边缘与右边缘都对齐，不再出现左右两列底边参差。改结构时注意四个 `section[data-window]` 必须是该行容器的直接子元素，顺序决定落位。
- **首页摘要截断**：列表条目标题最多 2 行、摘要最多 2 行（CSS 中的 `-webkit-line-clamp`，超出显示省略号），目的是让两栏条目高度接近；要看完整内容进入列表页或详情页。若想调整行数，改 `.zq-list__title` / `.zq-list__summary` 的 `-webkit-line-clamp` 值即可。
- **科研方向卡片标题**：`.zq-dir-card__en` 用 `flex: 0 0 100%` 单独占一行，中文方向名不会被英文挤成两三行。

### 6.5 字段降级与兜底说明

- **教师照片**：`photo` 为空字符串时，自动替换为以姓名首字显示的文字头像；照片路径在 `assets/teachers/`。
- **论文 / 专利摘要**：`summary` 为空时列表与详情不显示摘要行；详情正文按 `detail → summary → pageSummary → note` 顺序取第一个非空字段。
- **专著封面**：`cover` 为空时走封面占位样式；当前 `assets/books/` 封面齐全。专著卡片由脚本派生两个展示字段：`authorsShort`（取第一作者，超过 1 位追加“等”）、`publisherYear`（出版社 · 年份），模板 `tpl-book-card` 直接绑定这两个派生字段。
- **论文 / 专利 / 专著 / 获奖条目**：无独立日期/来源时，详情页信息行只显示存在的字段。
- **教师栏目**：列表页为纯卡片展示，不提供详情页入口；列表页教师容器由脚本切换为网格类 `zq-teacher-grid`。
- **团队负责人与成员的视觉层级**：负责人照片 `.zq-teacher-photo` 为 240×300（姓名 28px），刻意做大以突出负责人；骨干 / 青年成员卡片 `.zq-teacher-card` 是“左侧小头像 56×72 + 右侧文字”的横向小卡，卡片最小高度 92px，姓名与研究方向各限一行（超出省略号）。列数由 `.zq-teacher-grid` 的 `repeat(auto-fill, minmax(250px, 1fr))` 自动决定：首页全宽约 4 列，列表页主栏约 2 列。窄屏（≤760px）负责人照片缩到 150×188、成员头像 44×56。
- **窄屏（≤760px）次级信息隐藏**：为控制手机端总高度，窄屏下隐藏列表摘要行、教师第二条研究方向、加入合作卡片的简介与要点、研究方向卡片关键词标签、科研平台备注行；桌面端不受影响。
- 正文文本中的 `&nbsp;` 等 HTML 实体由脚本自动解码为普通字符；所有字段均以纯文本写入，不渲染外来 HTML，避免注入。

## 七、素材与样式约定

- 品牌色（见 `css/zhanqun.css` 顶部变量）：墨绿 `#0b2f29 / #123c35 / #1b5146`，金 `#d3b476`，米白 `#f4f0e6`，灰绿 `#b9cbc3`，正文 `#19342d / #455852 / #6f7f79`。
- 中文宋体族（Source Han Serif SC / Noto Serif CJK SC / Songti SC / STSong / SimSun），英文 Times New Roman；编辑感学术排版：大标题、细金线、白底内容框 + 米白页底。
- 响应式断点：980px、760px 两档；1400px 桌面与 390px 手机宽度均无横向滚动；未引入任何外部字体、脚本或样式 CDN。

## 八、验收记录（本次交付）

### 8.1 截图清单（`var/screenshots/`）

首页整页高度超过单张截图上限，桌面与手机均分段出图：

| 文件 | 页面 / 视口 | 说明 |
| --- | --- | --- |
| `home-1400-part1.png` | 首页 · 1400px 桌面 · 顶部 | 品牌条、导航、首屏图文、简介 |
| `home-1400-part2.png` | 首页 · 1400px 桌面 · 中段 | 科研方向、平台、团队负责人 |
| `home-1400-part3.png` | 首页 · 1400px 桌面 · 中下段 | 青年教师、论文、专著窗口 |
| `home-1400-part4.png` | 首页 · 1400px 桌面 · 底部 | 专利、获奖、加入合作、联系条、页脚 |
| `home-390-part1.png` | 首页 · 390px 手机 · 顶部 | 导航两行、首屏、简介，单栏堆叠 |
| `home-390-part2.png` | 首页 · 390px 手机 · 中段 | 科研方向、平台 |
| `home-390-part3.png` | 首页 · 390px 手机 · 中下段 | 教师卡片、论文列表 |
| `teacher-card-closeup.png` | 首页 · 桌面 · 教师卡特写 | 青年成员卡片：照片完整不裁脸，照片块与姓名文字无重叠 |
| `books-window-closeup.png` | 首页 · 桌面 · 专著窗口特写 | 紧凑横向条目：56×76 封面 + 书名 + 第一作者（等）+ 出版社·年份 |
| `list-news-p2.png` | 列表页 · 新闻第 2 页 | 面包屑、主栏 10 条、侧栏通知与栏目导航 |
| `display-news.png` | 详情页 · 新闻条目 | 标题、时间/来源/栏目、正文、原文链接、上下篇导航 |

### 8.2 核对结果

- **首页窗口条数**：12 个窗口渲染条数与 `windows.*.count` 一致（8 / 5 / 5 / 5 / 1 / 8 / 6 / 5 / 4 / 5 / 4）；模板 12 个，LOOP 注释 18 处。
- **列表页条数**：新闻 85 条 / 10 条每页 / 9 页；通知 9 条；方向 5 条；论文 34 条 / 4 页；专利 28 条 / 3 页；专著 27 条 / 3 页；获奖 47 条 / 5 页；教师 47 条 / 20 条每页 / 3 页。
- **分页与跳转**：`list.htm?col=news&page=2` 可翻页，第 2 页标题与第 1 页不重复；详情页上一篇 / 下一篇可点击并真实切换，返回列表回到对应栏目。
- **兜底**：`list.htm?col=unknown` 显示“栏目不存在”；`display.htm?col=papers&id=paper-999` 显示“内容不存在”。
- **横滚与报错**：1400px 与 390px 宽度 `scrollWidth ≤ clientWidth`，无横向滚动；file:// 与临时静态服务（HTTP 127.0.0.1:8799）两种方式下控制台均无 JS 报错。
- **整页高度**：1400px 桌面整页约 7318 CSS px；390px 手机整页约 8983 CSS px（≤9000 目标）。

### 8.3 临时验证方式

临时静态服务脚本在 `var/temp/serve.js`（验收用，不属于站点交付内容），用法：

```powershell
node var/temp/serve.js 8799
# 浏览器打开 http://127.0.0.1:8799/index.htm
```

验收结束后已关闭该临时服务。

## 九、与独立开发版的边界

- 本版本所有产物仅存于本目录；未读取或改写独立开发版数据库、后台脚本、页面样式。
- 独立开发版运行端口（后台 8766 / 文档 8765 / 运行 8768）与本版本互不引用；本版本不接入其接口。
- 后续若独立开发版上线，本静态版可整体下线或保留为站群镜像；两者数据如需同步，以 `data/content.json` 为中间人工维护口径。
