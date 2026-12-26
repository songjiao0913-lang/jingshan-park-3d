# 景山勘景与建模依据

资料整理于 2026 年 12 月 26 至 27 日。目标是让人认得出当代景山的山脊、院落和视线关系。年代不同的照片分开看，尤其注意寿皇殿修缮、树冠生长和季节变化。

## 先对照这些机位

下表链接到本地参考图，编号、作者与原页见[逐图署名表](../research/CREDITS.md)。缩略图沿用 [Wikimedia Commons 景山公园分类](https://commons.wikimedia.org/wiki/Category:Jingshan_Park)及子分类的原始记录。分类中有旧照、插图、重复取景和周边题材，不能把所有条目都当作同一天的现场记录。

| 查看方向 | 对照图 | 检查什么 |
| --- | --- | --- |
| 园区与山南 | [游览图](../research/photos/6871122.jpg) · [从神武门回看](../research/photos/52793400.jpg) | 东西山脊、南门与绮望楼位置。游览图不能直接量距 |
| 中峰 | [万春亭](../research/photos/136100890.jpg) · [檐角和栏墙](../research/photos/136100906.jpg) · [彩画](../research/photos/136100952.jpg) | 出檐、柱间遮挡和栏墙透空比例 |
| 东西四亭 | [周赏](../research/photos/136100888.jpg) · [观妙](../research/photos/136100892.jpg) · [辑芳](../research/photos/136100924.jpg) · [富览](../research/photos/136100929.jpg) | 圆与八角、重檐、剪边色 |
| 前后院落 | [绮望楼](../research/photos/108885522.jpg) · [寿皇殿](../research/photos/32808318.jpg) · [园中绿地](../research/photos/47515929.jpg) | 开间、台基及院落留白 |
| 远眺 | [向南](../research/photos/100995264.jpg) · [向北](../research/photos/32182376.jpg) · [北海白塔](../research/photos/108885234.jpg) | 神武门与后方殿宇重叠次序，远处地标方位 |

## 尺寸与证据

北京市公园管理中心记载园区约 23 万平方米，五亭自东向西依次为周赏、观妙、万春、辑芳、富览。[景山公园概况](https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732675.html)

| 项目 | 本版取值或处理 | 判断依据与限制 |
| --- | --- | --- |
| 山高 | 园内平地为零，中峰取相对高度 42.6 米 | [北京旅游网](https://www.visitbeijing.com.cn/article/4JAA4LphT9T?device=amp)列出 42.6 米，[西城区资料](https://www.bjxch.gov.cn/zt/schjmp/xxxq/pnidpv932685.html)约 43 米。[公园管理中心](https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048536.html)另有 45.7 米的记载。海拔与相对高度分开使用，资料间的差异仍待现场确认 |
| 五座台地 | 从西向东依次取 21、31.5、42.6、31.2、20.5 米 | 两侧四峰为拟合值。坐标见 [peaks](../src/park.js)，平面位置来自建筑轮廓 |
| 万春亭 | 方形三重檐，黄瓦绿剪边，柱数按 32 根布局，至宝顶约 17.4 米 | 取[公园管理中心资料](https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048536.html)。[另一资料](https://www.visitbeijing.com.cn/article/47QoGcpbn0V)记为 15.38 米，测量起止点没有统一 |
| 观妙、辑芳 | 绿瓦黄剪边，重檐八角，约 12.05 米 | [公园管理中心介绍](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885597.html) |
| 周赏、富览 | 孔雀蓝瓦紫剪边，重檐圆亭，约 11.75 米 | [公园管理中心介绍](https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/202409/t20240924_3905418.html) |
| 重点院落 | 绮望楼二层五间，寿皇殿九间、重檐庑殿顶和三面踏步，观德殿位于东门内北侧 | 依据[绮望楼](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885492.html)、[寿皇殿](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885471.html)、[牌楼](https://yllhj.beijing.gov.cn/ztxx/lhysh/sh/202202/t20220224_2615919.shtml)、[观德殿](https://gygl.beijing.gov.cn/xxgk/xxgk_gyxx/202506/t20250620_4118555.html)分别建模。配殿、纹饰、斗拱和门窗作了简化 |

## 地图和高程如何进入场景

1. 从 OpenStreetMap 取三块 WGS84 数据。[景山及邻里](https://api.openstreetmap.org/api/0.6/map?bbox=116.382,39.918,116.399,39.931)、[故宫](https://api.openstreetmap.org/api/0.6/map?bbox=116.384,39.909,116.397,39.918)、[北海](https://api.openstreetmap.org/api/0.6/map?bbox=116.374,39.917,116.382,39.931)分别保存在 [research/raw](../research/raw)。在线接口会随地图编辑变化，本仓库保留当次快照。[OSM 署名和 ODbL 授权](https://www.openstreetmap.org/copyright)
2. [提取脚本](../scripts/map.py)以万春亭轮廓顶点的平均坐标 116.39049335°E、39.92352285°N 为原点，投影到局部米制平面，旋转约 2.22° 贴合中轴。X 朝东侧，Z 朝南侧。园区按空间窗口筛选，保留 54 条建筑、68 条道路（其中 20 条标记为台阶）、13 条墙线和 6 块铺地。场景另加 20 条推定通道，类型为 `inferred`。
3. [Mapzen Terrarium 瓦片](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/6744/3103.png)在当地的像素间距约 15 米。按 15 米间距采样为 37 × 21 的网格。山体用约七成山脊曲线、三成归一化高程再加局部变化，约束台地高度、沿路修平。最终 1 米网格是渲染插值间距。原始数据无法分辨单级台阶或小段挡墙。[AWS 数据集](https://registry.opendata.aws/terrain-tiles/) · [Mapzen 来源说明](https://www.mapzen.com/rights/)
4. 提取的周边数据有 1,870 条建筑记录和 89 条道路记录，渲染时再次筛选、简化，另补主要门楼、殿宇、白塔和天际线。林木、地面材质与树种分布按画面构造。天空采用 [Poly Haven](../public/licenses/assets.txt) 的 Qwantani 系列，未在北京现场采光。

已有[景山数字化采集的报道](https://news.sina.com.cn/o/2023-04-03/doc-imypccqf0098280.shtml)，本项目未取得这批测绘点云。林下地形、细小支路、单体建筑开间进深和真实遮挡都需要进一步实测。验证时应先比同一视点的轮廓和遮挡，再调曝光与色彩。

## 从园门到山顶

- [北京旅游网的两条线路](https://www.visitbeijing.com.cn/article/47cOfuh40kQ)给出了南门登顶、西门起步穿越五亭等走法。[北京市政府的游览指南](https://english.beijing.gov.cn/specials/parktours/guidevisitors/jingshanpark/)提供东麓、五亭和山北院落的串联次序。本项目自行安排四条预览路线，山下古建是为少爬坡设计的组合。参考[公园管理中心的园门介绍](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885562.html)和[万春亭四望](https://www.visitbeijing.com.cn/article/4EyWrKdsnm4)设置进出方向和眺望点。
- [路线定义](../src/trails.js)保留所走的 OSM 道路编号和局部起止点。配图上的虚线表示接驳、绕行或没有相应步道折线的片段。中轴、五亭、山下、串游四条线中，这些片段分别约 44、215、66、255 米。长度按投影平面相加，未叠加台阶的竖向高度。起终点取便于观察的门内外位置。地图点位和提示只适合行前熟悉环境。
- [来访时间](../src/visit-time.js)取北京时间。开放时段依据[公园管理中心旺季公告](https://gygl.beijing.gov.cn/xxgk/xxgk_gyxx/202403/t20240329_3605792.html)和[淡季公告](https://gygl.beijing.gov.cn/xxgk/xxgk_gyxx/202311/t20231115_3301944.html)。寿皇殿、观德殿等院落常规周一闭院，法定节假日、维修、预约和特别开放请向[景山公园](https://www.bjjspark.cn/)确认。
- [时间估算](../src/schedule.js)把每条线的预设时长按水平距离、上坡、下坡和各站短暂停留分摊。抵达时段按五分钟向两侧取整。院落风险按到达牌楼与正殿的时间提示，未测量售检票位置及排队时间。选「按日落安排」会根据 [SunCalc](https://github.com/mourner/suncalc) 在万春亭坐标的计算值，预留傍晚柔光前登顶的时间，并把等待日落计入后续行程。实际光照受天气和遮挡影响。三维版的夕照、晴昼、暮色为固定美术预设，另提供可调日期的日照模拟。
- 参照[公园管理中心](https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732675.html)区别明思宗殉国处原槐与后来的树木。路况相册按地形分组，照片可能来自同类路段、不同季节。观德殿一站的实拍仅到观德门外。50 张预览图保留原始署名、拍摄年、文件页和许可，见[展示清单](../public/licenses/photos.txt)。当前没有连续全景采集。

## 日期、太阳与季节

[日照计算](../src/visit-time.js)在万春亭参考坐标取北京时间，按[SunCalc](https://github.com/mourner/suncalc) 2.1 的度数制读取从正北顺时针的太阳方位和视高度。与地图提取使用相同的 2.22° 旋转，再转换成 Three.js 的局部朝向。[日照面板](../src/sun-panel.js)限定在常规开放和日出至日落的交集内，超出时取最近的可预览时刻。日落前按钮取傍晚太阳高度约 6° 时的视角。

[天空与地面光照](../src/solar-sky.js)复用 [Three.js Sky](https://threejs.org/docs/pages/Sky.html) 的大气散射模型。天空的太阳和投影的方向光共用同一个方向向量。环境反射使用经削峰和旋转的 HDR 光照探针，曝光、雾、山际线与色温为视觉近似。地形、树木或高楼可能比理论日落更早遮住太阳。未模拟云量、空气质量或现场客流。

[植被](../src/forest.js)保留相同的树位、枝干和常绿松柏。按月份给落叶树选择冬枝（12 月至次年 3 月）、春叶（4 至 5 月）、夏叶（6 至 9 月）、秋叶（10 至 11 月）。组合参考[冬日门楼](../research/photos/52793512.jpg)、[登山石阶](../research/photos/62206945.jpg)、[园内林荫路](../research/photos/52509227.jpg)和[秋日园景](../research/photos/4653473.jpg)。这是制作取值，未按单株树种、物候、积雪或当年气温校准。

## 山顶向外看

[故宫北城墙与屋顶](../src/palace.js)结合地图和故宫博物院建筑资料。神武门采用五开间、三券门洞、重檐庑殿顶，以馆方总高约 31 米为参照。[神武门](https://www.dpm.org.cn/explore/building/236456.html) · [钦安殿](https://www.dpm.org.cn/explore/building/236494.html) · [坤宁门](https://www.dpm.org.cn/explore/building/236582.html)

内廷采用[坤宁宫](https://www.dpm.org.cn/explore/building/236487.html)、[交泰殿](https://www.dpm.org.cn/explore/building/236467.html)、[乾清宫](https://www.dpm.org.cn/explore/building/236472.html)和[乾清门](https://www.dpm.org.cn/explore/building/236473.html)的屋顶形制。外朝对照[保和殿](https://www.dpm.org.cn/explore/building/236434.html)、[中和殿](https://www.dpm.org.cn/explore/building/236464.html)、[太和殿](https://www.dpm.org.cn/explore/building/236465.html)与[太和门](https://www.dpm.org.cn/explore/building/236439.html)。高程基准、檐口轮廓、彩画和配殿均有近似。中和殿取 [OSM 关系 8854349](https://www.openstreetmap.org/relation/8854349) 唯一外环。保留了 347 条院墙、侧墙和城墙记录，其中神武门两侧与角楼的四条记录由单独模型表现。

周边建筑中有 393 条附带高度、屋顶、楼层或墙体属性。国贸方向使用[单独的 OSM 范围](https://api.openstreetmap.org/api/0.6/map?bbox=116.444,39.903,116.465,39.918)，[提取脚本](../scripts/skyline.py)将其中 37 条塔楼的平面位置、尺度和高度信息存为[简化数据](../research/raw/guomao.json)。中国尊外形参考 [KPF](https://www.kpf.com/news/citic-tower-is-one-of-beijings-most-significant-contemporary-buildings-says-dezeen)。塔楼之间、地图边界外的城区为示意体量，树高、视线和雾效只能表现大致层次。

## 如何在实拍里认景

[实拍标注](../src/landmarks.js)把照片左上角作为原点，按原图宽高的比例记录位置。同一地标在每张图片上单独判读。20 张照片包含 57 处标注，涵盖万春亭、四面远眺和南门内的绮望楼。[相册](../src/photo-viewer.js)把标签放在独立的网页图层，放大、拖动和转屏时随图定位。标注只说明这张照片里看到的位置，不能用于现场定位。

| 看向哪里 | 核对依据与边界 |
| --- | --- |
| 南 | 用[神武门](https://www.dpm.org.cn/explore/building/236456.html)和[护城河](https://www.dpm.org.cn/explore/building/236508.html)辨认宫城北界。视线沿中轴延伸，多层屋顶互相遮挡，标注只指示方向。远处弧顶参照[北京市住建委资料](https://zjw.beijing.gov.cn/bjjs/gcjs/sznj/zjcg/sz/10934391/2021020215490162055.pdf#page=87)中的国家大剧院位置和外形 |
| 西 | 参照[北京市公园管理中心](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885792.html)所述白塔和琼华岛的关系。在原图可见湖面时另外标注水面 |
| 北 | 对照[寿皇殿建筑群](https://gygl.beijing.gov.cn/whgy/whgy_wsgc/201912/t20191206_885471.html)与[山顶远眺方位](https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202501/t20250130_4002077.html)。沿街道尽头指认鼓楼，未把更远处的钟楼单独标出 |
| 东 | 依据[国贸大厦 A 座](https://www.cwtc.com/shop/detail/668.html)及[央视总部大楼](https://www.oma.com/projects/cctv-headquarters)的外观、年代和相对位置识别 2015 年的照片。2016 年的另一幅远景只标出国贸方向和近处亭顶。两幅照片均早于今日天际线 |

[地图箭头](../src/visitor-map.js)取三维机位到目标的平面朝向，表示相应方向从万春亭看过去的大致视线。原照片的焦距、俯仰和站位各不相同。

## 离线复现

在项目根目录安装 [Python 依赖](../scripts/requirements.txt) 后，可用 `python3 scripts/map.py` 重建场景数据，用 `python3 scripts/gallery.py` 重建图库和署名。运行 `python3 scripts/visitor_photos.py` 可核验预览照片并更新署名。三者默认只读本地输入。另有 `scripts/commons.py` 用于联网更新，直接运行会改写元数据快照，传入一个或多个页面 ID 则只下载相应的许可匹配缩略图。更新时要重新核查作者字段和许可。
