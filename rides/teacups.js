// ########################################### //
// rides/teacups.js
// Ride 4: Teacups
//
// Parent 4 : turntable (2 platforms, centre column, cap, 2 entrance steps) -> 6 cubes
//            -> the turntable spins around its own vertical (Y) axis
// Child 4  : 4 teacups (saucer, cup body, handle, lid)                     -> 16 cubes
//            -> inherit the parent spin, then spin on their own axes
// Total    : 22 cubes (matches the group plan)
// ########################################### //

var T4_DEG = Math.PI / 180;

// Front-left corner of the funfair base plate
var T4_X = -6.0, T4_Y = 0.2, T4_Z = 6.0;

// 4 cups sit 45 deg off the axes on a circle of radius 1.8
var T4_R = 1.8;
var T4_SPOTS = [
    { x:  T4_R * Math.SQRT1_2, z:  T4_R * Math.SQRT1_2, angle: -45  },
    { x: -T4_R * Math.SQRT1_2, z:  T4_R * Math.SQRT1_2, angle: -135 },
    { x: -T4_R * Math.SQRT1_2, z: -T4_R * Math.SQRT1_2, angle:  135 },
    { x:  T4_R * Math.SQRT1_2, z: -T4_R * Math.SQRT1_2, angle:  45  }
];

function t4FaceColors(r, g, b, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([r, g, b, a]); }
    return c;
}

// ########################################### //
// PARENT 4 (turntable) TRANSFORMATION & COLOR functions
// ########################################### //

var t4TurnBool = true, t4TurnMove = 0, t4TurnSpeed = 1;
var t4Timer = setInterval(function(){ animateTurnMoveLoop() }, 10);

function stopParent4() {
    if (t4TurnBool == true) { t4TurnBool = false; }
    else { t4TurnBool = true; }

    if (t4TurnBool == true) {
        t4Timer = setInterval(function(){ animateTurnMoveLoop() }, 10);
        document.getElementById("stopParent4").value = "Stop Parent 4";
    } else {
        clearInterval(t4Timer);
        document.getElementById("stopParent4").value = "Start Parent 4";
    }
}

function animateTurnMoveLoop() {
    t4TurnMove = t4TurnMove + (t4TurnSpeed * 0.012);
    if (t4TurnMove > Math.PI * 2) { t4TurnMove = t4TurnMove - (Math.PI * 2); }
    main();
}

function speedParent4() {
    t4TurnSpeed = document.getElementById("speedParent4").value;
    document.getElementById("sP4Label").innerHTML = t4TurnSpeed;
}

var t4ParentTeal = true, t4ParentAlpha = 1.0;

function t4ParentColors() { // teal <-> orange, with alpha from the slider
    var rgb = t4ParentTeal ? [0.05, 0.65, 0.65] : [1, 0.5, 0.05];
    return t4FaceColors(rgb[0], rgb[1], rgb[2], t4ParentAlpha);
}

function colorParent4() {
    t4ParentTeal = !t4ParentTeal;
    alphaParent4();
}

function alphaParent4() {
    t4ParentAlpha = document.getElementById("alphaParent4").value / 10;
    document.getElementById("aP4Label").innerHTML = parseFloat(t4ParentAlpha).toFixed(1);
    main();
}

// ########################################### //
// CHILD 4 (teacups) TRANSFORMATION & COLOR functions
// ########################################### //

var t4CupBool = true, t4CupMove = 0, t4CupSpeed = 1;
var t4Timer2 = setInterval(function(){ animateCupMoveLoop() }, 10);

function stopChild4() {
    if (t4CupBool == true) { t4CupBool = false; }
    else { t4CupBool = true; }

    if (t4CupBool == true) {
        t4Timer2 = setInterval(function(){ animateCupMoveLoop() }, 10);
        document.getElementById("stopChild4").value = "Stop Child 4";
    } else {
        clearInterval(t4Timer2);
        document.getElementById("stopChild4").value = "Start Child 4";
    }
}

function animateCupMoveLoop() {
    t4CupMove = t4CupMove + (t4CupSpeed * 0.05);
    if (t4CupMove > Math.PI * 2) { t4CupMove = t4CupMove - (Math.PI * 2); }
    main();
}

function speedChild4() {
    t4CupSpeed = document.getElementById("speedChild4").value;
    document.getElementById("sC4Label").innerHTML = t4CupSpeed;
}

var t4ChildPink = true;

function t4ChildColors() { // pink <-> lime
    var rgb = t4ChildPink ? [1, 0.4, 0.6] : [0.55, 0.9, 0.2];
    return t4FaceColors(rgb[0], rgb[1], rgb[2], 1.0);
}

function colorChild4() {
    t4ChildPink = !t4ChildPink;
    main();
}

// ########################################### //
// TEACUPS DRAWING
// ########################################### //

var t4Buffers = { parent: null, child: null };

function t4GetBuffers(gl, cubePositions, slot, key, colors) {
    var entry = t4Buffers[slot];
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
    t4Buffers[slot] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

function t4DrawBox(gl, programInfo, buffers, matrix, projectionMatrix) {
    drawScene(gl, programInfo, buffers, matrix, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function drawTeacups(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    // Fixed world placement. The lower deck and entrance steps remain stationary.
    var modelViewMatrix = mat4.create();
    mat4.rotateX(modelViewMatrix, modelViewMatrix, rotateX);
    mat4.rotateY(modelViewMatrix, modelViewMatrix, rotateY);
    mat4.rotateZ(modelViewMatrix, modelViewMatrix, rotateZ);
    mat4.translate(modelViewMatrix, modelViewMatrix, [T4_X, T4_Y, T4_Z]);

    // The upper turntable, centre column and cups rotate as one parent assembly.
    // Clone the root matrix, just like the lecturer clones modelViewMatrix for a child.
    var teacupMatrix = mat4.clone(modelViewMatrix);
    mat4.rotateY(teacupMatrix, teacupMatrix, t4TurnMove);

    var parentKey = (t4ParentTeal ? "teal" : "orange") + "|" + t4ParentAlpha;
    var parentBuffers = t4GetBuffers(gl, cubePositions, "parent", parentKey, t4ParentColors());
    var m;

    // ---------------- PARENT 4: spinning turntable ----------------
    // FIXED platform: stays still while the upper turntable rotates above it.
    m = mat4.clone(modelViewMatrix);
    mat4.translate(m, m, [0, 0.1, 0]);
    mat4.scale(m, m, [3.0, 0.1, 3.0]);
    t4DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // MOVING platform: this upper deck rotates independently above the fixed deck.
    m = mat4.clone(teacupMatrix);
    mat4.translate(m, m, [0, 0.30, 0]);
    mat4.scale(m, m, [2.6, 0.06, 2.6]);
    t4DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Centre column
    m = mat4.clone(teacupMatrix);
    mat4.translate(m, m, [0, 1.05, 0]);
    mat4.scale(m, m, [0.28, 0.75, 0.28]);
    t4DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Column cap
    m = mat4.clone(teacupMatrix);
    mat4.translate(m, m, [0, 1.86, 0]);
    mat4.scale(m, m, [0.55, 0.12, 0.55]);
    t4DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Entrances steps at the front of the platform
    m = mat4.clone(modelViewMatrix);
    mat4.translate(m, m, [0, 0.13, 3.35]);
    mat4.scale(m, m, [0.8, 0.13, 0.2]);
    t4DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    m = mat4.clone(modelViewMatrix);
    mat4.translate(m, m, [0, 0.06, 3.68]);
    mat4.scale(m, m, [0.9, 0.06, 0.16]);
    t4DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // ---------------- CHILD 4: cups orbiting + spinning on their own axes ----------------
    var childKey = t4ChildPink ? "pink" : "lime";
    var childBuffers = t4GetBuffers(gl, cubePositions, "child", childKey, t4ChildColors());

    for (var c = 0; c < T4_SPOTS.length; ++c) {
        var spot = T4_SPOTS[c];
        var cupMatrix = mat4.clone(teacupMatrix);
        mat4.translate(cupMatrix, cupMatrix, [spot.x, 0.36, spot.z]);
        mat4.rotateY(cupMatrix, cupMatrix, spot.angle * T4_DEG + t4CupMove);

        // Saucer
        m = mat4.clone(cupMatrix);
        mat4.translate(m, m, [0, 0.03, 0]);
        mat4.scale(m, m, [0.48, 0.03, 0.48]);
        t4DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Cup body
        m = mat4.clone(cupMatrix);
        mat4.translate(m, m, [0, 0.3, 0]);
        mat4.scale(m, m, [0.33, 0.27, 0.33]);
        t4DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Handle on the side
        m = mat4.clone(cupMatrix);
        mat4.translate(m, m, [0.38, 0.32, 0]);
        mat4.scale(m, m, [0.11, 0.13, 0.06]);
        t4DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Lid / rim
        m = mat4.clone(cupMatrix);
        mat4.translate(m, m, [0, 0.58, 0]);
        mat4.scale(m, m, [0.36, 0.04, 0.36]);
        t4DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);
    }
}
