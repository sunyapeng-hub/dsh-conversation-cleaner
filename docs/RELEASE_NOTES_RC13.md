# 1.0.0-rc.13 — 2026-12-09

将会话删除界面精简为一个菜单入口和一次确认。

[下载 rc.13 安装包](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.13/dsh-conversation-cleaner-1.0.0-rc.13.tgz) · [查看源代码](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/tree/v1.0.0-rc.13)

## 使用变化

- 会话行 `···` 或右键菜单仅保留带垃圾桶图标的红色「永久删除」。
- 确认框只显示对话名称、保留文件 / 附件 / 子对话及无法恢复的说明，以及「取消 / 永久删除」按钮。
- 移除清理范围、子会话选项、永久删除勾选和文件详情。确认前不会删除或关闭目标；取消保留对话，删除成功后自动关闭确认框。
- 「删除记录与恢复」仅从「插件 → dsh-conversation-cleaner → 详情（插件设置）」访问，不再放在会话菜单。

后端仍保留旧记录恢复和中断事务处理能力。新菜单固定永久删除选中对话的记录，不包含文件、附件或子对话。

## 兼容性

保留 `Core 0.2.1-rc.3 / Cordis 4.0.5 / NEXT 2.0.20-next` 与 `Core 0.2.2-rc.1 / Cordis 4.1.0 / NEXT 2.0.22-next` 的精确支持组合；官方 Web 使用对应 Core / Cordis 组合。本次不扩展后端或宿主版本范围。

## 验证记录

相关客户端测试 **17 项全部通过**，中英文及窄屏界面专项 **14 项全部通过**。已在 Windows DSH Next 2.0.22-next / Core 0.2.2-rc.1 完成原生安装、单一菜单、取消、实际永久删除、自动关闭、插件详情恢复入口以及正常重启验收。临时对话已清理，原有对话和工作区文件保留，临时调试端口已关闭。后端未改动，本次仅运行与界面变更直接相关的检查。

本版本的界面检查结果见 [rc.13 界面验收记录](../evidence/rc13-ui.json)；实际安装、菜单、取消、永久删除和重启结果见 [rc.13 真实 NEXT 验收记录](../evidence/rc13-live-next.json)。测试数量与安装状态以对应记录为准。

rc.12 及更早的验收是历史记录，分别保留在[rc.12 发布说明](RELEASE_NOTES_RC12.md)与[历史发布说明](RELEASE_NOTES.md)。

![实际永久删除确认框](../evidence/screenshots/rc13-live-next-confirmation.png)

## 升级

在 NEXT 应用内卸载旧包，安装 rc.13、启用并正常重启。旧隔离区和删除记录保留；恢复入口位于插件详情。详细操作见[安装文档](INSTALL.md)。
