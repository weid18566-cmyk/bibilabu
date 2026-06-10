# 悠厨 v1 完整备份

- **备份日期**：2025-06-05
- **说明**：老师要求提交前的稳定版本快照，含全部业务源码与配置。
- **不含**：`node_modules`、构建产物（可用 `npm install` + `npm run build` 重新生成）

## 恢复方式

```bash
# 将本文件夹内容复制到新目录后：
npm install
npm run dev          # 本地开发
npm run build        # 生产构建
npm run build:teacher # 生成「给老师查看-可双击.html」
```

## 主要功能（此版本）

- 底栏：悠厨 / 食谱 / 市集 / 社区 / 我的
- 沉浸式烹饪、物品仓库、食谱管理、市集下单、社区发帖等
