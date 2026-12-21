---
tier: T1
---

# 本地与内网访问

> 📌 Local Network Access（原 Private Network Access）：限制公网页面静默访问用户本机 / 局域网 / 回环地址——请求带 `Access-Control-Request-Private-Network` 预检、需服务端 `Access-Control-Allow-Private-Network` 放行，并逐步扩展到非 GET 与导航/子资源。Fetch、XHR、WebSocket 都会命中，本地联调最常撞到。

<!-- 骨架：本轮只立页面与定位导语，正文待填 -->
