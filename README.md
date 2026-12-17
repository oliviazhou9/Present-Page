# PP Atlas · 抗冲聚丙烯数据资产库

[打开公开展示页](https://oliviazhou9.github.io/Present-Page/) · [维护目录](https://oliviazhou9.github.io/Present-Page/manage.html) · [站点源文件](https://github.com/oliviazhou9/Present-Page/tree/gh-pages) · [部署记录](https://github.com/oliviazhou9/Present-Page/actions)

对外分享请使用 **https://oliviazhou9.github.io/Present-Page/** 。访客无需 GitHub 账号即可浏览、筛选、复制条目链接或下载公开目录。分享单项时，打开对应条目并点击「复制条目链接」。

## 如何更新

1. 打开 [维护目录](https://oliviazhou9.github.io/Present-Page/manage.html)，选择条目进行编辑，或点击「新增资产」。维护工具还可修改首页文字和图表。点击「保存到本机草稿」并预览。
2. 批量维护可下载带已有数据的 CSV 模板，使用 Excel 编辑后另存为 UTF-8 CSV，再导入。编号相同的行会更新，新的编号会追加。请保留模板的 11 列。导入旧版表格或 JSON 时只保留当前公开字段，请另存原文件。删除操作在单项表单内完成。完整备份和恢复请用 JSON。
3. 点击「发布到 GitHub」并检查变更清单。「复制并打开 GitHub」会将完整 JSON 放在剪贴板中。登录有写入权限的 GitHub 账号，在 [catalog.json 编辑区](https://github.com/oliviazhou9/Present-Page/edit/gh-pages/catalog.json) 内全选、粘贴，检查差异，点击 **Commit changes…** 并直接提交至 **gh-pages**。
4. 如果浏览器不允许访问剪贴板，可导出名为 catalog.json 的文件，到 [上传页](https://github.com/oliviazhou9/Present-Page/upload/gh-pages) 替换根目录的同名文件并提交。不要上传备份、临时文件或含未公开原始数据的表格。
5. [Pages 部署](https://github.com/oliviazhou9/Present-Page/actions) 完成后，打开原地址刷新核对。在另一台设备工作前请确认已提交或保存了 JSON 备份。需要回退时可查阅 [版本历史](https://github.com/oliviazhou9/Present-Page/commits/gh-pages/catalog.json)。

## 数据与权限

- 公开站点从 **gh-pages** 分支根目录发布，**main** 分支仅作仓库入口。编辑页是公开的本机草稿工具，发布权限由 GitHub 仓库控制。站点不接收 GitHub 令牌。
- 草稿保存在当前浏览器，换设备或清除浏览器数据后不会自动恢复。公开仓库和版本历史均可被访问，请只提交公开摘要、许可允许的内容和经核验的公开链接。
- 首页数字使用各条目的数量与首页指标名称。图表另存于 coverage，需要与对应数据范围同步维护。保留每项的唯一编号可避免已分享的链接失效。各条目可能为子集、配对条件或衍生数据，不可合计为独立样本量。
- 首页图和可旋转视图采用 Takasao 等 [Mendeley Data V2](https://doi.org/10.17632/c2cv8pg5d8.2) 的 8MgCl2_2TiCl4_0 构型，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 引用。对原始坐标作刚体平移、旋转与小数位舍入，使用 3.0 Å 的金属–氯距离判据渲染球棍图。各文献和数据库保留各自的版权与许可。
