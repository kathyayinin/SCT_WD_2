let startTime = 0;
let elapsedTime = 0;
let timerInterval;
let running = false;

let laps = [];

const display = document.getElementById("display");
const ring = document.getElementById("progressRing");

const circumference = 691;

const themes = [
"default",
"theme-light",
"theme-neon",
"theme-ocean"
];

let themeIndex = 0;

const chart = new Chart(
document.getElementById("lapChart"),
{
type:"bar",
data:{
labels:[],
datasets:[
{
label:"Lap Times (seconds)",
data:[],
borderWidth:1
}
]
},
options:{
responsive:true,
maintainAspectRatio:false,
plugins:{
legend:{
display:true
}
},
scales:{
y:{
beginAtZero:true
}
}
}
}
);

function formatTime(ms){

let milliseconds = ms % 1000;

let seconds =
Math.floor(ms / 1000) % 60;

let minutes =
Math.floor(ms / 60000) % 60;

let hours =
Math.floor(ms / 3600000);

return (
String(hours).padStart(2,"0") + ":" +
String(minutes).padStart(2,"0") + ":" +
String(seconds).padStart(2,"0") + "." +
String(milliseconds).padStart(3,"0")
);

}

function updateDisplay(){

display.textContent =
formatTime(elapsedTime);

let progress =
(elapsedTime % 60000) / 60000;

ring.style.strokeDashoffset =
circumference - (progress * circumference);

}

function startTimer(){

if(running) return;

running = true;

startTime =
Date.now() - elapsedTime;

timerInterval =
setInterval(()=>{

elapsedTime =
Date.now() - startTime;

updateDisplay();

},10);

}

function pauseTimer(){

running = false;

clearInterval(timerInterval);

}

function resetTimer(){

running = false;

clearInterval(timerInterval);

elapsedTime = 0;

laps = [];

updateDisplay();

document.getElementById(
"lapContainer"
).innerHTML = "";

updateStats();

chart.data.labels = [];
chart.data.datasets[0].data = [];
chart.update();

localStorage.removeItem("laps");

}

function addLap(){

if(elapsedTime === 0) return;

laps.push(elapsedTime);

renderLaps();

updateStats();

saveData();

if(laps.length === 1){

showAchievement(
"🏆 First Lap Recorded!"
);

}

if(laps.length === 5){

showAchievement(
"🔥 5 Laps Achievement!"
);

}

if(laps.length === 10){

showAchievement(
"🚀 Stopwatch Master!"
);

}

}

function renderLaps(){

const container =
document.getElementById(
"lapContainer"
);

container.innerHTML = "";

let fastest =
Math.min(...laps);

let slowest =
Math.max(...laps);

laps.forEach((lap,index)=>{

let div =
document.createElement("div");

div.className =
"lap-item";

let tag = "";

if(
lap === fastest &&
laps.length > 1
){
tag += " ⭐ Fastest";
}

if(
lap === slowest &&
laps.length > 1
){
tag += " 🐢 Slowest";
}

div.innerHTML =
`Lap ${index + 1}: ${formatTime(lap)} ${tag}`;

container.appendChild(div);

});

chart.data.labels =
laps.map(
(_,i)=>`Lap ${i+1}`
);

chart.data.datasets[0].data =
laps.map(
lap => lap / 1000
);

chart.update();

}

function updateStats(){

document.getElementById(
"totalLaps"
).textContent =
laps.length;

if(laps.length === 0){

document.getElementById(
"fastestLap"
).textContent = "--";

document.getElementById(
"slowestLap"
).textContent = "--";

document.getElementById(
"averageLap"
).textContent = "--";

return;

}

const fastest =
Math.min(...laps);

const slowest =
Math.max(...laps);

const average =
laps.reduce(
(a,b)=>a+b,
0
) / laps.length;

document.getElementById(
"fastestLap"
).textContent =
formatTime(fastest);

document.getElementById(
"slowestLap"
).textContent =
formatTime(slowest);

document.getElementById(
"averageLap"
).textContent =
formatTime(average);

}

function downloadLaps(){

let text =
"STOPWATCH LAP RECORDS\n\n";

laps.forEach((lap,index)=>{

text +=
`Lap ${index+1}: ${formatTime(lap)}\n`;

});

let blob =
new Blob(
[text],
{
type:"text/plain"
}
);

let link =
document.createElement("a");

link.href =
URL.createObjectURL(blob);

link.download =
"lap_records.txt";

link.click();

}

function changeTheme(){

document.body.classList.remove(
...themes.slice(1)
);

themeIndex++;

if(
themeIndex >= themes.length
){
themeIndex = 0;
}

if(themeIndex > 0){

document.body.classList.add(
themes[themeIndex]
);

}

}

function toggleFullscreen(){

if(
!document.fullscreenElement
){

document.documentElement
.requestFullscreen();

}else{

document.exitFullscreen();

}

}

function showAchievement(text){

const box =
document.getElementById(
"achievement"
);

box.textContent = text;

box.style.display =
"block";

setTimeout(()=>{

box.style.display =
"none";

},3000);

}

function saveData(){

localStorage.setItem(
"laps",
JSON.stringify(laps)
);

}

function loadData(){

const saved =
JSON.parse(
localStorage.getItem(
"laps"
)
);

if(saved){

laps = saved;

renderLaps();

updateStats();

}

}

document.addEventListener(
"keydown",
e=>{

if(e.code === "Space"){

e.preventDefault();

running
? pauseTimer()
: startTimer();

}

if(
e.key.toLowerCase() === "l"
){
addLap();
}

if(
e.key.toLowerCase() === "r"
){
resetTimer();
}

}
);

loadData();

updateDisplay();

document.getElementById(
"achievement"
).style.display = "none";