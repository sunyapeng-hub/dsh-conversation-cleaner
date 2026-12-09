# 1.0.0-rc.12 — 2026-12-09

在会话清理菜单组中新增带红色垃圾桶图标的「永久删除」入口，并适配新版 DSH Next 宿主。点击菜单先预览，确认后只永久删除所选对话。

[下载 rc.12 安装包](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.12/dsh-conversation-cleaner-1.0.0-rc.12.tgz) · [查看源代码](https://github.com/sunyapeng-hub/dsh-conversation-cleaner/tree/v1.0.0-rc.12)

## 使用

DSH / DSH Next 会话行的 `···` 或右键菜单 → **永久删除**。确认框显示所选会话标题、预览详情和「取消 / 永久删除」。此快捷入口固定仅删除选中的对话，保留文件、附件及子对话；确认前不会关闭或删除会话。

「删除对话」继续提供原有清理范围和可恢复删除；「删除记录与恢复」继续处理普通恢复及未完成清理。

## 宿主适配

保留原 `Core 0.2.1-rc.3 / Cordis 4.0.5 / NEXT 2.0.20-next`，增加本机的 `Core 0.2.2-rc.1 / Cordis 4.1.0 / NEXT 2.0.22-next` 精确组合。官方 Web 使用相应 Core / Cordis 组合。未知组合继续拒绝调用私有协调接口。

新版暂存上传改为 content block，适配读取其中的附件引用；WebServer 的 resource / fallback 响应继续遵守宿主方法限制。原有文件、共享附件及未发送内容保护继续保留。

## 验证记录

- 自动化测试：152 项，151 通过，1 项 Windows 符号链接场景跳过；覆盖中英文入口、所选会话、确认、取消、加载、占用、原生锁及生命周期。
- 界面专项：真实 React、模拟宿主 UI / API，14 项通过，覆盖中英文、普通与永久删除切换、取消、提交标记和窄屏。
- 真实桌面：Windows **DSH Next 2.0.22-next / Core 0.2.2-rc.1 / Cordis 4.1.0**，通过应用原生插件管理器安装、启用并重启后验收。
- 实际菜单显示红色垃圾桶；取消保留对话及日志；确认后选中临时对话从侧栏和存储删除。另一条校验对话及原始日志、工作区文件、所有原有对话均保留。
- 两条验收对话与临时工作区注册已清理；正常重启后插件继续加载，临时调试端口已关闭。

[自动化和运行时验证记录](../evidence/rc12-verification.json) · [真实桌面验收记录](../evidence/rc12-live-next.json) · [实际确认框截图](../evidence/screenshots/rc12-live-next-confirmation.png)

本次真实桌面验收限定于上述 Windows 版本及菜单、取消、永久删除、重启场景；macOS、Linux 和其他宿主版本尚未验收。原版本兼容组合及回归测试保留，历史双宿主结果单独记录。

## 安装

DSH Next：插件 → 添加插件 → 输入 `github:sunyapeng-hub/dsh-conversation-cleaner#v1.0.0-rc.12` 或选择下载的 tgz → 安装、启用并重启。已有旧版本时先在应用内卸载旧包，再安装新版；隔离区和删除记录保留。

官方 DSH：

```powershell
Invoke-WebRequest -Uri "https://github.com/sunyapeng-hub/dsh-conversation-cleaner/releases/download/v1.0.0-rc.12/dsh-conversation-cleaner-1.0.0-rc.12.tgz" -OutFile "dsh-conversation-cleaner-1.0.0-rc.12.tgz"
dsh plugin --profile web add ".\dsh-conversation-cleaner-1.0.0-rc.12.tgz"
dsh web
```
