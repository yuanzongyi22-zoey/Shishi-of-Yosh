# 正式发布
GitHub 仓库 https://github.com/yuanzongyi22-zoey/Shishi-of-Yosh
生产分支 main。
Cloudflare Pages 选择连接 GitHub 的 Git 集成方案，选择此仓库。
根目录为仓库根目录。构建命令 npm run build。输出目录 dist。
NODE_VERSION 22。
部署完成后在自定义域添加 shishi.introvue.cn。
DNSPod 只操作 shishi 的 CNAME。值从实际 Pages 项目读取。
不修改 introvue.cn 的 NS、根域或其他子域。
每次推送 main 自动部署，正式地址保持相同。
上线后验证 HTTPS、手机排版、歌曲音频、乐谱、大屏视频与巡演视频链接。
目前限定的两份巡演 TXT 为空，巡演播放器暂无视频。
域名通过验证后再制作 SVG 和 PNG 二维码。
