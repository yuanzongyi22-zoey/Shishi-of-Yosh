# 正式站更新

正式地址：https://shishi.introvue.cn
GitHub：https://github.com/yuanzongyi22-zoey/Shishi-of-Yosh
Cloudflare Pages：shishi-of-yosh；main 分支自动构建，npm run build，输出 dist，Node 22。DNS 保持不变。

## 留言存储
生产环境通过 wrangler.jsonc 绑定 MESSAGES_DB 到独立的 shishi-messages D1 数据库。仅 /api/* 调用 Pages Functions。新增留言不会写入 Git 或静态发布目录，因此重新部署不会清空留言。messages.json 的 19 条原始留言和线上新增留言合并展示。

数据库首次初始化已于 2026-12-19 执行 migrations/0001_messages.sql。后续迁移只允许新增或保留现有数据；不要删除数据库、重建 messages 表，或在构建命令执行清空操作。可在 D1 控制台导出备份或使用 Time Travel；隐藏留言使用 hidden 字段，保留原始记录。

预览环境不连接生产留言数据库；本地通过 wrangler pages dev 使用本地 D1，避免测试污染真实留言。

## 内容更新
在本地工作项目运行 node sync-stories.cjs，从 E:/YoshShishi/assets/songs/创作故事.txt 同步原文到 song-creation-stories.json，再同步到发布仓库。公开构建不依赖 E 盘。
巡演使用 TXT 中的平台嵌入链接，不上传本地巡演视频。发布目录的 audio 与 daping 为已有压缩版本，不能用工作目录大文件覆盖。巡演照片使用 1600px 以内 WebP 副本，E 盘原图保持不变。
