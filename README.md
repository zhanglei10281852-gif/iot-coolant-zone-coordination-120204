# 液冷机房漏液处置的分段隔离与冷却接管

液冷试验机房的管线、机柜供液路径和遥测接口资料。 设备、标识和数值均为本地联调用的合成资料。

## 环境与联调

需要 Node.js 22.23.4 至 24.x 及自带的 npm，仅使用 Node.js 标准库。运行 `npm ci --offline --ignore-scripts --no-audit --no-fund` 准备环境，运行 `npm test` 核对资料的关联、时序和本机设备传输。

`tools/device-link.mjs` 提供一个可独立启动和退出的设备连接。它接受一个本机监听端口作为唯一参数，从标准输入发送 UTF-8 数据，接收到的数据写到标准输出。联调帧每行一个 JSON 对象，设备 ID、时间或代次由各类观测记录带入。同一设备换次连接后可用新的进程送报文。设备连接只面向回环地址。

## 资料

`fixtures/circuit.json`、`fixtures/minute-83.json`、`fixtures/return-loop.json`。

容量以升/分记。每条候选 paths 表示一次供液经过的管段，泵与管段分别限流。示例里通常不把不同供液源当成等效读数，入口流量和各冷板实际可用流量是两类测点。漏绳区段的卷尺范围可能重叠，wet 带中心点和误差，不代表唯一来源。encoded 阀发开度，end-stop 阀只报告端点和端点间位置，重连会报告 boot 与该次启动的 seq。minute-83 目录资料用处置班的相对秒。 stableWhenLiveKPa 是该管段在正常供液区间的校验范围，非供液状态本身会改变压差。openingSeconds 是模拟阀的标称打开时长，不能用来替代实际回证。 startBy 是本班要求开始整改的最晚相对秒，confirmWithinSeconds 从设备接受现场命令开始计算，validProbeSeconds 是管段独立复查在当前接法下的记录有效期。

return-loop.json 描述制冷库存和回水拓扑。储液 usableKj 来自换热控制器，reserveKj 为已经留给应急回路的冷量。泵读数和柜端状态用各自 boot、seq。loop-return 的 lpm 针对监测回水。
