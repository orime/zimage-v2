# EdgeOne Pages 部署指南

## 目录结构

```
zimage-v2/
├── dist/              # 构建输出（静态文件）
│   ├── index.html
│   └── assets/
└── functions/         # Edge Functions（API 代理）
    └── api/
        └── proxy/
            └── [[path]].js
```

## 部署步骤

### 方式 1：使用 EdgeOne CLI（推荐）

1. 构建项目：
```bash
pnpm build
```

2. 部署（需要同时上传 dist 和 functions）：
```bash
# 如果使用 EdgeOne CLI
# 需要在项目根目录执行，确保 functions/ 目录被上传
```

### 方式 2：手动上传

在 EdgeOne 控制台部署时：
- **构建输出目录**：`dist/`
- **Functions 目录**：`functions/`（需要单独配置或与 dist 一起打包）

### 方式 3：使用统一部署工具（推荐）

我已经为你集成了 `@edgeone/mcp-server` 工具，可以一键部署：

```bash
# 项目会自动识别并部署 dist/ 和 functions/
```

## Edge Function 说明

`functions/api/proxy/[[path]].js` 会拦截所有 `/api/proxy/*` 请求，并代理到：

```
/api/proxy/v1/images/generations 
  ↓
https://api-inference.modelscope.cn/v1/images/generations
```

这样解决了前端直接请求 ModelScope API 的 CORS 问题。

## 验证部署

部署后访问：`https://你的域名.edgeone.run/api/proxy/v1/chat/completions`

应该返回 API 响应（不是 405 错误）。

## 注意事项

1. **必须部署 functions/ 目录**，否则 `/api/proxy/*` 请求会 405
2. EdgeOne 的 Edge Functions 是 Serverless，冷启动可能稍慢
3. 确保 Edge Functions 配额充足




