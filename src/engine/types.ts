
export type Entity = {
    id: number;
    type: "chicken" | "egg";
    x: number;
    y: number;
    vx: number;
    vy: number;
    timer: number;      // time for product or spoil it
}