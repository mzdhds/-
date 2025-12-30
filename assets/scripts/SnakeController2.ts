import { _decorator, Component, Node, Sprite, UITransform, Vec3, instantiate, Color, resources, SpriteFrame, RenderTexture, Texture2D, Rect } from 'cc';
import { FoodController } from './FoodController';
const { ccclass, property } = _decorator;

@ccclass('SnakeController2')
export class SnakeController2 extends Component {
    @property(Node)
    head: Node = null;

    @property(Node)
    body: Node = null;

    @property(FoodController)
    foodController: FoodController = null;

    private bodyParts: Node[] = [];
    private direction: Vec3 = new Vec3(-20, 0, 0);
    private moveSpeed: number = 0.05;
    private moveTimer: number = 0;
    private gridSize: number = 20;

    onLoad() {
        this.bodyParts.push(this.head);
        this.bodyParts.push(this.body);
        // 设置蛇头为单色块
        const headUITransform = this.head.getComponent(UITransform);
        headUITransform.setContentSize(20, 20);
        this.head.position = new Vec3(40, 0, 0);
        const headSprite = this.head.getComponent(Sprite);
        headSprite.spriteFrame = this.createSolidColorSpriteFrame(Color.BLUE, 20, 20);
        // 设置蛇身为单色块
        const bodyUITransform = this.body.getComponent(UITransform);
        bodyUITransform.setContentSize(20, 20);
        this.body.position = new Vec3(20, 0, 0);
        const bodySprite = this.body.getComponent(Sprite);
        bodySprite.spriteFrame = this.createSolidColorSpriteFrame(Color.CYAN, 20, 20);
        // 初始化食物控制器
        this.foodController = this.node.parent.getChildByName('Food').getComponent(FoodController);
    }

    // 创建纯色SpriteFrame
    createSolidColorSpriteFrame(color: Color, width: number, height: number): SpriteFrame {
        const texture = new Texture2D();
        texture.reset({ width, height });
        const pixels = new Uint8Array(width * height * 4);
        for (let i = 0; i < pixels.length; i += 4) {
            pixels[i] = color.r;
            pixels[i + 1] = color.g;
            pixels[i + 2] = color.b;
            pixels[i + 3] = color.a;
        }
        texture.uploadData(pixels);
        const spriteFrame = new SpriteFrame();
        spriteFrame.texture = texture;
        spriteFrame.rect = new Rect(0, 0, width, height);
        return spriteFrame;
    }

    update(deltaTime: number) {
        this.moveTimer += deltaTime;
        if (this.moveTimer >= this.moveSpeed) {
            this.moveTimer = 0;
            // 寻找路径
            const path = this.findPath();
            if (path.length > 1) {
                // 获取下一个方向
                const nextPosition = path[1];
                this.direction = nextPosition.subtract(this.head.position).normalize().multiplyScalar(this.gridSize);
            } else {
                // 如果没有找到路径，随机移动
                const directions = [new Vec3(20, 0, 0), new Vec3(-20, 0, 0), new Vec3(0, 20, 0), new Vec3(0, -20, 0)];
                this.direction = directions[Math.floor(Math.random() * directions.length)];
            }
            this.moveSnake();
            this.checkCollision();
        }
    }

    moveSnake() {
        // 平滑移动头部
        const targetPosition = this.head.position.add(this.direction);
        const tempPosition = new Vec3();
        Vec3.lerp(tempPosition, this.head.position, targetPosition, 0.5);
        this.head.position = tempPosition;

        // 平滑移动身体部分
        for (let i = 1; i < this.bodyParts.length; i++) {
            const targetBodyPosition = this.bodyParts[i - 1].position;
            const tempBodyPosition = new Vec3();
            Vec3.lerp(tempBodyPosition, this.bodyParts[i].position, targetBodyPosition, 0.5);
            this.bodyParts[i].position = tempBodyPosition;
        }
    }

    checkCollision() {
        // 检查是否吃到食物
        if (this.head.position.equals(this.foodController.node.position)) {
            this.eatFood();
        }

        // 检查是否撞到自己
        for (let i = 1; i < this.bodyParts.length; i++) {
            if (this.head.position.equals(this.bodyParts[i].position)) {
                this.gameOver();
            }
        }
    }

    eatFood() {
        // 增加身体长度
        const newBody = instantiate(this.body);
        newBody.position = this.bodyParts[this.bodyParts.length - 1].position;
        this.node.addChild(newBody);
        this.bodyParts.push(newBody);

        // 重置食物位置
        this.foodController.resetPosition();
    }

    gameOver() {
        console.log('Game Over');
        // 游戏结束逻辑
    }

    // A*寻路算法实现
    findPath(): Vec3[] {
        const start = this.head.position.clone();
        const end = this.foodController.node.position.clone();

        // 转换为网格坐标
        const startGrid = this.worldToGrid(start);
        const endGrid = this.worldToGrid(end);

        // 开放列表和关闭列表
        const openList: GridNode[] = [];
        const closedList: GridNode[] = [];

        // 起始节点
        const startNode = new GridNode(startGrid.x, startGrid.y, 0, this.heuristic(startGrid, endGrid), null);
        openList.push(startNode);

        while (openList.length > 0) {
            // 找到F值最小的节点
            let currentNode = openList[0];
            let currentIndex = 0;
            for (let i = 1; i < openList.length; i++) {
                if (openList[i].f < currentNode.f) {
                    currentNode = openList[i];
                    currentIndex = i;
                }
            }

            // 从开放列表中移除，添加到关闭列表
            openList.splice(currentIndex, 1);
            closedList.push(currentNode);

            // 到达目标
            if (currentNode.x === endGrid.x && currentNode.y === endGrid.y) {
                return this.reconstructPath(currentNode);
            }

            // 获取邻居节点
            const neighbors = this.getNeighbors(currentNode);
            for (const neighbor of neighbors) {
                // 检查是否在关闭列表中
                if (closedList.some(n => n.x === neighbor.x && n.y === neighbor.y)) {
                    continue;
                }

                // 检查是否是蛇身
                if (this.isSnakeBody(neighbor)) {
                    continue;
                }

                // 计算G值
                const gScore = currentNode.g + 1;
                const neighborNode = new GridNode(neighbor.x, neighbor.y, gScore, this.heuristic(neighbor, endGrid), currentNode);

                // 检查是否在开放列表中
                const openNode = openList.find(n => n.x === neighbor.x && n.y === neighbor.y);
                if (openNode) {
                    if (gScore < openNode.g) {
                        openNode.g = gScore;
                        openNode.f = openNode.g + openNode.h;
                        openNode.parent = currentNode;
                    }
                } else {
                    openList.push(neighborNode);
                }
            }
        }

        // 没有找到路径，返回空数组
        return [];
    }

    // 世界坐标转网格坐标
    worldToGrid(position: Vec3): { x: number, y: number } {
        return {
            x: Math.round(position.x / this.gridSize),
            y: Math.round(position.y / this.gridSize)
        };
    }

    // 网格坐标转世界坐标
    gridToWorld(grid: { x: number, y: number }): Vec3 {
        return new Vec3(grid.x * this.gridSize, grid.y * this.gridSize, 0);
    }

    // 启发函数（曼哈顿距离）
    heuristic(a: { x: number, y: number }, b: { x: number, y: number }): number {
        return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    }

    // 重建路径
    reconstructPath(node: GridNode): Vec3[] {
        const path: Vec3[] = [];
        let currentNode = node;
        while (currentNode) {
            path.push(this.gridToWorld(currentNode));
            currentNode = currentNode.parent;
        }
        return path.reverse();
    }

    // 获取邻居节点
    getNeighbors(node: GridNode): { x: number, y: number }[] {
        const neighbors: { x: number, y: number }[] = [];
        const directions = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
        ];

        for (const dir of directions) {
            const x = node.x + dir.x;
            const y = node.y + dir.y;
            // 检查边界
            if (x >= -24 && x <= 24 && y >= -16 && y <= 16) {
                neighbors.push({ x, y });
            }
        }

        return neighbors;
    }

    // 检查是否是蛇身
    isSnakeBody(grid: { x: number, y: number }): boolean {
        for (let i = 1; i < this.bodyParts.length; i++) {
            const bodyGrid = this.worldToGrid(this.bodyParts[i].position);
            if (bodyGrid.x === grid.x && bodyGrid.y === grid.y) {
                return true;
            }
        }
        return false;
    }
}

// 网格节点类
class GridNode {
    x: number;
    y: number;
    g: number; // 从起点到当前节点的代价
    h: number; // 从当前节点到终点的估计代价
    f: number; // 总代价（g + h）
    parent: GridNode | null;

    constructor(x: number, y: number, g: number, h: number, parent: GridNode | null) {
        this.x = x;
        this.y = y;
        this.g = g;
        this.h = h;
        this.f = g + h;
        this.parent = parent;
    }
}