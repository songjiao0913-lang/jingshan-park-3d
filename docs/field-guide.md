# 从城市案例到景山五亭

整理于 2026 年 12 月 26 至 27 日。公开资料能看到的内容各不相同。下列案例区分官方展示、作者自行标注的工具、公开代码和仅供研究的提示词。表中的实践建议是本项目的归纳。

## GPT‑6.3 Astra 与相关案例

[模型说明](https://developers.openai.com/api/docs/models/gpt-6.3-astra)列出文本、图像和音频输入以及文本输出。可验证的工作方式是读参考图、生成或修改构造代码、通过渲染器产出画面、再用多机位截图找误差。精度最终取决于资料和校验。

| 案例 | 能核实的材料 | 可以带到景山的做法 |
| --- | --- | --- |
| [Strata](https://developers.openai.com/showcase/strata) | OpenAI 的 6.3 Astra 展示，从粒子、芯片到数据中心 | 跨尺度移动时保持视觉锚点。把山顶宝顶、神武门、中轴线当作连续参照 |
| [Jade Capital](https://github.com/felixpy/vitrine/blob/main/studio/three-jade-capital/README.md) | [作者发布](https://x.com/gofelixpy/status/2135377346257633730)与[源码](https://github.com/felixpy/vitrine/tree/main/src/scenes/three-jade-capital) | 用同一套曲面定义檐口和瓦垄，在戗脊处截断。近处补瓦当，远处降低细节，控制合批数 |
| [Chicago Cityscape](https://github.com/chchaoo/chicago-cityscape) | 仓库注明 6.3 Astra，包含城市导览实现 | 沿河串起九个机位。景山按山脊、院落与南望视线组织停靠点，允许用户随时接管 |
| [故宫、长沙、成都、武功山等案例](https://www.fengfengzhidao.com/p/gpt6.3-astra-appreciate) | 作者公开的 6.3 尝试和提示词，[作品入口](https://gpt.ffzd.ai/) | 先检查主地标相对位置，再拿局部实拍返修单个地标。昼夜切换保留相机，季节变化单独处理 |
| [故宫三维项目](https://github.com/keyelifeai/forbidden-city-3d) | 仓库介绍 Blender 脚本、分模块 GLB 与 Three.js | 高成本构件可先离线建模，再分区加载。当前景山使用自建程序化几何，没有引入该项目模型 |
| [南京明故宫](https://carpentry-liu.github.io/awesome-astra-3d/cases/nanjing-ming-palace/) | 公开案例说明和历史平面图思路，未取得原始提示词 | 老图先标年代、朝向、比例和缺失范围。别把历史复原混进当代漫游 |
| [圆明园复原提示词](https://github.com/JackChen-me/awesome-gpt-6.3-astra-blender/blob/main/prompts/old-summer-palace-1860-restoration.md) · [雪后故宫提示词](https://github.com/JackChen-me/awesome-gpt-6.3-astra-blender/blob/main/prompts/forbidden-city-after-snow.md) | 社区整理的文字材料，未逐项复现 | 把年代依据、背阴残雪、屋面排水、低角度日光和镜头验收写成可独立核对的条件 |

### 同类实现与上游资源

- [Paris Atlas](https://developers.openai.com/showcase/paris-atlas) 与 [Forest Walks](https://developers.openai.com/showcase/forest-walks) 是 6.2 Astra 的展示。前者按街区分层、单独建地标，后者固定位置和朝向比较三种林地风格。景山借鉴的是拆分与比较方法。
- [广州 CBD](https://github.com/Geezer565/guangzhou-cbd)、[上海三维城市](https://github.com/BubbleBrainBB/shanghai-3d)、[匹兹堡](https://github.com/aditano/Pittsburgh-3D-Recreation)分别适合研究真实机位核对、多源城市数据和水系地标。树木可参照 [ez-tree](https://github.com/dgreenheck/ez-tree) 的层级设计。这里不推断它们使用的模型。
- 可以沿[综合索引](https://github.com/flowith-ai/awesome-gpt-6.3-astra)和 [Blender 案例索引](https://github.com/JackChen-me/awesome-gpt-6.3-astra-blender)继续查原作者。索引内容会变，网络检索不能保证穷尽全部作品。

直接复用的代码是 Vitrine 的 [roof-tiles.ts](https://github.com/felixpy/vitrine/blob/main/src/scenes/three-jade-capital/roof-tiles.ts)，读取时文件对象为 `306cb667e9ae4f593bc9ceacee280b0e476f0595`。适配后的 [tiles.js](../src/vendor/tiles.js) 接入本项目的索引网格和釉色，保留 [MIT 声明](../public/licenses/vitrine.txt)。[檐线实现](https://github.com/felixpy/vitrine/blob/main/src/scenes/three-jade-capital/roofs.ts)也提供了参照。场景在 WebGL 2 上运行，地形、建筑尺寸和树木由本项目生成。

## 五种可复用的叙事

以下为本项目编写的提示词模板。第一种是现有场景的构图方向，其余四种保留为方案。夕照、晴昼、暮色是同一场景的三个时段。可调日期的日照模拟借鉴第四种方案中同一机位对照季节的做法。

### 1 · 秋日登临，沿中轴眺望

> 以当代的〔山地园林〕为准。先给一个能对照真实照片的标志建筑视角，转向〔主轴远景〕，再落回步行高度。逆光描出屋脊，檐下仍需看清梁枋。用常绿树压住秋叶的饱和度。用同一组视点比较晴昼与夕照，逐项核对遮挡、方向和台阶落地。

景山选择这个方向，因为能在一个机位同时检查万春亭三重檐、山顶台地与故宫的空间关系。先看[万春亭](previews/guide.jpg)，再看[中轴线](previews/palace.jpg)和[向西看夕阳](previews/solar.jpg)。固定拍摄方向后，分别检查瓦面反射和远处屋脊的辨识度。

### 2 · 城市图志，先看地形

> 从〔地标〕正上方开始，北向固定，沿等高趋势缓慢倾斜。保持所有建筑落点。逐层显示地形、道路、院落、水体。给实测、公开地图、推定路线不同线型。正午柔光，短阴影，标注避免遮住主路。

需要边界、坡度、路网与稳定的投影。用同一栋门楼检查从平面图切回透视图时的位置。

### 3 · 檐下看匠作

> 选一座〔亭或殿〕，从柱础升到斗拱、瓦当和戗脊。让日光斜擦构件边缘，保持白石高光，釉瓦随视角反射，彩画表面保持哑光。每一处特写都配同方向实拍。缺图的雕纹只保留轮廓。

需要近摄图、构件尺寸和高细节模型。检查柱头承接、瓦垄终点、横梁穿插与石栏厚度。

### 4 · 林下步行，移步换景

> 固定〔步道〕上三个眼高约 1.6 米的机位，先见树影，再露出檐角，最后进入开阔院落。保留同一组树干和相机，分别做春、秋、雪后。透光只留在叶片边缘，树根与路面必须接触。

用分层树冠、可重复的实例分布、窄路碰撞和柔和的明暗过渡。检查树枝是否堵住视线、画面移动时叶片是否闪烁。

### 5 · 古今对观

> 用同一个〔门或亭〕对齐历史图和当代实景，固定焦距和地平线，只切换有证据的构件与环境。侧光方向保持不变。给不确定的区域保留简化体量，并在说明中标资料年代和依据。

需要分期图、老照片拍摄方向和可靠的尺度参照。比较前先验证旧照年代，避免把维修后的装饰投射到更早时期。

## 调整画面时的检查顺序

1. 锁住机位、视场角和参考照片，先比轮廓，再比颜色。正面、侧面和脚下各取一张。
2. 先把太阳、投影、天空和材质反射的方向统一。再调整釉瓦、石材、漆木的粗糙度，最后校准雾与曝光。参考 [Three.js 材质](https://threejs.org/docs/pages/MeshStandardMaterial.html)、[环境光照](https://threejs.org/docs/pages/Scene.html)和 [PMREM](https://threejs.org/docs/pages/PMREMGenerator.html)。
3. 以 18 个固定机位复查远、中、近遮挡，单独走一遍山门和转角。在窄屏查构图，记录性能和图形设备。离线几何测试不能代替画面验收。
