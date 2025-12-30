import { _decorator, Component, Node, Vec3, Sprite, Color, UITransform, Texture2D, Rect, SpriteFrame } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('FoodController')
export class FoodController extends Component {
    private gridSize: number = 20;
    private sceneWidth: number = 960;
    private sceneHeight: number = 640;

    onLoad() {
        this.generateRandomPosition();
        // 设置食物为单色块
        const foodUITransform = this.node.getComponent(UITransform);
        foodUITransform.setContentSize(20, 20);
        const foodSprite = this.node.getComponent(Sprite);
        foodSprite.spriteFrame = this.createSolidColorSpriteFrame(Color.YELLOW, 20, 20);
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

    generateRandomPosition() {
        // 随机生成食物位置，确保在场景内且是网格的整数倍
        const x = Math.floor(Math.random() * (this.sceneWidth / this.gridSize)) * this.gridSize - this.sceneWidth / 2;
        const y = Math.floor(Math.random() * (this.sceneHeight / this.gridSize)) * this.gridSize - this.sceneHeight / 2;
        this.node.position = new Vec3(x, y, 0);
    }

    resetPosition() {
        this.generateRandomPosition();
    }
}