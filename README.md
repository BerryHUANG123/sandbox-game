# SandWorld — 2D 开放式随机沙盒生存游戏

> 融合 Minecraft 建造自由 × 模拟人生开放式玩法  
> 无固定剧情 · 全随机演化 · 无限创造可能  
> 纯前端 · GitHub Pages 一键部署 · Supabase 云端存档

![游戏截图](https://img.shields.io/badge/status-active-brightgreen)
![纯前端](https://img.shields.io/badge/stack-HTML%2FCSS%2FJS-blue)
![Supabase](https://img.shields.io/badge/database-Supabase-orange)

---

## 目录

- [游戏特色](#游戏特色)
- [快速开始](#快速开始)
- [操作指南](#操作指南)
- [游戏机制](#游戏机制)
- [GitHub Pages 部署](#github-pages-一键部署)
- [Supabase 云端数据库配置](#supabase-云端数据库配置)
- [项目结构](#项目结构)
- [技术架构](#技术架构)
- [自我迭代指令](#自我迭代指令)
- [扩展开发指南](#扩展开发指南)
- [FAQ](#faq)

---

## 游戏特色

### 🏔️ 无限随机世界
- 程序化生成的无边世界，每次开新游戏地图完全不同
- 8 大地形生态区：草原、森林、沙漠、雪山、海滩、高山、冻原、海洋
- 地下矿藏随机分布，煤、铁、金、宝石深度各异

### 🛠️ 自由建造与改造
- 30+ 种方块类型，从基础自然资源到高级建筑材料
- 鼠标左键采集/右键放置，地形随心改造
- 支持建造房屋、围墙、农田、工坊等自定义建筑

### 📦 物品与合成系统
- 20+ 种可收集资源
- 20 种合成配方，分为材料、建筑、工具、生存四大类
- 工具系统：石剑、石镐、石斧、石锹、鱼竿

### 🎭 全随机事件演化
- 18 种随机事件，每次触发带来不可预测的连锁变化
- 事件包括：地震、流星雨、动物迁徙、掠夺者袭击、火山喷发、极光等
- 无固定结局，世界随你的行动和随机事件持续演化

### 🧬 生存模拟
- 4 项生存属性：生命、饥饿、口渴、精力
- 昼夜循环，夜晚消耗更多精力
- 天气和事件影响生存状态
- 死亡后可重生，保留基础进度

### ☁️ 云端存档
- 本地自动存档（每 60 秒）
- 手动本地/云端存档读档
- Supabase 云端数据库支持，跨设备继承进度

---

## 快速开始

### 本地运行

```bash
# 克隆仓库
git clone https://github.com/你的用户名/sandworld.git
cd sandworld

# 直接用浏览器打开
# macOS
open index.html

# Windows
start index.html

# Linux
xdg-open index.html
```

无需安装任何依赖，纯静态网页，浏览器直接运行。

### 在线游玩

部署到 GitHub Pages 后可直接在线畅玩（见下方部署指南）。

---

## 操作指南

| 操作 | 按键 |
|------|------|
| 移动 | `W A S D` 或 `方向键` |
| 加速跑 | `Shift` + W/A/S/D |
| 采集方块 | 鼠标左键点击（长按持续采集） |
| 放置方块 | 鼠标右键点击 |
| 打开背包 | `E` |
| 打开合成 | `C` |
| 交互（喝水/开箱/收割） | `F` |
| 选择快捷栏 | `1` `2` `3` ... `0`（10 格） |
| 关闭面板 | `ESC` |
| 快捷栏点击 | 直接点击快捷栏格子 |

---

## 游戏机制

### 生存属性

- ❤️ **生命值**：归零即死亡。饥饿/口渴/精力归零时会持续扣血
- 🍖 **饥饿值**：随时间缓慢下降，通过吃食物恢复
- 💧 **口渴值**：下降速度比饥饿快，通过喝水恢复
- ⚡ **精力值**：夜晚消耗加快，通过极光等事件恢复
- ⭐ **等级**：采集/合成/战斗获得经验，积累升级

### 方块类型

**自然资源**：草地、泥土、石头、沙地、水源、木头、树叶、煤矿、铁矿、金矿、宝石矿、砾石、粘土、雪地、冰面、仙人掌、花朵、蘑菇、岩浆

**合成材料**：木板、红砖、石砖、玻璃、纤维

**建筑方块**：木墙、火把、熔炉、箱子、小路、农田、小麦

### 合成分类

- **材料**：将自然资源加工为高级材料
- **建筑**：建造功能性方块
- **工具**：制作武器和工具
- **生存**：制作食物和净水

### 随机事件列表

地震 · 流星雨 · 暴雨 · 干旱 · 动物迁徙 · 掠夺者 · 花季 · 野火  
洪水 · 宝藏 · 瘟疫 · 祝福 · 沙尘暴 · 寒潮 · 丰收 · 虫群 · 极光 · 火山喷发

每个事件触发概率不同，效果从地形改变到生物群落变化不等。

---

## GitHub Pages 一键部署

### 方法一：直接推送（推荐）

```bash
# 1. 在 GitHub 创建新仓库（不要勾选 README/LICENSE）

# 2. 本地初始化并推送
git init
git add .
git commit -m "🎮 Initial commit: SandWorld sandbox game"
git branch -M main
git remote add origin https://github.com/你的用户名/sandworld.git
git push -u origin main

# 3. 启用 GitHub Pages
# 仓库 Settings → Pages → Source 选 "Deploy from branch"
# Branch 选 main，目录选 / (root) → Save
# 等待 1-2 分钟，访问 https://你的用户名.github.io/sandworld
```

### 方法二：使用 gh CLI

```bash
gh repo create sandworld --public --push --source .
# 然后在 GitHub 仓库 Settings → Pages 中启用
```

### 部署后注意事项

- 游戏为纯前端静态页面，Pages 部署后所有功能（除 Supabase 云端存档）均可正常使用
- Supabase 需额外配置（见下文）
- 所有代码资源均为相对路径引用，无需修改

---

## Supabase 云端数据库配置

### 1. 创建 Supabase 项目

1. 访问 [supabase.com](https://supabase.com) 注册/登录
2. 点击 **New project**
3. 填写项目名称，设置数据库密码
4. 选择离你最近的区域
5. 等待项目创建完成（约 1-2 分钟）

### 2. 获取连接凭证

1. 项目 Dashboard → **Settings** → **API**
2. 复制 **Project URL**（格式：`https://xxxxx.supabase.co`）
3. 复制 **anon public key**（以 `eyJh...` 开头）

### 3. 启用邮件认证（重要）

1. Supabase Dashboard → **Authentication** → **Providers**
2. 确保 **Email** 已启用
3. **Disable "Confirm email"**（关闭邮箱确认，方便测试），或保留并完成邮箱验证流程
4. 点击 **Save**

### 4. 创建数据表

在 Supabase **SQL Editor** 中执行以下 SQL：

```sql
-- 玩家存档表（关联 auth.users）
CREATE TABLE IF NOT EXISTS sandbox_saves (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL UNIQUE,
  save_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 开启行级安全（核心安全屏障）
ALTER TABLE sandbox_saves ENABLE ROW LEVEL SECURITY;

-- 用户只能读写自己的数据（auth.uid() 由 Supabase Auth 提供）
CREATE POLICY "user_manage_own_save" ON sandbox_saves
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 为实时同步启用表
ALTER PUBLICATION supabase_realtime ADD TABLE sandbox_saves;
```

### 5. 关闭邮箱确认（开发环境）

1. Supabase Dashboard → **Authentication** → **Providers** → **Email**
2. 关闭 **Confirm email** 开关
3. 点击 **Save**

### 关于安全性的说明

**anon key 公开是安全的**，原理如下：

| 密钥类型 | 能否公开 | 权限范围 |
|----------|----------|----------|
| `anon public key` | ✅ 可以（已硬编码在代码中） | 受限访问，仅通过 RLS 策略放行的数据 |
| `service_role key` | ❌ 绝不能公开 | 绕过 RLS，拥有管理员级全部权限 |

**安全防线**（缺一不可）：
1. **RLS 行级安全** — `auth.uid() = user_id` 确保用户只能操作自己的数据
2. **Supabase Auth 认证** — 必须登录拿到有效 session，`auth.uid()` 才不为空
3. **未登录状态** — `auth.uid()` 返回 null，RLS 拒绝一切读写操作

**攻击者拿到 anon key 后能做什么？** 能做什么完全取决于 RLS 策略。当前配置下：
- 未登录 → 什么也读不到，什么也写不了（RLS 拒绝）
- 登录为 A → 只能操作 A 自己的存档，无法看 B 的数据

> 这就是 Supabase 的"客户端安全"模型 —— 密钥公开但数据不公开。

---

## 项目结构

```
sandworld/
├── index.html          # 游戏主页面（Canvas + UI 面板）
├── style.css           # 完整 UI 样式（暗色主题）
├── game.js             # 游戏引擎核心（约 1600 行）
├── README.md           # 本文档
└── (无其他依赖)
```

### game.js 内部模块划分

| 模块 | 行区域 | 功能 |
|------|--------|------|
| Config | 1-35 | 全局配置常量 |
| Utility | 37-45 | 工具函数 |
| Seeded RNG | 47-56 | 可复现随机数生成器 |
| Tile Registry | 58-107 | 方块定义（30+ 种） |
| Item Definitions | 109-143 | 物品定义（20+ 种） |
| Crafting Recipes | 145-165 | 合成配方（20 种） |
| Random Events | 167-186 | 随机事件模板（18 种） |
| World Generation | 188-286 | 世界生成算法 |
| Chunk System | 288-331 | 区块管理 |
| Player | 333-420 | 玩家状态与操作 |
| Entity AI | 422-501 | 生物 AI 系统 |
| Inventory | 503-571 | 背包管理 |
| Crafting System | 573-622 | 合成逻辑 |
| Event System | 624-798 | 事件触发与效果 |
| Renderer | 800-973 | Canvas 渲染引擎 |
| Input Handler | 975-1100 | 键盘鼠标输入 |
| UI System | 1102-1155 | 界面管理 |
| Save/Load | 1157-1230 | 本地存档 |
| Supabase | 1232-1330 | 云端存储 |
| Game | 1332-1490 | 游戏主循环 |
| Self-Iteration | 1492-1560 | 迭代框架 |
| Init | 1562-1575 | 启动入口 |

---

## 自我迭代指令

### 如何使用

本项目内置了**自我迭代框架**（`ITERATION_FRAMEWORK`），可基于当前游戏状态自动生成优化建议。将此指令模板发给 AI（如 ChatGPT / Claude），即可自动扩展游戏内容。

### 迭代指令模板

将以下模板复制发给 AI：

```
请对 SandWorld 沙盒游戏进行内容迭代。
分析当前版本: 请读取 game.js 文件中的 TILE_DATA、ITEMS、RECIPES、EVENT_TEMPLATES。

迭代方向（可多选）:
1. 新增方块/物品 —— 在 TILE_DATA 和 ITEMS 中扩展
2. 新增合成配方 —— 在 RECIPES 数组中添加
3. 新增随机事件 —— 在 EVENT_TEMPLATES 添加 + EventSystem.trigger() 增加 case
4. 新增生物 —— 在 Entity 类中扩展
5. 新增生态系统/地貌
6. 优化交互体验/UI
7. 修复问题/平衡性调整

输出要求:
- 返回完整的 game.js 文件（或仅新增/修改的代码块）
- 遵循现有代码风格
- 确保新增功能与现有系统兼容
- 说明新增内容如何融入游戏

当前元数据:
- 方块数: ${ITERATION_FRAMEWORK.meta.totalTiles}
- 物品数: ${ITERATION_FRAMEWORK.meta.totalItems}
- 配方数: ${ITERATION_FRAMEWORK.meta.totalRecipes}
- 事件数: ${ITERATION_FRAMEWORK.meta.totalEvents}
```

### 自动分析命令

在游戏运行状态下，打开浏览器控制台（F12）输入：

```javascript
// 查看当前游戏状态分析
console.table(ITERATION_FRAMEWORK.getAnalysis(GAME));

// 查看改进建议
console.log(ITERATION_FRAMEWORK.suggestImprovements().join('\n'));

// 生成迭代提示
console.log(ITERATION_FRAMEWORK.generateSuggestionPrompt(
  ITERATION_FRAMEWORK.getAnalysis(GAME)
));
```

---

## 扩展开发指南

### 添加新方块

```javascript
// 1. 在 T 对象添加 ID
const T = { ... YOUR_NEW_TILE: 31 };

// 2. 在 TILE_DATA 添加定义
[T.YOUR_NEW_TILE]: {
  name: '新方块名',
  color: '#HEXCODE',
  solid: true,        // 是否实心（阻挡移动）
  transparent: false,  // 是否透明
  hardness: 3,        // 硬度（影响采集时间）
  drop: T.YOUR_NEW_TILE // 采集掉落对应的 tile ID
}

// 3. 在 ITEMS 添加对应物品
const ITEMS = { ...
  your_item: { name: '物品名', icon: '🔷', tile: T.YOUR_NEW_TILE }
}

// 4. 在 TILE_TO_ITEM 映射会自动生成
```

### 添加新合成配方

```javascript
// 在 RECIPES 数组追加
{
  result: 'your_item',    // 对应 ITEMS 的 key
  count: 2,               // 产出数量
  ingredients: {          // 所需材料 { item_key: 数量 }
    wood: 2,
    stone: 1
  },
  category: '材料'        // 分类名
}
```

### 添加新随机事件

```javascript
// 1. 在 EVENT_TEMPLATES 添加模板
{ id: 'my_event', name: '事件名', desc: '描述', rarity: 0.05, effect: 'custom' }

// 2. 在 EventSystem.trigger() 的 switch 中添加 case
case 'custom':
  // 实现事件效果
  break;
```

### 添加新生物

```javascript
// 在 Entity 类中扩展以下方法:
// maxHealth() — 添加 { your_entity: health }
// baseSpeed() — 添加 { your_entity: speed }
// isHostile() / isPassive() — 分类
// getDrop() — 添加掉落物
```

---

## FAQ

**Q: 游戏需要联网吗？**  
A: 基本游戏无需联网。只有 Supabase 云端存档功能需要网络连接。

**Q: 存档存在哪里？**  
A: 本地存档存储在浏览器 localStorage，云端存档存储在 Supabase 数据库。

**Q: 世界有多大？**  
A: 理论无限大。世界采用区块（16×16）动态生成，探索到哪生成到哪。

**Q: 支持移动端吗？**  
A: 当前为桌面端设计。移动端触控支持为优化方向之一。

**Q: 如何重置游戏？**  
A: 点击底部菜单 "存档" → "新游戏"，或清除浏览器 localStorage。

**Q: 代码可以商用吗？**  
A: 本项目为 MIT 协议，可自由使用和修改。

---

## 技术栈

- **渲染**: Canvas 2D API
- **样式**: 原生 CSS（Flexbox/Grid）
- **存储**: localStorage + Supabase (PostgreSQL)
- **部署**: GitHub Pages（纯静态）
- **依赖**: 仅 Supabase JS 客户端（CDN 加载）

---

## License

MIT — 完全开源，自由使用、修改、分发。

---

*SandWorld — 每一次开局都是独一无二的冒险。*
