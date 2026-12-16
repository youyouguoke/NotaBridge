# notabridge.app 域名切换（Domain Cutover）

Change: 按仓库原样上线 notabridge.app
Base commit: 64ca86951d4f07a0e63c30e923175cb6d251c0fc
站点：Next.js 静态导出（`output: 'export'`），部署于 Cloudflare Pages，原有入口 `https://notabridge.pages.dev`。
Cloudflare Worker：`notabridge`。

## 1. 域名映射与绑定方式

| 域名 | 绑定方式 | 指向 |
| --- | --- | --- |
| notabridge.app（apex） | Cloudflare CNAME flattening（记录类型为 CNAME，查询时在边缘展平为 A/AAAA） | `notabridge.pages.dev` |
| www.notabridge.app | 标准 CNAME | `notabridge.pages.dev` |

在 Cloudflare Pages 项目（notabridge）→ Custom domains 中添加：

1. `notabridge.app`（apex，Pages 接受 CNAME flattening，无需 ALIAS 提供商）
2. `www.notabridge.app`，并启用 "Redirect www to apex" 或反向均可，保持带/不带 www 都能打开

原有 `notabridge.pages.dev` 域名保留，不删除、不改名。

## 2. DNS 记录（Cloudflare DNS，代理状态：仅 Custom domain 需验证时可为 DNS only）

| 类型 | 名称 | 目标 | TTL | 代理 |
| --- | --- | --- | --- | --- |
| CNAME | `@`（notabridge.app） | `notabridge.pages.dev`（flattening） | Auto | 按需 |
| CNAME | `www` | `notabridge.pages.dev` | Auto | 按需 |

注意：apex 不能使用普通 CNAME，依赖 Cloudflare 的 CNAME flattening；如 apex 在其他 DNS 提供商，则使用 ALIAS/ANAME 指向 `notabridge.pages.dev`。切换期间不删除任何现有记录，新增记录生效后旧站点（原 notabridge.app 指向的服务）持续可用，直至验证通过才变更 apex 指向。

## 3. HTTPS 证书

- 使用 Cloudflare/Pages 自动签发（Universal SSL /边缘证书 + 源站证书），无需手动上传。
- 添加 Custom domain 后证书自动签发，通常几分钟内 Active；等待状态为 Active 再切换流量。
- SSL/TLS 模式设为 Full（strict）或按 Pages 默认；启用 "Always Use HTTPS"，HTTP 自动 301 到 HTTPS。
- 验收：`https://notabridge.app` 与 `https://www.notabridge.app` 浏览器无证书告警，证书链有效。

## 4. 验证步骤（切换后）

1. `dig notabridge.app CNAME +short` → `notabridge.pages.dev`（或展平后的 A/AAAA）
2. `dig www.notabridge.app CNAME +short` → `notabridge.pages.dev`
3. `curl -I https://notabridge.app` 与 `curl -I https://www.notabridge.app` → 200，证书有效
4. `curl -I https://notabridge.pages.dev` → 仍 200（原入口保留）
5. 仓库 CI（lint + build）通过，部署产物为仓库当前代码的静态导出（dist/）。

## 5. 回滚步骤（不停机）

1. 在 Cloudflare DNS 将 `@` 的 CNAME（flattening）改回原目标（切换前的记录值），`www` 同理；DNS/TTL 生效后流量回到原站点。
2. 如需彻底撤销，在 Pages 项目 Custom domains 中移除 `notabridge.app` 与 `www.notabridge.app`（pages.dev 入口始终未动，不影响回滚）。
3. 回滚期间 `https://notabridge.pages.dev` 不做任何改动，始终可作为兜底入口。

## 6. 责任边界

- 仓库侧：仅新增本文档，站点代码零改动。
- 平台侧（Shipsite 执行）：Pages Custom domain 绑定、DNS 记录、证书签发、切换与验证、回滚执行。
