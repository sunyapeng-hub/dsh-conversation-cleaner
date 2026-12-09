# DSH Conversation Cleaner

`1.0.0-rc.13`：在 DSH / DSH Next 的会话行 `···` 或右键菜单中提供一个带垃圾桶图标的红色「永久删除」入口。

确认框只显示对话名称、删除说明和「取消 / 永久删除」按钮。永久删除仅清理选中对话的记录、索引和工作区归属，保留工作区文件、附件及子对话，删除后无法恢复。点击菜单先检查目标；点击「取消」保留对话，确认后才执行删除，成功后自动关闭确认框。

界面不再提供清理范围、子会话、永久删除勾选或文件详情。运行中、维护中、有待发送内容或被其他宿主占用的会话仍会拒绝删除。

已在本机 Windows DSH Next 完成安装、菜单、取消、永久删除和重启验收；相关客户端测试 17/17、界面专项 14/14 通过。

## 安装

DSH Next：插件 → 添加插件，输入仓库地址或下载包的本地路径；安装后启用并重启。

- [rc.13 Release](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/tag/v1.0.0-rc.13)
- [下载 rc.13 安装包](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.13/dsh-conversation-cleaner-1.0.0-rc.13.tgz)
- [rc.13 发布说明](docs/RELEASE_NOTES_RC13.md)

官方 DSH：

```powershell
Invoke-WebRequest -Uri "https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.13/dsh-conversation-cleaner-1.0.0-rc.13.tgz" -OutFile "dsh-conversation-cleaner-1.0.0-rc.13.tgz"
dsh plugin --profile web add ".\dsh-conversation-cleaner-1.0.0-rc.13.tgz"
```

NEXT 的 `desktop` profile 由 Electron 管理，使用应用内安装器。升级时先在应用内卸载旧包，再安装、启用新版并正常重启；旧删除记录和隔离区保留。

## 旧删除记录与恢复

从「插件 → dsh-conversation-cleaner → 详情（插件设置）→ 删除记录与恢复」访问历史记录。此入口不再出现在会话菜单中。

旧版本的可恢复删除仍可恢复，也可继续中断的永久清理或清理旧终态残留。操作仅针对选中的历史记录；本版本菜单执行的永久删除无法恢复。完整步骤见[恢复文档](docs/RESTORE.md)。

## 兼容性与验证

保留以下精确宿主组合：

| DSH Core | Cordis | DSH Next |
|---|---|---|
| 0.2.1-rc.3 | 4.0.5 | 2.0.20-next |
| 0.2.2-rc.1 | 4.1.0 | 2.0.22-next |

官方 Web 使用对应 Core / Cordis 组合。空闲目标在确认删除后通过宿主原始生命周期关闭；预览和取消不关闭会话。其他宿主版本未列入兼容矩阵。

rc.13 的界面检查及真实 NEXT 安装、菜单、取消、删除和重启验证结果见 [界面验收记录](evidence/rc13-ui.json) 与 [真实 NEXT 验收记录](evidence/rc13-live-next.json)。历史结果保留在 [rc.12 发布说明](docs/RELEASE_NOTES_RC12.md) 和[既有兼容记录](evidence/compatibility.md)，不作为 rc.13 的新验收结果。

共享数据目录要求所有写入宿主使用兼容插件。删除对话不清理云端、备份或其他设备副本。

## 文档与开发

[安装](docs/INSTALL.md) · [恢复](docs/RESTORE.md) · [rc.13 发布说明](docs/RELEASE_NOTES_RC13.md) · [历史发布说明](docs/RELEASE_NOTES.md)

```powershell
npm ci --ignore-scripts
npm run build
npm test
```

运行时无第三方依赖，React / UI 来自宿主。集成测试需要本机官方运行时位于 `research/installed-next`；仓库不分发 DSH / Electron 本体。普通用例可独立运行：

```powershell
node --test tests/core.test.mjs tests/http.test.mjs tests/adapter.test.mjs tests/provenance.test.mjs tests/client-flows.test.mjs
```

开发遵守 [AGENTS.md](AGENTS.md)，不新增备份或校验和流程。
