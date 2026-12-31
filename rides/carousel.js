// ########################################### //
// rides/carousel.js
// CD21014 AHMAD LUTFIL HADI: Carousel
//
// Parent 2 / 3 : carousel turntable (platforms, centre pole, support poles, canopy, steps) -> 12 cubes
//                -> spins around its own vertical (Y) axis
// Child 2 / 3  : 4 carousel horses (body, head, saddle, tail)                             -> 16 cubes
//                -> inherit the parent spin, then rock and bob on the poles
// Total        : 28 cubes (matches the group plan)
// ########################################### //

// Control numbering for this page:
//   Project.html keeps the carousel as Parent 3 / Child 3 (1 = helicopter, 2 = boat)
//   funfair.html sets CAROUSEL_SLOT = 2 before loading this file (plan order: Ferris 1, Carousel 2, ...)
var P3_SLOT = (typeof CAROUSEL_SLOT !== "undefined") ? CAROUSEL_SLOT : 3;

var P3_DEG = Math.PI / 180;

// World position of the carousel on the base plate (front-right corner)
var P3_X = 6.0, P3_Y = 0.2, P3_Z = 6.0;


// The 4 support poles / horses are 45 deg apart on a circle of radius 1.3
var P3_R = 1.3;
var P3_SPOTS = [
    { x:  P3_R * Math.SQRT1_2, z:  P3_R * Math.SQRT1_2, angle: -45  },
    { x: -P3_R * Math.SQRT1_2, z:  P3_R * Math.SQRT1_2, angle: -135 },
    { x: -P3_R * Math.SQRT1_2, z: -P3_R * Math.SQRT1_2, angle:  135 },
    { x:  P3_R * Math.SQRT1_2, z: -P3_R * Math.SQRT1_2, angle:  45  }
];

// Build a 6-face RGBA color array for one cube (same format as Project.html)
function p3FaceColors(r, g, b, a) {
    var c = [];
    for (var i = 0; i < 6; ++i) { c.push([r, g, b, a]); }
    return c;
}

// ########################################### //
// PARENT 3 (turntable) TRANSFORMATION & COLOR functions
// ########################################### //

var p3CarouselBool = true, p3CarouselMove = 0, p3CarouselSpeed = 1;
var p3Timer = setInterval(function(){ animateCarouselMoveLoop() }, 10);

function p3StopParent() {
    if (p3CarouselBool == true) { p3CarouselBool = false; }
    else { p3CarouselBool = true; }

    if (p3CarouselBool == true) {
        p3Timer = setInterval(function(){ animateCarouselMoveLoop() }, 10);
        document.getElementById("stopParent" + P3_SLOT).value = "Stop Parent " + P3_SLOT;
    } else {
        clearInterval(p3Timer);
        document.getElementById("stopParent" + P3_SLOT).value = "Start Parent " + P3_SLOT;
    }
}

function animateCarouselMoveLoop() {
    p3CarouselMove = p3CarouselMove + (p3CarouselSpeed * 0.012);
    if (p3CarouselMove > Math.PI * 2) { p3CarouselMove = p3CarouselMove - (Math.PI * 2); }
    main();
}

function p3SpeedParent() {
    p3CarouselSpeed = document.getElementById("speedParent" + P3_SLOT).value;
    document.getElementById("sP" + P3_SLOT + "Label").innerHTML = p3CarouselSpeed;
}

var p3ParentPink = true, p3ParentAlpha = 1.0;

function p3ParentColors() { // pink <-> blue, with alpha from the slider
    var rgb = p3ParentPink ? [0.990, 0, 0.5] : [0, 0, 1];
    return p3FaceColors(rgb[0], rgb[1], rgb[2], p3ParentAlpha);
}

function p3ColorParent() {
    p3ParentPink = !p3ParentPink;
    p3AlphaParent();
}

function p3AlphaParent() {
    p3ParentAlpha = document.getElementById("alphaParent" + P3_SLOT).value / 10;
    document.getElementById("aP" + P3_SLOT + "Label").innerHTML = parseFloat(p3ParentAlpha).toFixed(1);
    main();
}

// ########################################### //
// CHILD 3 (horses) TRANSFORMATION & COLOR functions
// ########################################### //

var p3BobBool = true, p3BobMove = 0, p3BobSpeed = 1;
var p3Timer2 = setInterval(function(){ animateBobMoveLoop() }, 10);

function p3StopChild() {
    if (p3BobBool == true) { p3BobBool = false; }
    else { p3BobBool = true; }

    if (p3BobBool == true) {
        p3Timer2 = setInterval(function(){ animateBobMoveLoop() }, 10);
        document.getElementById("stopChild" + P3_SLOT).value = "Stop Child " + P3_SLOT;
    } else {
        clearInterval(p3Timer2);
        document.getElementById("stopChild" + P3_SLOT).value = "Start Child " + P3_SLOT;
    }
}

function animateBobMoveLoop() {
    p3BobMove = p3BobMove + (p3BobSpeed * 0.05);
    if (p3BobMove > Math.PI * 2) { p3BobMove = p3BobMove - (Math.PI * 2); }
    main();
}


function p3SpeedChild() {
    p3BobSpeed = document.getElementById("speedChild" + P3_SLOT).value;
    document.getElementById("sC" + P3_SLOT + "Label").innerHTML = p3BobSpeed;
}

var p3ChildGold = true;

function p3ChildColors() { // gold <-> white
    var rgb = p3ChildGold ? [1, 0.812, 0] : [0.92, 0.92, 1];
    return p3FaceColors(rgb[0], rgb[1], rgb[2], 1.0);
}

function p3ColorChild() {
    p3ChildGold = !p3ChildGold;
    main();
}

// Expose the page-facing control functions under this page's slot number
// (Project.html: stopParent3..., funfair.html: stopParent2...)
window["stopParent" + P3_SLOT] = p3StopParent;
window["speedParent" + P3_SLOT] = p3SpeedParent;
window["colorParent" + P3_SLOT] = p3ColorParent;
window["alphaParent" + P3_SLOT] = p3AlphaParent;
window["stopChild" + P3_SLOT] = p3StopChild;
window["speedChild" + P3_SLOT] = p3SpeedChild;
window["colorChild" + P3_SLOT] = p3ColorChild;

// ########################################### //
// CAROUSEL DRAWING
// ########################################### //

// Cached GPU buffers (one cube per color state) so we do not rebuild them every frame
var p3Buffers = { parent: null, child: null };

function p3GetBuffers(gl, cubePositions, slot, key, colors) {
    var entry = p3Buffers[slot];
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
    p3Buffers[slot] = { gl: gl, key: key, buffers: buffers };
    return buffers;
}

function p3DrawBox(gl, programInfo, buffers, matrix, projectionMatrix) {
    drawScene(gl, programInfo, buffers, matrix, projectionMatrix);
    gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);
}

function drawCarousel(gl, programInfo, projectionMatrix, rotateX, rotateY, rotateZ, cubePositions) {
    // Parent matrix: mouse-drag rotation + carousel placement + turntable spin
    var baseMatrix = mat4.create();
    mat4.rotateX(baseMatrix, baseMatrix, rotateX);
    mat4.rotateY(baseMatrix, baseMatrix, rotateY);
    mat4.rotateZ(baseMatrix, baseMatrix, rotateZ);
    mat4.translate(baseMatrix, baseMatrix, [P3_X, P3_Y, P3_Z]);
    mat4.rotateY(baseMatrix, baseMatrix, p3CarouselMove);

    // ---------------- PARENT 3: turntable, poles and canopy ----------------
    var parentKey = (p3ParentPink ? "pink" : "blue") + "|" + p3ParentAlpha;
    var parentBuffers = p3GetBuffers(gl, cubePositions, "parent", parentKey, p3ParentColors());
    var m;

    // Lower platform sitting on the base plate
    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 0.15, 0]);
    mat4.scale(m, m, [1.8, 0.15, 1.8]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Upper step platform
    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 0.36, 0]);
    mat4.scale(m, m, [1.5, 0.06, 1.5]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Two entrance steps at the front of the platform
    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 0.12, 1.97]);
    mat4.scale(m, m, [0.7, 0.12, 0.18]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 0.06, 2.28]);
    mat4.scale(m, m, [0.8, 0.06, 0.15]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // Centre pole
    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 1.71, 0]);
    mat4.scale(m, m, [0.14, 1.30, 0.14]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // 4 support poles from the platform up to the canopy
    for (var i = 0; i < P3_SPOTS.length; ++i) {
        m = mat4.clone(baseMatrix);
        mat4.translate(m, m, [P3_SPOTS[i].x, 1.71, P3_SPOTS[i].z]);
        mat4.scale(m, m, [0.05, 1.30, 0.05]);
        p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);
    }

    // Canopy roof (two tiers) + finial
    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 3.12, 0]);
    mat4.scale(m, m, [1.55, 0.15, 1.55]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 3.40, 0]);
    mat4.scale(m, m, [1.0, 0.15, 1.0]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    m = mat4.clone(baseMatrix);
    mat4.translate(m, m, [0, 3.78, 0]);
    mat4.scale(m, m, [0.08, 0.25, 0.08]);
    p3DrawBox(gl, programInfo, parentBuffers, m, projectionMatrix);

    // ---------------- CHILD 3: horses rocking + bobbing on the support poles ----------------
    var childKey = p3ChildGold ? "gold" : "white";
    var childBuffers = p3GetBuffers(gl, cubePositions, "child", childKey, p3ChildColors());

    for (var h = 0; h < P3_SPOTS.length; ++h) {
        var spot = P3_SPOTS[h];
        var phase = h * Math.PI / 2;                 // each horse moves slightly out of phase
        var bobY = Math.sin(p3BobMove + phase) * 0.32;   // up / down
        var rock = Math.sin(p3BobMove + phase) * 0.32;   // nose up / down (~18 deg)

        // Attach the horse to the parent matrix so it orbits with the turntable
        var horseMatrix = mat4.clone(baseMatrix);
        mat4.translate(horseMatrix, horseMatrix, [spot.x, 1.38 + bobY, spot.z]);
        mat4.rotateY(horseMatrix, horseMatrix, spot.angle * P3_DEG);
        mat4.rotateX(horseMatrix, horseMatrix, rock);

        // Body
        m = mat4.clone(horseMatrix);
        mat4.scale(m, m, [0.2, 0.2, 0.46]);
        p3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Head and neck
        m = mat4.clone(horseMatrix);
        mat4.translate(m, m, [0, 0.3, 0.36]);
        mat4.scale(m, m, [0.12, 0.22, 0.15]);
        p3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Saddle
        m = mat4.clone(horseMatrix);
        mat4.translate(m, m, [0, 0.24, -0.02]);
        mat4.scale(m, m, [0.16, 0.07, 0.2]);
        p3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);

        // Tail
        m = mat4.clone(horseMatrix);
        mat4.translate(m, m, [0, 0.08, -0.52]);
        mat4.scale(m, m, [0.05, 0.16, 0.07]);
        p3DrawBox(gl, programInfo, childBuffers, m, projectionMatrix);
    }
}
