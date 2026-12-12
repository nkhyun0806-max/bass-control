
// =====================================
// 1. FIREBASE 설정
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyBwB7ulOyDYwbJiTRHFT2XJ0NCrGXWwJNI",
  authDomain: "bass-8df6d.firebaseapp.com",
  databaseURL: "https://bass-8df6d-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "bass-8df6d",
  storageBucket: "bass-8df6d.firebasestorage.app",
  messagingSenderId: "112124006654",
  appId: "1:112124006654:web:d44a6052dd70ccb18455af"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let controllerRef;


// =====================================
// 2. 컨트롤러 변수
// =====================================

let cnv;

let strings = [];

let colors = [
  [255, 130, 160],
  [255, 190, 125],
  [255, 225, 145],
  [110, 230, 205],
  [110, 175, 255]
];

let dragging = false;
let lastX = 0;
let lastY = 0;
let lastTime = 0;

let speed = 0;
let direction = 0;
let activeString = -1;

let firebaseConnected = false;
let lastSendTime = 0;


// =====================================
// 3. SETUP
// =====================================

function setup() {

  cnv = createCanvas(windowWidth, windowHeight);

  pixelDensity(1);

  cnv.elt.style.touchAction = "none";

  for (let i = 0; i < 5; i++) {
    strings.push({
      offset: 0,
      velocity: 0,
      energy: 0,
      wave: 0
    });
  }

  // Firebase 데이터 저장 위치
  controllerRef = db.ref("controller");

  // Firebase 연결 상태 확인
  db.ref(".info/connected").on("value", (snap) => {

    firebaseConnected = snap.val() === true;

    console.log(
      firebaseConnected
        ? "FIREBASE CONNECTED"
        : "FIREBASE DISCONNECTED"
    );

  });

}


// =====================================
// 4. FIREBASE 데이터 전송
// =====================================

function sendControllerData(force = false) {

  if (!firebaseConnected) return;

  let now = millis();

  // 너무 잦은 전송 방지
  if (!force && now - lastSendTime < 40) {
    return;
  }

  lastSendTime = now;

  let data = {

    speed: speed,

    direction: direction,

    string: activeString,

    energy: speed,

    active: dragging,

    updatedAt: Date.now()

  };

  controllerRef.update(data).catch((error) => {
    console.error("Firebase 전송 오류:", error);
  });

}


// =====================================
// 5. DRAW
// =====================================

function draw() {

  background(7, 9, 18);

  drawBackground();

  drawTitle();

  updateStrings();

  drawStrings();

  drawInformation();

}


// =====================================
// 6. 배경
// =====================================

function drawBackground() {

  noStroke();

  for (let i = 0; i < 45; i++) {

    let x = (i * 137.5) % width;
    let y = (i * 89.3) % height;

    fill(160, 180, 220, 35);

    circle(x, y, 1.5);

  }

}


// =====================================
// 7. 제목
// =====================================

function drawTitle() {

  textAlign(CENTER, CENTER);

  fill(230);

  textSize(15);

  textStyle(BOLD);

  text("STRING CONTROLLER", width / 2, height * 0.11);

  fill(110);

  textSize(10);

  textStyle(NORMAL);

  text("TOUCH / SWIPE / PLAY", width / 2, height * 0.15);

  stroke(70, 80, 110, 70);

  line(
    width * 0.08,
    height * 0.19,
    width * 0.92,
    height * 0.19
  );

}


// =====================================
// 8. 기타줄 위치
// =====================================

function getStringY(i) {

  return height * 0.30 + i * height * 0.105;

}


// =====================================
// 9. 기타줄 움직임
// =====================================

function updateStrings() {

  for (let i = 0; i < 5; i++) {

    let s = strings[i];

    s.velocity += -s.offset * 0.13;

    s.velocity *= 0.88;

    s.offset += s.velocity;

    s.energy *= 0.94;

    s.wave += 0.08 + s.energy * 0.08;

  }

}


// =====================================
// 10. 기타줄 그리기
// =====================================

function drawStrings() {

  for (let i = 0; i < 5; i++) {

    let s = strings[i];

    let c = colors[i];

    let y = getStringY(i);

    let glow = s.energy;

    let selected = activeString === i && dragging;

    noStroke();

    fill(c[0], c[1], c[2], 180);

    textAlign(RIGHT, CENTER);

    textSize(11);

    text("0" + (i + 1), width * 0.065, y);

    drawingContext.shadowBlur = 12 + glow * 18;

    drawingContext.shadowColor =
      `rgb(${c[0]},${c[1]},${c[2]})`;

    stroke(c[0], c[1], c[2], 100 + glow * 100);

    strokeWeight(selected ? 2.5 : 1.5);

    noFill();

    let previousX = width * 0.09;

    let previousY = y;

    for (
      let x = width * 0.09 + 8;
      x <= width * 0.92;
      x += 8
    ) {

      let distance = abs(x - width * 0.5);

      let wave =
        sin(x * 0.018 + s.wave) *
        s.offset *
        exp(-distance / width);

      let currentY = y + wave;

      line(previousX, previousY, x, currentY);

      previousX = x;

      previousY = currentY;

    }

    drawingContext.shadowBlur = 0;

    noStroke();

    fill(c[0], c[1], c[2], 40 + glow * 120);

    circle(width * 0.5, y, 5 + glow * 8);

  }

}


// =====================================
// 11. 하단 정보
// =====================================

function drawInformation() {

  textAlign(CENTER, CENTER);

  fill(150);

  textSize(11);

  text(
    "SWIPE TO ACTIVATE STRINGS",
    width / 2,
    height * 0.86
  );

  fill(220);

  textSize(12);

  text("SPEED", width / 2, height * 0.91);

  noStroke();

  fill(100);

  rect(
    width * 0.3,
    height * 0.94,
    width * 0.4,
    3,
    3
  );

  fill(120, 210, 255);

  rect(
    width * 0.3,
    height * 0.94,
    width * 0.4 * speed,
    3,
    3
  );

  // Firebase 연결 표시

  fill(
    firebaseConnected
      ? color(100, 255, 180)
      : color(255, 100, 100)
  );

  circle(width * 0.39, height * 0.975, 6);

  fill(160);

  textSize(10);

  textAlign(LEFT, CENTER);

  text(
    firebaseConnected ? "FIREBASE CONNECTED" : "CONNECTING...",
    width * 0.42,
    height * 0.975
  );

}


// =====================================
// 12. 가장 가까운 기타줄 찾기
// =====================================

function findClosestString(y) {

  let closest = 0;

  let minDistance = Infinity;

  for (let i = 0; i < 5; i++) {

    let d = abs(y - getStringY(i));

    if (d < minDistance) {

      minDistance = d;

      closest = i;

    }

  }

  return closest;

}


// =====================================
// 13. 손가락 시작
// =====================================

function startInteraction(x, y) {

  dragging = true;

  lastX = x;

  lastY = y;

  lastTime = millis();

  speed = 0;

  direction = 0;

  activeString = findClosestString(y);

  sendControllerData(true);

}


// =====================================
// 14. 손가락 이동
// =====================================

function moveInteraction(x, y) {

  if (!dragging) return;

  let now = millis();

  let dt = max(now - lastTime, 1);

  let dx = x - lastX;

  let dy = y - lastY;

  let velocity = dist(0, 0, dx, dy) / dt;

  speed = constrain(velocity / 1.5, 0, 1);

  // 이동 방향
  direction = dy >= 0 ? 1 : -1;

  activeString = findClosestString(y);

  let s = strings[activeString];

  s.velocity +=
    constrain(dy * 0.08 + dx * 0.04, -12, 12)
    * (0.5 + speed * 2);

  s.energy = max(s.energy, speed);

  lastX = x;

  lastY = y;

  lastTime = now;

  // Firebase 전송
  sendControllerData();

}


// =====================================
// 15. 손가락 종료
// =====================================

function endInteraction() {

  dragging = false;

  activeString = -1;

  speed = 0;

  // 멈춤 상태 Firebase 전송
  sendControllerData(true);

}


// =====================================
// 16. 마우스 입력
// =====================================

function mousePressed() {

  startInteraction(mouseX, mouseY);

  return false;

}

function mouseDragged() {

  moveInteraction(mouseX, mouseY);

  return false;

}

function mouseReleased() {

  endInteraction();

  return false;

}


// =====================================
// 17. 모바일 터치 입력
// =====================================

function touchStarted() {

  if (touches.length > 0) {

    startInteraction(
      touches[0].x,
      touches[0].y
    );

  }

  return false;

}

function touchMoved() {

  if (touches.length > 0) {

    moveInteraction(
      touches[0].x,
      touches[0].y
    );

  }

  return false;

}

function touchEnded() {

  endInteraction();

  return false;

}


// =====================================
// 18. 화면 크기 변경
// =====================================

function windowResized() {

  resizeCanvas(windowWidth, windowHeight);

}
