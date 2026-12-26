# 景山公园 · 三维漫游

沿北京中轴线，从万春亭望向故宫，沿山脊走过五座亭子，再转到山北的寿皇殿。场景以当代景山的秋日为主，提供 11 个视点、步行和自动巡游。桌面与触屏共用同一套 Three.js 场景。

![初版浏览器截图，万春亭与神武门](docs/previews/wanchun.png)

[南望故宫](docs/previews/axis.png) · [富览亭](docs/previews/fulan.png) · [竖屏](docs/previews/portrait.png) · [游览图](docs/previews/map.png) · [勘景与精度说明](docs/sources.md) · [案例与五种叙事方案](docs/field-guide.md)

## 本地体验

在已安装 Node.js 和 npm 的环境中，从项目根目录运行以下命令。开发时使用 Node.js 26、Vite 8 和 Three.js r182。

```sh
npm ci
npm run dev
```

用支持 WebGL 2 的浏览器打开 [景山公园](http://127.0.0.1:5183/)。端口被占时以终端显示的地址为准。场景数据、天空和材质都在仓库内，运行时无需地图密钥。

| 操作 | 用法 |
| --- | --- |
| 环绕 | 拖动旋转，滚轮或双指缩放，右键拖动平移 |
| 步行 | 选择「步行漫游」，拖动转向，WASD 或方向键移动，Shift 加速。触屏可用左下摇杆 |
| 选景 | 左右切换，按 M 打开游览地图，也可以点「自动巡游」 |
| 观察 | 点右上角切换夕照、晴昼、暮色。按 H 隐藏界面，R 复位，Esc 退出步行或巡游 |

## 实景档案

启动后打开 [勘景影像档案](http://127.0.0.1:5183/research/gallery.html)，也可直接从本地打开 [gallery.html](research/gallery.html)。默认展示 33 条精选，支持按景点、方向、年份和作者筛选。534 条记录中有 533 张本地缩略图，另有 1 条只保留原页链接。点击标题可查看原始文件和授权。照片不会在漫游中加载。

## 场景范围

园区数据包含 54 条建筑轮廓、68 条道路线段或路径、13 条墙线、6 个铺地区域。五亭、景山门、绮望楼、寿皇殿、观德殿等重点建筑单独建模。故宫、北海及周边街区用于远眺。数据条数不能用作现场建筑或道路普查数。

山体结合公开高程、文献和人工拟合。四座侧峰的高度、树位、部分路段、建筑细部及远景都有推定。未取得测绘级点云或完整建筑图纸，未复原室内。仅供虚拟游览，不能据此规划现场通行或判定历史原貌。

## 项目结构与验证

| 路径 | 内容 |
| --- | --- |
| [src/park.js](src/park.js) · [landscape.js](src/landscape.js) | 山体、路网、步行高度、周边街区和水体 |
| [src/architecture.js](src/architecture.js) · [vendor/tiles.js](src/vendor/tiles.js) | 檐线、瓦垄、梁枋、台基、牌楼和建筑细节层级 |
| [src/forest.js](src/forest.js) · [weather.js](src/weather.js) · [finish.js](src/finish.js) | 植被、光照、材质、天空和后期 |
| [src/stops.js](src/stops.js) · [navigation.js](src/navigation.js) · [atlas.js](src/atlas.js) | 视点、漫游控制和地图 |
| [public](public) · [research](research) | 运行资源、地理数据、原始资料和照片索引 |
| [scripts](scripts) · [tests](tests) | 数据提取、图库生成、几何与交互测试、浏览器截图脚本 |

`npm test` 运行离线测试。`npm run build` 校验生产编译。需要复查浏览器画面时，先启动 5183 端口的开发服务，确保 Playwright 配有 Chromium，再执行 `npm run check:browser`。截图保存在本机 `.test/`，需要人工核对。上方预览记录了初版开发过程。

## 第三方材料

- 矢量数据 © OpenStreetMap contributors，按 ODbL 1.0 提供。[数据来源和高程说明](public/licenses/geodata.txt) · [转换结果](public/data/park.json)
- [Poly Haven 天空与材质](public/licenses/assets.txt) 使用 CC0。引擎和瓦作适配分别保留 [Three.js](public/licenses/three.txt) 与 [Felix Yang / Vitrine](public/licenses/vitrine.txt) 的 MIT 许可。
- [照片与图件逐张署名和许可](research/CREDITS.md)。各项作品适用各自的授权条件。
