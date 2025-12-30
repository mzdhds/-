import { _decorator, Component, Node } from 'cc';
import { FoodController } from './FoodController';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    @property(Node)
    snake1: Node = null;

    @property(Node)
    snake2: Node = null;

    @property(Node)
    food: Node = null;

    private score1: number = 0;
    private score2: number = 0;
    private gameOver: boolean = false;

    onLoad() {
        this.score1 = 0;
        this.score2 = 0;
        this.gameOver = false;
    }

    start() {
        // 监听蛇1吃到食物的事件
        this.snake1.on('eatFood', this.onSnake1EatFood, this);
        // 监听蛇1碰撞到自己的事件
        this.snake1.on('gameOver', this.onGameOver, this);

        // 监听蛇2吃到食物的事件
        this.snake2.on('eatFood', this.onSnake2EatFood, this);
        // 监听蛇2碰撞到自己的事件
        this.snake2.on('gameOver', this.onGameOver, this);
    }

    onSnake1EatFood() {
        this.score1++;
        console.log('Score1:', this.score1);
        // 重置食物位置
        this.food.getComponent(FoodController).resetPosition();
    }

    onSnake2EatFood() {
        this.score2++;
        console.log('Score2:', this.score2);
        // 重置食物位置
        this.food.getComponent(FoodController).resetPosition();
    }

    onGameOver() {
        this.gameOver = true;
        console.log('Game Over! Score1:', this.score1, 'Score2:', this.score2);
        // 游戏结束逻辑
    }

    restartGame() {
        this.score1 = 0;
        this.score2 = 0;
        this.gameOver = false;
        // 重置蛇的位置和长度
        // 重置食物位置
        this.food.getComponent(FoodController).resetPosition();
    }
}