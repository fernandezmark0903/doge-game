import { _decorator, Component, input, Input, EventKeyboard, KeyCode, Vec3, Sprite, SpriteFrame, Node } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('CharacterMovement')
export class CharacterMovement extends Component {

    @property
    speed: number = 300;

    private direction: number = 0;

    @property(Sprite)
    sprite: Sprite = null;

    @property([SpriteFrame])
    runFrames: SpriteFrame[] = [];

    @property([SpriteFrame])
    idleFrames: SpriteFrame[] = [];

    @property
    frameRate: number = 0.08;

    @property
    groundY: number = -240;

    @property
    leftLimit: number = -500;

    @property
    rightLimit: number = 500;

    @property([Node])
    backgroundLayers: Node[] = [];

    private parallaxSpeeds: number[] = [
        0.01,  // far
        0.025,
        0.05,
        0.10   // near
    ];
    

    private isMoving = false;
    private frameIndex = 0;
    private timer = 0;
    private moveLimited = false;

    //jump
    private velocityY: number = 0;
    private gravity: number = -1500;
    private jumpForce: number = 600;
    private isGrounded: boolean = true;

    //dash
    private dashSpeed: number = 1000;
    private dashTime: number = 0.15;
    private dashTimer: number = 0;
    private isDashing: boolean = false;
    private dashCooldown: number = 0.5;
    private dashCooldownTimer: number = 0;

    //idle
    private idleIndex = 0;
    private idleTimer = 0;
    private idleRate = 0.1;

    update(dt: number) {

        // ======================
        // MOVEMENT
        // ======================

        this.applyJump(dt);
        this.applyDash(dt);
        this.moveParallax(dt);

        if (this.direction !== 0 || this.isDashing) {
            let pos = this.node.position;

            let newX = pos.x + this.direction * this.speed * dt;
            this.moveLimited = false;  
            // APPLY LIMITS
            if (newX < this.leftLimit) 
                {
                    this.moveLimited = true;
                    newX = this.leftLimit;
                }
            if (newX > this.rightLimit) 
                {
                    this.moveLimited = true;
                    newX = this.rightLimit;
                }
                
             
            this.node.setPosition(newX, pos.y, pos.z);

            this.isMoving = true;
        } else {
            this.isMoving = false;
        }
        this.updateAnimation(dt);
    }

    updateAnimation(dt: number) {

    // ======================
    // RUN ANIMATION
    // ======================
    if (this.isMoving && this.runFrames.length > 0) {
        this.timer += dt;

        if (this.timer >= this.frameRate) {

            this.timer = 0;

            this.frameIndex++;

            if (this.frameIndex >= this.runFrames.length) {
                this.frameIndex = 0;
            }

            this.sprite.spriteFrame = this.runFrames[this.frameIndex];
        }

        return;
    }

    // ======================
    // IDLE ANIMATION
    // ======================

        const pos = this.node.position;

        // APPLY GRAVITY
        this.velocityY += this.gravity * dt;

        let newY = pos.y + this.velocityY * dt;

    if (!this.isMoving && this.idleFrames.length > 0 && newY <= this.groundY) {

        this.idleTimer += dt;

        if (this.idleTimer >= this.idleRate) {

            this.idleTimer = 0;

            this.idleIndex++;

            if (this.idleIndex >= this.idleFrames.length) {
                this.idleIndex = 0;
            }

            this.sprite.spriteFrame = this.idleFrames[this.idleIndex];
        }
    }
}

    onLoad() {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
    }

    onKeyDown(event: EventKeyboard) {

        switch (event.keyCode) {

            case KeyCode.ARROW_LEFT:
            case KeyCode.KEY_A:
                this.direction = -1;
                this.node.setScale(new Vec3(-2, 2, 1));
                break;

            case KeyCode.ARROW_RIGHT:
            case KeyCode.KEY_D:
                this.direction = 1;
                this.node.setScale(new Vec3(2, 2, 1));
                break;
            case KeyCode.SPACE:
            if (this.isGrounded) {
                this.velocityY = this.jumpForce;
                this.isGrounded = false;
            }
            break;
            case KeyCode.SHIFT_LEFT:
            case KeyCode.SHIFT_RIGHT:

                if (!this.isDashing && this.dashCooldownTimer <= 0) {

                    this.isDashing = true;
                    this.dashTimer = this.dashTime;
                    this.dashCooldownTimer = this.dashCooldown;
                }
                break;
        }
    }

    onKeyUp(event: EventKeyboard) {

        switch (event.keyCode) {

            case KeyCode.ARROW_LEFT:
            case KeyCode.KEY_A:
                if (this.direction === -1) this.direction = 0;
                break;

            case KeyCode.ARROW_RIGHT:
            case KeyCode.KEY_D:
                if (this.direction === 1) this.direction = 0;
                break;
            case KeyCode.SPACE:
            if (this.isGrounded) {
                this.velocityY = this.jumpForce;
                this.isGrounded = false;
            }
            break;
            case KeyCode.SHIFT_LEFT:
            case KeyCode.SHIFT_RIGHT:

                if (!this.isDashing && this.dashCooldownTimer <= 0) {

                    this.isDashing = true;
                    this.dashTimer = this.dashTime;
                    this.dashCooldownTimer = this.dashCooldown;
                }
                break;
        }
    }

    applyJump(dt: number) {

        const pos = this.node.position;

        // APPLY GRAVITY
        this.velocityY += this.gravity * dt;

        let newY = pos.y + this.velocityY * dt;

        // GROUND CHECK (assume ground = y 0)
        if (newY <= this.groundY) {

            newY = this.groundY;
            this.velocityY = 0;
            this.isGrounded = true;
        }
        
        this.node.setPosition(pos.x, newY, pos.z);
    }

    applyDash(dt: number) {

        const pos = this.node.position;

        // cooldown timer
        if (this.dashCooldownTimer > 0) {
            this.dashCooldownTimer -= dt;
        }

        if (this.isDashing) {

            this.dashTimer -= dt;

            const moveX = this.direction !== 0 ? this.direction : (this.node.scale.x < 0 ? -1 : 1);

            this.node.setPosition(
                pos.x + moveX * this.dashSpeed * dt,
                pos.y,
                pos.z
            );

            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
        }
    }

    moveParallax(dt: number) {

        if (this.direction === 0 || this.moveLimited) return;

        for (let i = 0; i < this.backgroundLayers.length; i++) {

            const layer = this.backgroundLayers[i];
            const speed = this.parallaxSpeeds[i] || 0.5;

            const pos = layer.position;

            layer.setPosition(
                pos.x - this.direction * this.speed * speed * dt,
                pos.y,
                pos.z
            );
        }
    }


}