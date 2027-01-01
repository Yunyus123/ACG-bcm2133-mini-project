// ########################################### //
// rides/boat.js
// Swinging pirate boat
//
// Static parts : platform, top beam, 2 A-frames (never swing)           ->  8 cubes
// Parent 2     : swing arms, hull, rails, seats, mast, sail             -> 17 cubes
//                -> swings like a pendulum around the top beam (Z axis)
// Child 2      : flag (cloth + tip)                                     ->  2 cubes
//                -> inherits the swing, then waves around the mast (Y axis)
// Total        : 27 cubes
// ########################################### //

// Control numbering for this page:
//   Project.html keeps the boat as Parent 2 / Child 2
//   funfair.html can set BOAT_SLOT before loading this file to change the number
var P2_SLOT = (typeof BOAT_SLOT !== "undefined") ? BOAT_SLOT : 2;

// World position of the boat on the base plate (front-left corner) and its size
var P2_X = 6.0, P2_Y = 2.375, P2_Z = -6.0;
var P2_SCALE = 0.7;          // P2_Y = 0.1 + 3.25 * P2_SCALE keeps the platform on the plate

var P2_PIVOT_Y = 2.6;        // height of the top beam (swing pivot)
var P2_GROUND_Y = -3.05;     // top of the platform
var P2_SWING_MAX = 0.9;      // swing limit in radians (about 52 degrees)

// Build a 6-face RGBA color array for one cube (same format as Project.html)
function p2FaceColors(rgb, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([rgb[0], rgb[1], rgb[2], a]); }
    return c;
}

// ########################################### //
// PARENT 2 (boat) TRANSFORMATION & COLOR functions
// ########################################### //

var p2SwingBool = true, p2SwingMove = 0, p2SwingSpeed = 1;
var p2Timer = setInterval(function(){ animateBoatSwingLoop() }, 10);

function p2StopParent() {
    p2SwingBool = !p2SwingBool;
    if (p2SwingBool) {
        p2Timer = setInterval(function(){ animateBoatSwingLoop() }, 10);
        document.getElementById("stopParent" + P2_SLOT).value = "Stop Parent " + P2_SLOT;
    } else {
        clearInterval(p2Timer);
        document.getElementById("stopParent" + P2_SLOT).value = "Start Parent " + P2_SLOT;
    }
}

// The phase only moves forward, so stop / start and speed changes never make the boat jump
function animateBoatSwingLoop() {
    p2SwingMove = (p2SwingMove + p2SwingSpeed * 0.012) % (Math.PI * 2);
    main();
}

function p2SpeedParent() {
    p2SwingSpeed = Number(document.getElementById("speedParent" + P2_SLOT).value);
    document.getElementById("sP" + P2_SLOT + "Label").innerHTML = p2SwingSpeed;
}

var p2ParentOriginal = true, p2ParentAlpha = 1.0;

function p2ColorParent() { // brown/red boat <-> blue boat, alpha is kept
    p2ParentOriginal = !p2ParentOriginal;
    main();
}

function p2AlphaParent() {
    p2ParentAlpha = document.getElementById("alphaParent" + P2_SLOT).value / 10;
    document.getElementById("aP" + P2_SLOT + "Label").innerHTML = p2ParentAlpha.toFixed(1);
    main();
}

// ########################################### //
// CHILD 2 (flag) TRANSFORMATION & COLOR functions
// ########################################### //

var p2FlagBool = true, p2FlagMove = 0, p2FlagSpeed = 1;
var p2Timer2 = setInterval(function(){ animateBoatFlagLoop() }, 10);

function p2StopChild() {
    p2FlagBool = !p2FlagBool;
    if (p2FlagBool) {
        p2Timer2 = setInterval(function(){ animateBoatFlagLoop() }, 10);
        document.getElementById("stopChild" + P2_SLOT).value = "Stop Child " + P2_SLOT;
    } else {
        clearInterval(p2Timer2);
        document.getElementById("stopChild" + P2_SLOT).value = "Start Child " + P2_SLOT;
    }
}

function animateBoatFlagLoop() {
    p2FlagMove = (p2FlagMove + p2FlagSpeed * 0.05) % (Math.PI * 2);
    main();
}

function p2SpeedChild() {
    p2FlagSpeed = Number(document.getElementById("speedChild" + P2_SLOT).value);
    document.getElementById("sC" + P2_SLOT + "Label").innerHTML = p2FlagSpeed;
}

var p2ChildRed = true;

function p2ColorChild() { // red flag <-> green flag
    p2ChildRed = !p2ChildRed;
    main();
}

// Expose the page-facing control functions under this page's slot number
window["stopParent" + P2_SLOT] = p2StopParent;
window["speedParent" + P2_SLOT] = p2SpeedParent;
window["colorParent" + P2_SLOT] = p2ColorParent;
window["alphaParent" + P2_SLOT] = p2AlphaParent;
window["stopChild" + P2_SLOT] = p2StopChild;
window["speedChild" + P2_SLOT] = p2SpeedChild;
window["colorChild" + P2_SLOT] = p2ColorChild;

// ########################################### //
// BOAT DRAWING
// ########################################### //

// Cached GPU buffers (one cube per colour) so we do not rebuild them every frame
var p2Buffers = {};

function p2GetBuffers(gl, cubePositions, name, rgb, alpha) {
    var key = rgb.join(",") + "|" + alpha;
    var entry = p2Buffers[name];
    if (entry && entry.gl === gl && entry.key === key) {
        return entry.buffers;
    }
    if (entry && entry.gl === gl) { // colour or alpha changed: free the old buffers
        gl.deleteBuffer(entry.buffers.position);
        gl.deleteBuffer(entry.buffers.normal);
        gl.deleteBuffer(entry.buffers.color);
        gl.deleteBuffer(entry.buffers.indices);
    }
    var buffers = initBuffers(gl, cubePositions, p2FaceColors(rgb, alpha));
    p2Buffers[name] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

// Draw one box: move it to "pos", tilt it around Z, then stretch the unit cube
function p2DrawPart(gl, programInfo, buffers, parentMatrix, pos, angleZ, scl, projectionMatrix) {
    var m = mat4.clone(parentMatrix);
    mat4.translate(m, m, pos);
    mat4.rotateZ(m, m, angleZ);
    mat4.scale(m, m, scl);
    drawScene(gl, programInfo, buffers, m, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function drawShip(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    // Base matrix: mouse-drag rotation + boat placement
    var baseMatrix = mat4.create();
    mat4.rotateX(baseMatrix, baseMatrix, rotateX);
    mat4.rotateY(baseMatrix, baseMatrix, rotateY);
    mat4.rotateZ(baseMatrix, baseMatrix, rotateZ);
    mat4.translate(baseMatrix, baseMatrix, [P2_X, P2_Y, P2_Z]);
    mat4.scale(baseMatrix, baseMatrix, [P2_SCALE, P2_SCALE, P2_SCALE]);

    // Colour buffers (the static frame is always solid)
    var platform = p2GetBuffers(gl, cubePositions, "platform", [0.45, 0.28, 0.12], 1.0);
    var beam     = p2GetBuffers(gl, cubePositions, "beam",     [0.7, 0.7, 0.7],    1.0);
    var frame    = p2GetBuffers(gl, cubePositions, "frame",    [0.85, 0.10, 0.10], 1.0);

    // Parent colours: original set <-> blue set, all using the alpha slider
    var o = p2ParentOriginal, a = p2ParentAlpha;
    var hull = p2GetBuffers(gl, cubePositions, "hull", o ? [0.72, 0.45, 0.22] : [0.10, 0.35, 0.85], a);
    var trim = p2GetBuffers(gl, cubePositions, "trim", o ? [0.95, 0.15, 0.15] : [1.00, 0.55, 0.00], a);
    var wood = p2GetBuffers(gl, cubePositions, "wood", o ? [0.45, 0.28, 0.12] : [0.05, 0.15, 0.45], a);
    var arm  = p2GetBuffers(gl, cubePositions, "arm",  o ? [0.70, 0.70, 0.70] : [0.40, 0.80, 0.90], a);
    var sail = p2GetBuffers(gl, cubePositions, "sail", o ? [0.95, 0.95, 0.95] : [1.00, 0.90, 0.35], a);

    // Child colour
    var flag = p2GetBuffers(gl, cubePositions, "flag", p2ChildRed ? [0.90, 0.05, 0.35] : [0.10, 0.80, 0.20], 1.0);

    // ---------------- STATIC PARTS (do not swing) ----------------

    // Platform
    p2DrawPart(gl, programInfo, platform, baseMatrix, [0, P2_GROUND_Y - 0.1, 0], 0, [3.4, 0.1, 2.5], projectionMatrix);

    // Top beam (the swing axis)
    p2DrawPart(gl, programInfo, beam, baseMatrix, [0, P2_PIVOT_Y, 0], 0, [0.1, 0.1, 2.15], projectionMatrix);

    // Two A-frames, one at each end of the beam
    var legSpread = 1.6;
    var legHeight = P2_PIVOT_Y - P2_GROUND_Y;
    var legAngle = Math.atan(legSpread / legHeight);
    var legHalf = Math.sqrt(legSpread * legSpread + legHeight * legHeight) / 2;
    var legCentreY = (P2_PIVOT_Y + P2_GROUND_Y) / 2;

    [-2.0, 2.0].forEach(function (z) {
        [-1, 1].forEach(function (side) {
            p2DrawPart(gl, programInfo, frame, baseMatrix, [side * legSpread / 2, legCentreY, z],
                       side * legAngle, [0.1, legHalf, 0.1], projectionMatrix);
        });
        p2DrawPart(gl, programInfo, frame, baseMatrix, [0, -0.8, z], 0, [0.96, 0.06, 0.06], projectionMatrix);
    });

    // Parent matrix: move to the beam (pivot), then swing around Z
    var swingMatrix = mat4.clone(baseMatrix);
    mat4.translate(swingMatrix, swingMatrix, [0, P2_PIVOT_Y, 0]);
    mat4.rotateZ(swingMatrix, swingMatrix, P2_SWING_MAX * Math.sin(p2SwingMove));

    // ---------------- CHILD 2: flag waving around the mast ----------------
    // Drawn before the parent so it stays visible when the parent is see-through
    var flagMatrix = mat4.clone(swingMatrix);
    mat4.translate(flagMatrix, flagMatrix, [0, -1.75, 0]);                 // pivot on the mast
    mat4.rotateY(flagMatrix, flagMatrix, 0.9 * Math.sin(p2FlagMove));

    p2DrawPart(gl, programInfo, flag, flagMatrix, [0.36, 0, 0], 0, [0.3, 0.18, 0.025], projectionMatrix);
    p2DrawPart(gl, programInfo, flag, flagMatrix, [0.82, 0, 0], 0, [0.16, 0.09, 0.025], projectionMatrix);

    // ---------------- PARENT 2: everything that swings ----------------

    // Two swing arms, mast
    [-1, 1].forEach(function (s) {
        p2DrawPart(gl, programInfo, arm, swingMatrix, [0, -2.0, s * 0.95], 0, [0.06, 2.0, 0.06], projectionMatrix);
    });
    p2DrawPart(gl, programInfo, wood, swingMatrix, [0, -2.7, 0], 0, [0.06, 1.1, 0.06], projectionMatrix);

    // Seats (4 benches across the ship)
    [-1.2, -0.4, 0.4, 1.2].forEach(function (x) {
        p2DrawPart(gl, programInfo, wood, swingMatrix, [x, -3.72, 0], 0, [0.18, 0.08, 0.7], projectionMatrix);
    });

    // Hull: flat keel + bow and stern curving upward
    p2DrawPart(gl, programInfo, hull, swingMatrix, [0, -4.0, 0], 0, [1.7, 0.2, 0.85], projectionMatrix);

    [-1, 1].forEach(function (t) {
        var tilt = t * 0.7;
        p2DrawPart(gl, programInfo, hull, swingMatrix, [t * 2.05, -3.75, 0], tilt, [0.65, 0.2, 0.85], projectionMatrix);

        // rails on top of the bow / stern, on both sides
        [-1, 1].forEach(function (s) {
            p2DrawPart(gl, programInfo, trim, swingMatrix,
                       [t * 2.05 - 0.22 * Math.sin(tilt), -3.75 + 0.22 * Math.cos(tilt), s * 0.85],
                       tilt, [0.65, 0.06, 0.05], projectionMatrix);
        });
    });

    // Rails along the middle of the hull
    [-1, 1].forEach(function (s) {
        p2DrawPart(gl, programInfo, trim, swingMatrix, [0, -3.78, s * 0.85], 0, [1.7, 0.08, 0.05], projectionMatrix);
    });

    // Sail
    p2DrawPart(gl, programInfo, sail, swingMatrix, [0, -2.55, 0], 0, [0.6, 0.5, 0.025], projectionMatrix);
}
