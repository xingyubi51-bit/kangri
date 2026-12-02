# 淞沪会战系列 · 统一地图底图（第一集）

这套文件是《淞沪会战详解》第一集使用的地图底图与矢量地理数据，后续各集统一引用本目录，保证地形、水系、铁路、道路、地名完全一致。

本目录只含地理底图，**不含战线、部队番号、进攻箭头、事件标注**。这些属于每集各自的战况数据，仍在各集 `story/` 里单独维护。

## 目录内容

| 文件 | 说明 |
| --- | --- |
| `asia.jpg` | 亚洲全图栅格底图，3000×2790，覆盖东经 98°–136°、北纬 22°–50° |
| `region.jpg` | 长三角区域栅格底图，3600×2680，覆盖东经 118°–123.5°、北纬 29.5°–33° |
| `asia.meta.json` | `asia.jpg` 的 Web Mercator 归一化范围（0–1）与像素尺寸 |
| `region.meta.json` | `region.jpg` 的 Web Mercator 归一化范围（0–1）与像素尺寸 |
| `geo.json` | 矢量地理数据：海岸线、水系、湖泊、岛屿、河流、道路、铁路、地名 |
| `manifest.json` | 文件大小与 SHA-256 校验值 |

## 坐标系

全部使用 Web Mercator，基准尺度 `S = 2^25`，原点定在上海 `121.47°E, 31.24°N`：

```ts
const S = 2 ** 25;
const mercX = (lon: number) => ((lon + 180) / 360) * S;
const mercY = (lat: number) => {
  const s = Math.sin((lat * Math.PI) / 180);
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * S;
};
const OX = mercX(121.47);
const OY = mercY(31.24);
const toLocal = (lon: number, lat: number): [number, number] => [mercX(lon) - OX, mercY(lat) - OY];
```

本地单位约等于 1 米。`asia.jpg`、`region.jpg` 的贴图位置直接用 `meta.w × S − OX`、`meta.n × S − OY` 计算，宽度为 `(meta.e − meta.w) × S`。

## geo.json 字段

| 字段 | 数量 | 含义 |
| --- | --- | --- |
| `BB` | 4 | 区域包围盒，经纬度 `{w, e, n, s}` |
| `sea` | 2 | 外海多边形环 |
| `water` | 9234 | 湖泊、水库、宽水面多边形环 |
| `islands` | 921 | 岛屿，`{land, r}`，`r` 为相对坐标点串 |
| `rivers` | 3 级 | 河流折线，按干流/支流/小河分级 |
| `streams` | 2429 | 细小沟渠与溪流折线 |
| `roads` | 3 级 | 公路折线，按等级分层 |
| `rails` | 1425 | 铁路折线，`{l}` |
| `labels` | 78 | 地名点，`{t, lon, lat, ang, k}` |
| `ne` | 3 组 | Natural Earth 数据：陆地轮廓、河流、湖泊，用于远景补充 |

坐标点串是压缩后的 `[x0, y0, dx1, dy1, ...]` 增量格式，需先解码再根据 `toLocal` 转到本地坐标。

## 建议绘制顺序

先贴 `asia.jpg` 铺满远景，再叠 `region.jpg`；水面与海面填充在陆地之后、线条之前；随后依次描河流、道路、铁路；最后放地名。远景（缩放低于 z8 左右）以 `ne` 数据补海岸线与大河，近景（z12 以上）改用 `water`、`rivers`、`roads` 的细节。

## 分辨率说明

`region.jpg` 覆盖约 5.5 个经度、3.5 个纬度，3600 像素宽，约 150 米/像素。上海市区特写（例如闸北、虹口街道级镜头）会偏糊；第一集里这类镜头靠叠加矢量线条和文字标注撑住细节。后续如果要做街区级特写，需要另补更高分辨率的局部底图，但仍沿用本目录的坐标系与矢量层，保证风格一致。

## 使用方式

新一集工程里把本目录整体复制到 `src/assets/map-base/`，读取 `geo.json` 与两张底图即可。不要修改 `geo.json` 的坐标基准，也不要把战线、部队数据写进这个文件。

## 数据来源

底图由 OpenStreetMap 水系、Natural Earth 海岸线与 Esri World Terrain 地形晕渲预烘焙而成，已去除现代公路、铁路、建筑，并剔除 1937 年不存在的水体（如滴水湖）。矢量数据同样来自上述公开数据源，按 1930 年代 Historical 状态做过删减。仅用于历史地图动画的背景底图。
