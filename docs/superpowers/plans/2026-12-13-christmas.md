# 圣诞模式 Implementation Plan

**确认设计：** 无声像素贺卡；标题 `Merry Christmas`，彩灯树、像素星星、飘雪、挥手老人。横屏文字居中、人物分居两边；竖屏文字在上、人物在下。独立状态输入、Working / Not available / Back soon 快捷键，可留空；默认动画，尊重系统减少动态效果。

1. `tests/christmas.test.cjs` 先锁定配置读写、标题和等比布局，再加入 `core.js` 配置与 `christmas.js` 的像素场景。
2. `index.html`、`styles.css` 和 `app.js` 接入入口、独立设置、现有动画帧、全屏与无障碍文字。
3. 更新构建、缓存和版本；生成单文件。运行单元测试和 `tests/christmas-browser.cjs`，验证横竖屏、全屏、保存与分享、静态开关及断网。检查实际截图后交付本地文件。
