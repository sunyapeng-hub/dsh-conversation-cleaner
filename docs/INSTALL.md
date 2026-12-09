# 安装、升级与卸载

当前版本：`1.0.0-rc.14`。[下载安装包](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.14/dsh-conversation-cleaner-1.0.0-rc.14.tgz) · [rc.14 发布说明](RELEASE_NOTES_RC14.md)。

## DSH Next

1. 打开「插件 → 添加插件」。
2. 输入 `github:sunyapeng-hub/dsh-conversation-cleaner#v1.0.0-rc.14`，或选择下载的 tgz 本地绝对路径。
3. 安装、启用，然后正常重启 NEXT。
4. 悬停会话行，打开 `···` 或右键菜单，选择红色垃圾桶「永久删除」。
5. 核对确认框中的对话名称，点击「取消」保留对话，或点击「永久删除」确认。

确认框只显示对话名称、删除说明和两个按钮，删除成功后自动关闭。此操作只删除选中对话的记录，保留工作区文件、附件及子对话，删除后无法恢复；不再提供清理范围、子会话、永久删除勾选或文件详情。

删除成功时，若主区域仍显示被删对话，会同步退出旧页面，不再留下旧消息和「会话不可用」。后台删除其他对话，或删除期间已切换到另一对话、设置等面板时，不改变当前页面。

`desktop` profile 由 Electron 管理，使用应用内安装器。升级：在应用内卸载旧包、返回列表、安装新版、启用并正常重启。卸载不清空旧隔离事务。

## 官方 DSH

```powershell
Invoke-WebRequest -Uri "https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.14/dsh-conversation-cleaner-1.0.0-rc.14.tgz" -OutFile "dsh-conversation-cleaner-1.0.0-rc.14.tgz"
dsh plugin --profile web add ".\dsh-conversation-cleaner-1.0.0-rc.14.tgz"
dsh web
```

自选数据目录请在启动前设置 `DSH_HOME`，以实际 Host 报告的路径为准。默认配置即可，无需 `exclusiveDataRoot: true`。

## 历史记录

旧版本的删除记录仅从「插件 → dsh-conversation-cleaner → 详情（插件设置）→ 删除记录与恢复」访问，会话菜单不再提供历史入口。

后端保留旧记录的恢复、继续中断永久清理和清理终态残留能力。原工作区已不存在时，可选择恢复为未分组对话；永久删除记录不能恢复。详见[恢复文档](RESTORE.md)。

## 兼容性与验证

支持精确组合 `Core 0.2.1-rc.3 / Cordis 4.0.5 / NEXT 2.0.20-next` 和 `Core 0.2.2-rc.1 / Cordis 4.1.0 / NEXT 2.0.22-next`；官方 Web 使用对应 Core / Cordis 组合。

空闲且无待处理内容的本宿主目标在确认后自动关闭；预览和取消不关闭。运行中、维护中、待发送内容、其他进程占用、目标日志损坏及索引冲突仍会阻止删除。

本版本删除后页面行为和真实 NEXT 检查结果见 [rc.14 验收记录](../evidence/rc14-live-next.json)。旧版本验收结果见各版本发布说明。

共享数据目录要求所有写入宿主使用兼容插件；其他宿主改变索引后，落后的宿主会要求重启。

## 卸载与回退

NEXT：插件详情 → 卸载。官方 DSH：

```powershell
dsh plugin --profile web remove dsh-conversation-cleaner
```

菜单、弹窗和路由随插件卸载，旧隔离数据保留；重新安装兼容版本后仍可按[恢复文档](RESTORE.md)处理。

开发回退使用最初的 `backups/DSH_Conversation_Cleaner_V1_original.zip`，不创建后续备份。
