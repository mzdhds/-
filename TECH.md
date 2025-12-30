# 技术需求文档

## 场景结构
- 根节点: Canvas
  - 子节点: Snake
    - 子节点: Head
    - 子节点: Body (多个)
  - 子节点: Food
  - 子节点: GameManager

## TS脚本
1. SnakeController.ts
   - 绑定节点: Snake
   - 功能: 控制蛇的移动、自动寻路、碰撞检测

2. FoodController.ts
   - 绑定节点: Food
   - 功能: 生成食物、处理食物被吃掉的逻辑

3. GameManager.ts
   - 绑定节点: GameManager
   - 功能: 游戏状态管理、得分计算、游戏结束处理

## 资源动态加载路径
- 蛇头: resources.load("Image/snake_head/spriteFrame", SpriteFrame)
- 蛇身: resources.load("Image/snake_body/spriteFrame", SpriteFrame)
- 食物: resources.load("Image/food/spriteFrame", SpriteFrame)