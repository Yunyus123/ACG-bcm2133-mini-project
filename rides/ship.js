// ########################################### //
// rides/ship.js
// Ride 3: Pirate ship
//
// Parent 3 : gantry + swinging ship                                 -> 9 cubes
//            (2 legs, 1 crossbar, 2 hanger braces, hull, bow, stern, mast)
//            -> the ship swings like a pendulum around the crossbar pivot
// Child 3  : flag assembly on top of the mast                      -> 4 cubes
//            (flag cloth, flag tip, cap, pennant)
//            -> inherits the ship swing and spins around the mast
// Total    : 13 cubes (matches the group plan)
// ########################################### //

var S3_DEG = Math.PI / 180;

// World position on the funfair base plate (left side)
var S3_X = 6.0, S3_Y = 0.2, S3_Z = -6.0;

// Dimensions (local, measured from the ground point under the gantry)
var S3_LEG_X = 3.5;     // legs stand this far left / right
var S3_PIVOT_Y = 5.0;   // crossbar height = swing pivot
var S3_SWING_MAX = 0.55; // maximum swing angle in radians (~31 deg)

function s3FaceColors(r, g, b, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([r, g, b, a]); }
    return c;
}

// ########################################### //
// PARENT 3 (swinging ship) TRANSFORMATION & COLOR functions
// ########################################### //

var s3ShipBool = true, s3ShipMove = 0, s3ShipSpeed = 1;
var s3Timer = setInterval(function(){ animateShipMoveLoop() }, 10);

function stopParent3() {
    if (s3ShipBool == true) { s3ShipBool = false; }
    else { s3ShipBool = true; }

    if (s3ShipBool == true) {
        s3Timer = setInterval(function(){ animateShipMoveLoop() }, 10);
        document.getElementById("stopParent3").value = "Stop Parent 3";
    } else {
        clearInterval(s3Timer);
        document.getElementById("stopParent3").value = "Start Parent 3";
    }
}

function animateShipMoveLoop() {
    s3ShipMove = s3ShipMove + (s3ShipSpeed * 0.035);
    if (s3ShipMove > Math.PI * 2) { s3ShipMove = s3ShipMove - (Math.PI * 2); }
    main();
}

function speedParent3() {
    s3ShipSpeed = document.getElementById("speedParent3").value;
    document.getElementById("sP3Label").innerHTML = s3ShipSpeed;
}

var s3ParentBrown = true, s3ParentAlpha = 1.0;

function s3ParentColors() { // wood brown <-> teal, with alpha from the slider
    var rgb = s3ParentBrown ? [0.62, 0.36, 0.12] : [0.05, 0.55, 0.55];
    return s3FaceColors(rgb[0], rgb[1], rgb[2], s3ParentAlpha);
}

function colorParent3() {
    s3ParentBrown = !s3ParentBrown;
    alphaParent3();
}

function alphaParent3() {
    s3ParentAlpha = document.getElementById("alphaParent3").value / 10;
    document.getElementById("aP3Label").innerHTML = parseFloat(s3ParentAlpha).toFixed(1);
    main();
}

// ########################################### //
// CHILD 3 (flag) TRANSFORMATION & COLOR functions
// ########################################### //

var s3FlagBool = true, s3FlagMove = 0, s3FlagSpeed = 1;
var s3Timer2 = setInterval(function(){ animateFlagSpinLoop() }, 10);

function stopChild3() {
    if (s3FlagBool == true) { s3FlagBool = false; }
    else { s3FlagBool = true; }

    if (s3FlagBool == true) {
        s3Timer2 = setInterval(function(){ animateFlagSpinLoop() }, 10);
        document.getElementById("stopChild3").value = "Stop Child 3";
    } else {
        clearInterval(s3Timer2);
        document.getElementById("stopChild3").value = "Start Child 3";
    }
}

function animateFlagSpinLoop() {
    s3FlagMove = s3FlagMove + (s3FlagSpeed * 0.06);
    if (s3FlagMove > Math.PI * 2) { s3FlagMove = s3FlagMove - (Math.PI * 2); }
    main();
}

function speedChild3() {
    s3FlagSpeed = document.getElementById("speedChild3").value;
    document.getElementById("sC3Label").innerHTML = s3FlagSpeed;
}

var s3FlagBlack = true;

function s3FlagColors() { // black <-> red
    var rgb = s3FlagBlack ? [0.03, 0.03, 0.04] : [0.8, 0.02, 0.02];
    return s3FaceColors(rgb[0], rgb[1], rgb[2], 1.0);
}

function colorChild3() {
    s3FlagBlack = !s3FlagBlack;
    main();
}

// ########################################### //
// PIRATE SHIP DRAWING
// ########################################### //

var s3Buffers = { parent: null, child: null };

function s3GetBuffers(gl, cubePositions, slot, key, colors) {
    var entry = s3Buffers[slot];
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
    s3Buffers[slot] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

function s3DrawBox(gl, programInfo, buffers, matrix, projectionMatrix) {
    drawScene(gl, programInfo, buffers, matrix, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function drawShip(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    // World placement: mouse-drag rotation + position on the plate
    var baseMatrix = mat4.create();
    mat4.rotateX(baseMatrix, baseMatrix, rotateX);
    mat4.rotateY(baseMatrix, baseMatrix, rotateY);
    mat4.rotateZ(baseMatrix, baseMatrix, rotateZ);
    mat4.translate(baseMatrix, baseMatrix, [S3_X, S3_Y, S3_Z]);

    var parentKey = (s3ParentBrown ? "brown" : "teal") + "|" + s3ParentAlpha;
    var parentBuffers = s3GetBuffers(gl, cubePositions, "parent", parentKey, s3ParentColors());
    var m;

    // ---------------- PARENT 3: static gantry ----------------
    // Left and right legs
    for (var side = -1; side <= 1; side += 2) {
        m = mat4.clone(baseMatrix);
        mat4.translate(m, m, [side * S3_LEG_X, S3_PIVOT_Y / 2, 0]);
        mat4.scale(m, m, [0.16, S3_PIVOT_Y / 2, 0.16]);
        s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);
    }

    // Top crossbar
    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, S3_PIVOT_Y, 0]);
    mat4.scale(m, m, [S3_LEG_X, 0.16, 0.16]);
    s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // ---------------- PARENT 3: swinging assembly (pivot at crossbar centre) ----------------
    var swing = Math.sin(s3ShipMove) * S3_SWING_MAX;

    var swingMatrix = mat4.clone(baseMatrix);
    mat4.translate(swingMatrix, swingMatrix, [0, S3_PIVOT_Y, 0]);
    mat4.rotateZ(swingMatrix, swingMatrix, swing);

    // Hanger braces from the pivot bar down to the hull
    for (var b = -1; b <= 1; b += 2) {
        m = mat4.clone(swingMatrix);
        mat4.translate(m, m, [b * 1.3, -0.775, 0]);
        mat4.scale(m, m, [0.1, 0.775, 0.1]);
        s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);
    }

    // Hull
    m = mat4.clone(swingMatrix);
    mat4.translate(m, m, [0, -2.0, 0]);
    mat4.scale(m, m, [2.1, 0.45, 0.7]);
    s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Bow (right end, tilted up)
    m = mat4.clone(swingMatrix);
    mat4.translate(m, m, [2.2, -1.82, 0]);
    mat4.rotateZ(m, m, 0.3);
    mat4.scale(m, m, [0.55, 0.35, 0.65]);
    s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Stern (left end, tilted up, a bit taller)
    m = mat4.clone(swingMatrix);
    mat4.translate(m, m, [-2.2, -1.82, 0]);
    mat4.rotateZ(m, m, -0.3);
    mat4.scale(m, m, [0.5, 0.4, 0.65]);
    s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Mast
    m = mat4.clone(swingMatrix);
    mat4.translate(m, m, [0, -0.5, 0]);
    mat4.scale(m, m, [0.09, 1.05, 0.09]);
    s3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // ---------------- CHILD 3: flag spinning around the mast ----------------
    var childKey = s3FlagBlack ? "black" : "red";
    var childBuffers = s3GetBuffers(gl, cubePositions, "child", childKey, s3FlagColors());

    var flagMatrix = mat4.clone(swingMatrix);
    mat4.translate(flagMatrix, flagMatrix, [0, 0.28, 0]);
    mat4.rotateY(flagMatrix, flagMatrix, s3FlagMove);

    // Flag cloth (sticking out to the right of the mast)
    m = mat4.clone(flagMatrix);
    mat4.translate(m, m, [0.34, 0.05, 0]);
    mat4.scale(m, m, [0.36, 0.26, 0.07]);
    s3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

    // Ragged flag tip
    m = mat4.clone(flagMatrix);
    mat4.translate(m, m, [0.68, 0.12, 0]);
    mat4.scale(m, m, [0.15, 0.15, 0.06]);
    s3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

    // Mast cap
    m = mat4.clone(flagMatrix);
    mat4.translate(m, m, [0, 0.36, 0]);
    mat4.scale(m, m, [0.13, 0.13, 0.13]);
    s3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

    // Pennant on the other side
    m = mat4.clone(flagMatrix);
    mat4.translate(m, m, [-0.28, -0.08, 0]);
    mat4.scale(m, m, [0.28, 0.17, 0.06]);
    s3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);
}
