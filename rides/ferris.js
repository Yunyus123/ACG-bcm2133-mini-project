// ########################################### //
// rides/ferris.js
// Ride 1: Ferris wheel
//
// Parent 1 : support legs + spinning wheel (hub, 12 rim cubes, 8 spokes) -> 25 cubes
//            -> the wheel rotates around its hub
// Child 1  : 6 cabins hanging from the rim (hanger + cabin)          -> 12 cubes
//            -> inherit the wheel spin, stay upright and swing like pendulums
// Total    : 37 cubes (matches the group plan)
// ########################################### //

var F1_DEG = Math.PI / 180;

// World position on the funfair base plate
var F1_X = -6.0, F1_Y = 0.2, F1_Z = -6.0;

// Ferris wheel dimensions (local, measured from the ground point)
var F1_HUB = 4.85;      // hub height
var F1_R = 3.3;         // rim radius
var F1_LEG_X = 1.7;     // each leg reaches this far out on the ground
var F1_CABINS = 6;      // number of cabins around the rim

function f1FaceColors(r, g, b, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([r, g, b, a]); }
    return c;
}

// ########################################### //
// PARENT 1 (wheel) TRANSFORMATION & COLOR functions
// ########################################### //

var f1WheelBool = true, f1WheelMove = 0, f1WheelSpeed = 1;
var f1Timer = setInterval(function(){ animateWheelMoveLoop() }, 10);

function stopParent1() {
    if (f1WheelBool == true) { f1WheelBool = false; }
    else { f1WheelBool = true; }

    if (f1WheelBool == true) {
        f1Timer = setInterval(function(){ animateWheelMoveLoop() }, 10);
        document.getElementById("stopParent1").value = "Stop Parent 1";
    } else {
        clearInterval(f1Timer);
        document.getElementById("stopParent1").value = "Start Parent 1";
    }
}

function animateWheelMoveLoop() {
    f1WheelMove = f1WheelMove + (f1WheelSpeed * 0.01);
    if (f1WheelMove > Math.PI * 2) { f1WheelMove = f1WheelMove - (Math.PI * 2); }
    main();
}

function speedParent1() {
    f1WheelSpeed = document.getElementById("speedParent1").value;
    document.getElementById("sP1Label").innerHTML = f1WheelSpeed;
}

var f1ParentRed = true, f1ParentAlpha = 1.0;

function f1ParentColors() { // red <-> blue, with alpha from the slider
    var rgb = f1ParentRed ? [0.9, 0.12, 0.12] : [0.1, 0.35, 0.9];
    return f1FaceColors(rgb[0], rgb[1], rgb[2], f1ParentAlpha);
}

function colorParent1() {
    f1ParentRed = !f1ParentRed;
    alphaParent1();
}

function alphaParent1() {
    f1ParentAlpha = document.getElementById("alphaParent1").value / 10;
    document.getElementById("aP1Label").innerHTML = parseFloat(f1ParentAlpha).toFixed(1);
    main();
}

// ########################################### //
// CHILD 1 (cabins) TRANSFORMATION & COLOR functions
// ########################################### //

var f1SwingBool = true, f1SwingMove = 0, f1SwingSpeed = 1;
var f1Timer2 = setInterval(function(){ animateSwingMoveLoop() }, 10);

function stopChild1() {
    if (f1SwingBool == true) { f1SwingBool = false; }
    else { f1SwingBool = true; }

    if (f1SwingBool == true) {
        f1Timer2 = setInterval(function(){ animateSwingMoveLoop() }, 10);
        document.getElementById("stopChild1").value = "Stop Child 1";
    } else {
        clearInterval(f1Timer2);
        document.getElementById("stopChild1").value = "Start Child 1";
    }
}

function animateSwingMoveLoop() {
    f1SwingMove = f1SwingMove + (f1SwingSpeed * 0.05);
    if (f1SwingMove > Math.PI * 2) { f1SwingMove = f1SwingMove - (Math.PI * 2); }
    main();
}

function speedChild1() {
    f1SwingSpeed = document.getElementById("speedChild1").value;
    document.getElementById("sC1Label").innerHTML = f1SwingSpeed;
}

var f1ChildYellow = true;

function f1ChildColors() { // yellow <-> green
    var rgb = f1ChildYellow ? [1, 0.85, 0.1] : [0.2, 0.8, 0.35];
    return f1FaceColors(rgb[0], rgb[1], rgb[2], 1.0);
}

function colorChild1() {
    f1ChildYellow = !f1ChildYellow;
    main();
}

// ########################################### //
// FERRIS WHEEL DRAWING
// ########################################### //

var f1Buffers = { parent: null, child: null };

function f1GetBuffers(gl, cubePositions, slot, key, colors) {
    var entry = f1Buffers[slot];
    if (entry && entry.gl === gl && entry.key === key) {
        return entry.buffers;
    }
    if (entry && entry.gl === gl) {
        gl.deleteBuffer(entry.buffers.position);
        gl.deleteBuffer(entry.buffers.normal);
        gl.deleteBuffer(entry.buffers.color);
        gl.deleteBuffer(entry.buffers.indices);
    }
    var buffers = initBuffers(gl, cubePositions, colors);
    f1Buffers[slot] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

function f1DrawBox(gl, programInfo, buffers, matrix, projectionMatrix) {
    drawScene(gl, programInfo, buffers, matrix, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function drawFerris(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    // World placement: mouse-drag rotation + position on the plate
    var baseMatrix = mat4.create();
    mat4.rotateX(baseMatrix, baseMatrix, rotateX);
    mat4.rotateY(baseMatrix, baseMatrix, rotateY);
    mat4.rotateZ(baseMatrix, baseMatrix, rotateZ);
    mat4.translate(baseMatrix, baseMatrix, [F1_X, F1_Y, F1_Z]);

    var parentKey = (f1ParentRed ? "red" : "blue") + "|" + f1ParentAlpha;
    var parentBuffers = f1GetBuffers(gl, cubePositions, "parent", parentKey, f1ParentColors());
    var m;

    // ---------------- PARENT 1: support legs (static) ----------------
    var legHalf = Math.sqrt(F1_LEG_X * F1_LEG_X + F1_HUB * F1_HUB) / 2;
    var legAngle = Math.atan2(F1_LEG_X, F1_HUB);

    for (var s = -1; s <= 1; s += 2) {              // back (-z) and front (+z) frame
        for (var side = -1; side <= 1; side += 2) { // left and right leg
            m = mat4.clone(baseMatrix);
            mat4.translate(m, m, [side * F1_LEG_X / 2, F1_HUB / 2, s * 0.42]);
            mat4.rotateZ(m, m, side * legAngle);
            mat4.scale(m, m, [0.16, legHalf, 0.16]);
            f1DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);
        }
    }

    // ---------------- PARENT 1: spinning wheel ----------------
    var wheelMatrix = mat4.clone(baseMatrix);
    mat4.translate(wheelMatrix, wheelMatrix, [0, F1_HUB, 0]);
    mat4.rotateZ(wheelMatrix, wheelMatrix, f1WheelMove);

    // Hub
    m = mat4.clone(wheelMatrix);
    mat4.scale(m, m, [0.55, 0.55, 0.62]);
    f1DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Rim: 12 cubes around the circle
    for (var i = 0; i < 12; ++i) {
        var a = i * (Math.PI * 2 / 12);
        m = mat4.clone(wheelMatrix);
        mat4.rotateZ(m, m, a);
        mat4.translate(m, m, [0, F1_R, 0]);
        mat4.scale(m, m, [0.16, 0.95, 0.26]);
        f1DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);
    }

    // Spokes: 8 cubes from hub to rim
    for (var j = 0; j < 8; ++j) {
        var sa = j * (Math.PI * 2 / 8);
        m = mat4.clone(wheelMatrix);
        mat4.rotateZ(m, m, sa);
        mat4.translate(m, m, [0, F1_R / 2, 0]);
        mat4.scale(m, m, [0.11, F1_R / 2, 0.11]);
        f1DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);
    }

    // ---------------- CHILD 1: cabins orbiting + swinging ----------------
    var childKey = f1ChildYellow ? "yellow" : "green";
    var childBuffers = f1GetBuffers(gl, cubePositions, "child", childKey, f1ChildColors());

    for (var c = 0; c < F1_CABINS; ++c) {
        // Angle around the hub after the parent spin
        var phi = (c * (Math.PI * 2 / F1_CABINS)) + f1WheelMove;
        var px = F1_R * Math.cos(phi);
        var py = F1_HUB + F1_R * Math.sin(phi);

        // Pendulum swing; each cabin a little out of phase
        var swing = Math.sin(f1SwingMove + c * 0.9) * 0.38;

        // Cabin pivot = point on the rim (inherits the wheel spin)
        var cabinMatrix = mat4.clone(baseMatrix);
        mat4.translate(cabinMatrix, cabinMatrix, [px, py, 0]);
        mat4.rotateZ(cabinMatrix, cabinMatrix, swing);

        // Hanger
        m = mat4.clone(cabinMatrix);
        mat4.translate(m, m, [0, -0.35, 0]);
        mat4.scale(m, m, [0.08, 0.35, 0.08]);
        f1DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Cabin body
        m = mat4.clone(cabinMatrix);
        mat4.translate(m, m, [0, -0.98, 0]);
        mat4.scale(m, m, [0.46, 0.32, 0.42]);
        f1DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);
    }
}
