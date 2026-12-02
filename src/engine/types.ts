
export type Entity = {
    id: number;
    type: "chicken" | "egg";
    x: number;
    y: number;
    vx: number;
    vy: number;
    timer: number;      // time for product or spoil it
    // movement
    state?: "idel" | "walking";
    tx?: number;        // target pos x
    ty?: number;        // target pos y
    wait?: number;
    speed?: number;
    facing?: 1 | -1;    // 1 = right, -1 = left
    bobPhase?: number;

    age?: number;
}