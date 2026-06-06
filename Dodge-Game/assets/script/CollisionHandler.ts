import {
    _decorator,
    Component,
    Collider2D,
    Contact2DType,
    IPhysics2DContact,
    director
} from 'cc';
import { swordScript } from './swordScript';
import { GameManager } from './GameManager';
const { ccclass } = _decorator;

@ccclass('CollisionHandler')


export class CollisionHandler extends Component {

    start() {

        console.log("🔥 Collision Script ACTIVE");

        const collider = this.getComponent(Collider2D);

        if (!collider) {
            console.log("❌ NO COLLIDER FOUND");
            return;
        }

        collider.on(Contact2DType.BEGIN_CONTACT, this.onHit, this);
    }

    onHit(
        selfCollider: Collider2D,
        otherCollider: Collider2D,
        contact: IPhysics2DContact | null
    ) {

        if (!otherCollider) return;

        // 👉 sword check via tag
        if (otherCollider.tag === 2) {

            console.log("🔥 HIT BY SWORD");

            // ✅ destroy sword
            otherCollider.node.destroy();
            let gameManagerInstance = this.node.scene.getComponentInChildren(GameManager);
            gameManagerInstance.gameOver();
        }
    }
}