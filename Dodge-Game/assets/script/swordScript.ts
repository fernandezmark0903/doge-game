import { _decorator, Collider2D, Component, Contact2DType, IPhysics2DContact, Node, sp, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('swordScript')
export class swordScript extends Component {

    // 👉 speed editable sa Inspector
    @property
    speed: number = 300;

    @property
    accel: number = 100;


    @property(Node)
    sword: Node = null;

    start() {
        this.speed = 300;
        console.log("⚔️ Sword falling (NO RIGIDBODY)");

        const collider = this.sword.getComponent(Collider2D);

        if (!collider) {
            console.warn("❌ No Collider2D found on sword");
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
            if (otherCollider.tag === 3) {
    
                console.log("🔥 destroy sword");
    
                // ✅ destroy sword
                this.node.destroy();
            }
        }

    update(dt: number) {

        //this.speed += this.accel * dt;

        const pos = this.node.position;

        this.node.setPosition(
            pos.x,
            pos.y - this.speed * dt,
            pos.z
        );
    }
}