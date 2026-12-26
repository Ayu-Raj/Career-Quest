const canvas = document.querySelector('#world');
const context = canvas.getContext('2d');
const roomName = document.querySelector('#current-room');
const interaction = document.querySelector('#interact');
const dialog = document.querySelector('#room-dialog');
const dialogContent = document.querySelector('#dialog-content');
const roomButtons = [...document.querySelectorAll('[data-room]')];
const rooms = [
  { name: 'The Lobby', subtitle: 'A LITTLE ABOUT ME', color: '#b8cdbb', accent: '#6f9986' },
  { name: 'The Workshop', subtitle: 'EXPERIENCE & IMPACT', color: '#ebc1a8', accent: '#ca806c' },
  { name: 'The AI Lab', subtitle: 'INTELLIGENCE IN PRACTICE', color: '#a9c5c6', accent: '#608f91' },
  { name: 'The Library', subtitle: 'SKILLS & EDUCATION', color: '#e5c98d', accent: '#c69a5e' }
];
const roomWidth = 700;
const worldWidth = roomWidth * rooms.length;
const player = { x: 225, direction: 1, moving: false };
const keys = new Set();
let touchDirection = 0;
let targetX = null;
let camera = 0;
let lastTime = 0;
let currentRoom = -1;
let nearDiscovery = false;

function rectangle(x, y, width, height, color) {
  context.fillStyle = color;
  context.fillRect(x, y, width, height);
}

function circle(x, y, radius, color) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

function label(text, x, y, size, color, font = 'Space Mono') {
  context.fillStyle = color;
  context.font = `${size}px "${font}", monospace`;
  context.fillText(text, x, y);
}

function line(x1, y1, x2, y2, color, width = 2) {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
}

function windowFrame(x, y, width, height) {
  rectangle(x, y, width, height, '#536d65');
  rectangle(x + 6, y + 6, width - 12, height - 12, '#d5e6d9');
  rectangle(x + 10, y + height * .53, width - 20, height * .35, '#a3c5b6');
  for (let index = 0; index < 5; index++) {
    const buildingX = x + 12 + index * (width - 24) / 5;
    const buildingHeight = 18 + (index % 3) * 13;
    rectangle(buildingX, y + height - 12 - buildingHeight, (width - 24) / 5 - 3, buildingHeight, index % 2 ? '#94b4a9' : '#82a99c');
  }
  rectangle(x + width / 2 - 3, y + 5, 6, height - 10, '#536d65');
  rectangle(x + 5, y + height / 2 - 3, width - 10, 6, '#536d65');
  rectangle(x - 7, y + height, width + 14, 8, '#536d65');
}

function plant(x, y, scale = 1) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  rectangle(-16, -24, 32, 24, '#bc775c');
  rectangle(-19, -29, 38, 7, '#d49771');
  line(0, -28, 0, -77, '#557b5b', 4);
  for (let index = 0; index < 5; index++) {
    const side = index % 2 ? 1 : -1;
    context.fillStyle = index % 2 ? '#658e6b' : '#739e76';
    context.beginPath();
    context.ellipse(side * 13, -39 - index * 8, 8, 18, side * .8, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function lamp(x, y) {
  line(x, y, x, y + 65, '#5e5a4d', 3);
  context.fillStyle = '#e9c77f';
  context.beginPath();
  context.moveTo(x - 26, y + 75);
  context.lineTo(x - 16, y + 54);
  context.lineTo(x + 16, y + 54);
  context.lineTo(x + 26, y + 75);
  context.closePath();
  context.fill();
  circle(x, y + 75, 4, '#fff0bd');
}

function books(x, y, count, height = 58) {
  const colors = ['#d98d70', '#e3bd78', '#648e80', '#e9d8b7', '#b77663'];
  for (let index = 0; index < count; index++) {
    const bookHeight = height - (index % 3) * 8;
    rectangle(x + index * 16, y - bookHeight, 13, bookHeight, colors[index % colors.length]);
    rectangle(x + index * 16 + 3, y - bookHeight + 8, 7, 2, '#f4e3bf');
  }
}

function desk(x, y, width = 180) {
  rectangle(x, y, width, 12, '#8a604d');
  rectangle(x + 12, y + 12, 9, 70, '#765443');
  rectangle(x + width - 21, y + 12, 9, 70, '#765443');
}

function monitor(x, y, screen = '#486e69') {
  rectangle(x, y, 92, 63, '#405750');
  rectangle(x + 5, y + 5, 82, 50, screen);
  rectangle(x + 39, y + 63, 14, 13, '#405750');
  rectangle(x + 25, y + 74, 42, 5, '#405750');
  for (let index = 0; index < 4; index++) rectangle(x + 14, y + 15 + index * 8, 20 + (index % 3) * 12, 3, index % 2 ? '#aed7bc' : '#e5bd7c');
}

function drawLobby() {
  windowFrame(55, 165, 125, 155);
  rectangle(224, 188, 180, 110, '#59786a');
  rectangle(232, 196, 164, 94, '#dce4cd');
  label('HELLO, WORLD.', 250, 233, 14, '#6d8d79');
  label('I\'M AYUSH.', 250, 260, 20, '#42665a', 'Space Grotesk');
  rectangle(448, 235, 155, 94, '#83a68e');
  rectangle(458, 245, 135, 74, '#b8d0b4');
  circle(522, 281, 25, '#e8c97f');
  plant(630, 510, 1.15);
  rectangle(70, 446, 170, 52, '#c48770');
  rectangle(80, 421, 150, 43, '#dca38b');
  rectangle(76, 459, 20, 38, '#b77b64');
  rectangle(214, 459, 20, 38, '#b77b64');
  rectangle(102, 489, 106, 8, '#825e4c');
  rectangle(135, 458, 42, 12, '#f0d7b6');
}

function drawWorkshop() {
  windowFrame(45, 170, 135, 155);
  rectangle(235, 194, 165, 8, '#87604d');
  books(250, 194, 8, 56);
  rectangle(490, 180, 135, 115, '#a76f5a');
  rectangle(498, 188, 119, 99, '#f1d4b8');
  label('BUILD', 512, 225, 15, '#a76f5a');
  label('TEST', 512, 249, 15, '#a76f5a');
  label('SHIP', 512, 273, 15, '#a76f5a');
  desk(260, 418, 220);
  monitor(300, 341);
  rectangle(414, 394, 42, 20, '#d8b893');
  rectangle(420, 388, 30, 7, '#f3e5c8');
  plant(610, 510, .85);
}

function drawLab(time) {
  windowFrame(50, 165, 130, 155);
  rectangle(216, 175, 180, 125, '#4e7777');
  rectangle(223, 182, 166, 111, '#d1e4dc');
  context.strokeStyle = '#8cb7ad';
  context.lineWidth = 2;
  for (let index = 0; index < 4; index++) {
    context.beginPath();
    context.arc(306, 237, 18 + index * 12, 0, Math.PI * 2);
    context.stroke();
  }
  circle(306 + Math.sin(time / 900) * 10, 237, 10, '#e4a77d');
  circle(339, 218, 5, '#d29273');
  circle(275, 262, 6, '#7da895');
  rectangle(485, 176, 125, 146, '#638d8a');
  rectangle(493, 184, 109, 130, '#bed7cd');
  for (let index = 0; index < 4; index++) {
    rectangle(506, 198 + index * 27, 83, 18, '#638d8a');
    circle(518, 207 + index * 27, 3, '#d5e795');
    rectangle(532, 205 + index * 27, 42, 3, '#9cc4b6');
  }
  desk(230, 418, 240);
  monitor(266, 341, '#456b70');
  monitor(365, 341, '#456b70');
  rectangle(565, 457, 70, 53, '#668e84');
  rectangle(573, 467, 54, 7, '#abd2bd');
  rectangle(573, 482, 54, 7, '#abd2bd');
}

function drawLibrary() {
  windowFrame(45, 170, 130, 155);
  rectangle(222, 164, 180, 264, '#8e6e52');
  rectangle(231, 173, 162, 245, '#d4ae76');
  for (let shelf = 0; shelf < 3; shelf++) {
    const shelfY = 250 + shelf * 72;
    books(240, shelfY, 9, 56);
    rectangle(230, shelfY, 164, 9, '#8e6e52');
  }
  rectangle(475, 185, 140, 105, '#9f7959');
  rectangle(483, 193, 124, 89, '#f0e2bd');
  label('KEEP', 502, 228, 17, '#927658');
  label('LEARNING.', 502, 255, 17, '#927658');
  desk(460, 419, 150);
  rectangle(482, 399, 65, 18, '#e7d8b7');
  rectangle(487, 393, 55, 7, '#bc8067');
  plant(638, 510, .85);
}

function drawRoom(room, index, time) {
  context.save();
  context.translate(index * roomWidth, 0);
  rectangle(0, 82, roomWidth, 428, room.color);
  rectangle(0, 82, roomWidth, 12, '#5a6d5d');
  rectangle(0, 94, roomWidth, 7, '#e8dfc7');
  rectangle(0, 357, roomWidth, 4, 'rgba(77, 88, 73, .13)');
  rectangle(0, 494, roomWidth, 16, '#6d6652');
  rectangle(0, 510, roomWidth, 90, '#c4a682');
  for (let x = 0; x < roomWidth; x += 70) rectangle(x, 555, 68, 2, 'rgba(105, 78, 60, .12)');
  rectangle(0, 82, 12, 428, '#6f7560');
  rectangle(12, 82, 7, 428, 'rgba(255,255,255,.17)');
  lamp(145, 94);
  lamp(555, 94);
  if (index === 0) drawLobby();
  if (index === 1) drawWorkshop();
  if (index === 2) drawLab(time);
  if (index === 3) drawLibrary();
  rectangle(263, 108, 174, 33, '#f5ead1');
  context.textAlign = 'center';
  label(room.name.toUpperCase(), 350, 130, 12, '#506a5c');
  context.textAlign = 'left';
  const markerY = 357 + Math.sin(time / 450) * 4;
  circle(350, markerY, 19, '#f8ead0');
  circle(350, markerY, 15, room.accent);
  context.textAlign = 'center';
  label('!', 350, markerY + 6, 18, '#fff7df');
  context.textAlign = 'left';
  context.restore();
}

function drawPlayer(time) {
  const walking = player.moving ? Math.sin(time / 100) : 0;
  context.save();
  context.translate(player.x, 510);
  context.scale(player.direction, 1);
  context.fillStyle = 'rgba(50, 60, 49, .18)';
  context.beginPath();
  context.ellipse(0, 1, 26, 6, 0, 0, Math.PI * 2);
  context.fill();
  rectangle(-17, -29, 13, 26 + walking * 4, '#405b58');
  rectangle(4, -29, 13, 26 - walking * 4, '#405b58');
  rectangle(-20, -8 + walking * 4, 17, 8, '#344a46');
  rectangle(4, -8 - walking * 4, 17, 8, '#344a46');
  rectangle(-22, -70, 44, 44, '#e68e6d');
  rectangle(-27, -64, 10, 31 + walking * 3, '#d47a60');
  rectangle(17, -64, 10, 31 - walking * 3, '#d47a60');
  rectangle(-25, -36 + walking * 3, 8, 9, '#dca780');
  rectangle(19, -36 - walking * 3, 8, 9, '#dca780');
  rectangle(-16, -101, 32, 33, '#dca780');
  rectangle(-17, -104, 34, 12, '#3c3b32');
  rectangle(-18, -96, 7, 13, '#3c3b32');
  rectangle(8, -90, 3, 4, '#3c3b32');
  rectangle(-5, -59, 10, 3, '#f2c5a6');
  context.restore();
}

function resize() {
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
}

function updateRoom() {
  const index = Math.min(rooms.length - 1, Math.max(0, Math.floor(player.x / roomWidth)));
  const isNear = Math.abs(player.x - (index * roomWidth + roomWidth / 2)) < 155;
  if (index !== currentRoom || isNear !== nearDiscovery) {
    currentRoom = index;
    nearDiscovery = isNear;
    roomName.textContent = rooms[index].name;
    interaction.disabled = !isNear;
    interaction.querySelector('span').textContent = isNear ? 'Explore this room' : 'Walk to the marker';
    roomButtons.forEach((button, buttonIndex) => button.classList.toggle('is-current', buttonIndex === index));
  }
}

function openRoom(index) {
  const template = document.querySelector(`#room-${index}`);
  dialogContent.replaceChildren(template.content.cloneNode(true));
  keys.clear();
  touchDirection = 0;
  targetX = null;
  if (!dialog.open) dialog.showModal();
}

function interact() {
  if (nearDiscovery && !dialog.open) openRoom(currentRoom);
}

function frame(time) {
  const delta = Math.min((time - (lastTime || time)) / 1000, .05);
  lastTime = time;
  let direction = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
  if (!direction) direction = touchDirection;
  if (!direction && targetX !== null) {
    if (Math.abs(targetX - player.x) < 5) targetX = null;
    else direction = Math.sign(targetX - player.x);
  }
  player.moving = Boolean(direction) && !dialog.open;
  if (player.moving) {
    player.direction = direction;
    player.x = Math.min(worldWidth - 35, Math.max(35, player.x + direction * 205 * delta));
  }
  updateRoom();
  const scale = canvas.height / 600;
  const visibleWidth = canvas.width / scale;
  const desiredCamera = Math.max(0, Math.min(worldWidth - visibleWidth, player.x - visibleWidth * .4));
  camera += (desiredCamera - camera) * Math.min(1, delta * 6);
  context.setTransform(scale, 0, 0, scale, -camera * scale, 0);
  rectangle(camera, 0, visibleWidth, 600, '#e6e1ca');
  for (let index = 0; index < rooms.length; index++) drawRoom(rooms[index], index, time);
  drawPlayer(time);
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (event) => {
  if (dialog.open) return;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(key)) {
    event.preventDefault();
    targetX = null;
    keys.add(key);
  }
  if (key === 'e' || key === 'Enter' || key === ' ') {
    if ((key === 'Enter' || key === ' ') && event.target.closest('button, a, input, select, textarea')) return;
    event.preventDefault();
    interact();
  }
});
window.addEventListener('keyup', (event) => keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key));
window.addEventListener('blur', () => { keys.clear(); touchDirection = 0; });
window.addEventListener('resize', resize);
canvas.addEventListener('click', (event) => {
  const bounds = canvas.getBoundingClientRect();
  targetX = Math.max(35, Math.min(worldWidth - 35, camera + (event.clientX - bounds.left) * 600 / bounds.height));
});
document.querySelectorAll('[data-direction]').forEach((button) => {
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    targetX = null;
    touchDirection = Number(button.dataset.direction);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => button.addEventListener(name, () => { touchDirection = 0; }));
});
roomButtons.forEach((button, index) => button.addEventListener('click', () => {
  player.x = index * roomWidth + roomWidth / 2;
  targetX = null;
  updateRoom();
  openRoom(index);
}));
interaction.addEventListener('click', interact);
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
resize();
updateRoom();
requestAnimationFrame(frame);