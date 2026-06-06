import {
    _decorator,
    Component,
    Node,
    Prefab,
    instantiate,
    Vec3,
    SpriteFrame,
    Sprite,
    Label
} from 'cc';

const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {

    @property([Node])
    swordPosition: Node[] = [];

    @property(Prefab)
    swordFab: Prefab = null;

    @property(Node)
    startButton: Node = null;

    @property([SpriteFrame])
    swordSpriteFrameRandom: SpriteFrame[] = [];

    @property(Label)
    scoreLabel: Label = null;

    @property(Node)
    gameOverPanel: Node = null;

    @property(Node)
    startPanel: Node = null;

    @property(Node)
    pointsPanel: Node = null;

    private score: number = 0;

    public swordSpawn = true;

    protected start(): void {
        this.startPanel.active = true;
        this.pointsPanel.active = false;
        this.gameOverPanel.active = false;
    }

    // ⚔️ CONTROLLED CONTINUOUS SPAWN
    async spawnLoop() {
        this.swordSpawn = true;
        this.startButton.active = false;
        this.score = 0;
        this.scoreLabel.string = "Points: "+this.score;
        this.startScoreLoop();
        while (true) {

            const waveCount = this.getRandomInt(1, 2);

            console.log("⚔️ Wave:", waveCount);

            for (let i = 0; i < waveCount; i++) {

                this.spawnSword();

                // 👉 slight delay between swords
                await this.wait(120);
            }

            // 👉 small interval between waves
            await this.wait(240);
        }
    }

    startScoreLoop() {
        this.schedule(this.addScoreTick, 0.2);
    }

    // 👉 separated function (important para ma-unschedule)
    addScoreTick = () => {
        this.addScore(1);
    };

    stopScoreLoop() {
        this.unschedule(this.addScoreTick);
    }

    addScore(value: number) {
        this.score += value;

        if (this.scoreLabel) {
            this.scoreLabel.string = "Points: "+this.score.toString();
        }
    }

    gameOver()
    {
        this.unschedule(this.addScoreTick)
        this.startButton.active = true;
        this.startPanel.active = true;
        this.pointsPanel.active = true;
        this.pointsPanel.getComponent(Label).string = "Points: "+this.score;
        this.gameOverPanel.active = true;
        this.swordSpawn = false;
        this.resetGame();
    }

    spawnSword() {

        if (!this.swordSpawn) return;

        const index = Math.floor(Math.random() * this.swordPosition.length);
        const spawnPoint = this.swordPosition[index];

        const sword = instantiate(this.swordFab);

        // 👉 safe random index (IMPORTANT FIX)
        const maxIndex = this.swordSpriteFrameRandom.length - 1;
        const randomSword = this.getRandomInt(0, maxIndex);

        const weaponNode = sword.getChildByName("weapon");

        if (!weaponNode) {
            console.warn("❌ weapon node not found");
            return;
        }

        const sprite = weaponNode.getComponent(Sprite);

        if (!sprite) {
            console.warn("❌ Sprite component not found");
            return;
        }

        sprite.spriteFrame = this.swordSpriteFrameRandom[randomSword];

        sword.setPosition(
            spawnPoint.position.x,
            spawnPoint.position.y,
            spawnPoint.position.z
        );

        this.node.addChild(sword);
    }

    getRandomInt(min: number, max: number) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    wait(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    resetGame() {

        // stop spawn
        this.swordSpawn = false;

        // destroy ALL swords
        this.node.children.forEach(child => {
            if (child.name.includes("Sword")) {
                child.destroy();
            }
        });
    }
}