const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const menu = document.getElementById("menu");

let gameStarted = false;
let gameOver = false;
let score = 0;
let speed = 5;   // SPEED REDUCED
let roadY = 0;

const keys = {};

const player = {
    x:215,
    y:500, // PLAYER THODA UP KIYA
    width:70,
    height:120, // HEIGHT THODI KAM
    nitro:false
};

const enemies = [];
const coins = [];
const stars = [];
const particles = [];

for(let i=0;i<100;i++){
    stars.push({
        x:Math.random()*canvas.width,
        y:Math.random()*canvas.height,
        size:Math.random()*2
    });
}

document.addEventListener("keydown", e=>{
    keys[e.key]=true;

    // ENTER TO RESTART
    if(e.key === "Enter" && gameOver){
        restartGame();
    }
});

document.addEventListener("keyup", e=>{
    keys[e.key]=false;
});

function startGame(){
    menu.style.display="none";
    gameStarted=true;
    gameLoop();
}

function random(min,max){
    return Math.random()*(max-min)+min;
}

function randomColor(){
    const colors=[
        "#ff0066",
        "#00ffee",
        "#ffee00",
        "#00ff88",
        "#ff8800",
        "#aa00ff"
    ];

    return colors[Math.floor(Math.random()*colors.length)];
}

function createEnemy(){

    const lanes=[85,215,345];

    enemies.push({
        x:lanes[Math.floor(Math.random()*3)],
        y:-150,
        width:70,
        height:120,
        color:randomColor(),
        speed:speed + random(0.5,2)
    });
}

function createCoin(){

    const lanes=[120,250,380];

    coins.push({
        x:lanes[Math.floor(Math.random()*3)],
        y:-50,
        radius:12,
        speed:speed
    });
}

// ENEMY SPAWN SLOW
setInterval(()=>{
    if(gameStarted && !gameOver){
        createEnemy();
    }
},1400);

// COIN SPAWN REDUCED
setInterval(()=>{
    if(gameStarted && !gameOver){

        // MAX 3 COINS ONLY
        if(coins.length < 3){
            createCoin();
        }
    }
},1800);

function drawBackground(){

    ctx.fillStyle="#050816";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    stars.forEach(star=>{

        star.y += 1.5;

        if(star.y > canvas.height){
            star.y = 0;
            star.x = Math.random()*canvas.width;
        }

        ctx.fillStyle="white";

        ctx.beginPath();
        ctx.arc(star.x,star.y,star.size,0,Math.PI*2);
        ctx.fill();
    });
}

function drawRoad(){

    ctx.fillStyle="#1e293b";
    ctx.fillRect(50,0,400,canvas.height);

    roadY += speed;

    ctx.strokeStyle="white";
    ctx.lineWidth=6;

    for(let i=-60;i<canvas.height;i+=80){

        ctx.beginPath();
        ctx.moveTo(185, i + roadY%80);
        ctx.lineTo(185, i+40 + roadY%80);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(315, i + roadY%80);
        ctx.lineTo(315, i+40 + roadY%80);
        ctx.stroke();
    }

    ctx.fillStyle="#00ffee";
    ctx.fillRect(45,0,5,canvas.height);
    ctx.fillRect(450,0,5,canvas.height);
}

function drawPlayer(){

    ctx.save();

    ctx.shadowBlur=25;
    ctx.shadowColor="#00ffee";

    ctx.fillStyle="#00ffee";

    // MAIN BODY
    ctx.beginPath();
    ctx.roundRect(player.x,player.y,player.width,player.height,15);
    ctx.fill();

    // GLASS
    ctx.fillStyle="black";
    ctx.fillRect(player.x+12,player.y+18,46,26);

    // LIGHTS
    ctx.fillStyle="white";
    ctx.fillRect(player.x+5,player.y+15,10,28);
    ctx.fillRect(player.x+55,player.y+15,10,28);

    // BACK LIGHTS
    ctx.fillRect(player.x+5,player.y+80,10,25);
    ctx.fillRect(player.x+55,player.y+80,10,25);

    // TYRES
    ctx.fillStyle="#111";
    ctx.fillRect(player.x-6, player.y+20, 6, 30);
    ctx.fillRect(player.x+70, player.y+20, 6, 30);

    ctx.fillRect(player.x-6, player.y+75, 6, 30);
    ctx.fillRect(player.x+70, player.y+75, 6, 30);

    // NITRO
    if(player.nitro){

        ctx.fillStyle="orange";

        ctx.beginPath();
        ctx.moveTo(player.x+20, player.y+120);
        ctx.lineTo(player.x+35, player.y+155);
        ctx.lineTo(player.x+50, player.y+120);
        ctx.fill();
    }

    ctx.restore();
}

function movePlayer(){

    if(keys["ArrowLeft"] && player.x > 60){
        player.x -= 7;
    }

    if(keys["ArrowRight"] && player.x < 370){
        player.x += 7;
    }

    // BOOST SPEED LOWERED
    if(keys["ArrowUp"]){

        player.nitro = true;
        speed = 8;

    }else{

        player.nitro = false;
        speed = 5;
    }
}

function drawEnemies(){

    enemies.forEach((enemy,index)=>{

        enemy.y += enemy.speed;

        ctx.save();

        ctx.shadowBlur=20;
        ctx.shadowColor=enemy.color;

        ctx.fillStyle=enemy.color;

        ctx.beginPath();
        ctx.roundRect(enemy.x,enemy.y,enemy.width,enemy.height,15);
        ctx.fill();

        ctx.restore();

        if(collision(player,enemy)){

            blast(player.x+35,player.y+60);
            gameOver=true;
        }

        if(enemy.y > canvas.height){

            enemies.splice(index,1);

            score += 5;
            scoreText.innerText=score;
        }
    });
}

function drawCoins(){

    coins.forEach((coin,index)=>{

        coin.y += coin.speed;

        ctx.save();

        ctx.shadowBlur=20;
        ctx.shadowColor="gold";

        ctx.fillStyle="gold";

        ctx.beginPath();
        ctx.arc(coin.x,coin.y,coin.radius,0,Math.PI*2);
        ctx.fill();

        ctx.restore();

        // COLLISION
        if(
            coin.x > player.x &&
            coin.x < player.x + player.width &&
            coin.y > player.y &&
            coin.y < player.y + player.height
        ){

            coins.splice(index,1);

            score += 20;

            scoreText.innerText=score;

            miniBlast(coin.x,coin.y);
        }

        if(coin.y > canvas.height){
            coins.splice(index,1);
        }
    });
}

function collision(a,b){

    return(
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function blast(x,y){

    for(let i=0;i<60;i++){

        particles.push({
            x:x,
            y:y,
            dx:random(-5,5),
            dy:random(-5,5),
            size:random(2,6),
            life:60,
            color:`hsl(${Math.random()*60},100%,50%)`
        });
    }
}

function miniBlast(x,y){

    for(let i=0;i<15;i++){

        particles.push({
            x:x,
            y:y,
            dx:random(-2,2),
            dy:random(-2,2),
            size:random(2,4),
            life:25,
            color:"gold"
        });
    }
}

function drawParticles(){

    particles.forEach((p,index)=>{

        p.x += p.dx;
        p.y += p.dy;
        p.life--;

        ctx.fillStyle=p.color;

        ctx.globalAlpha=p.life/60;

        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fill();

        ctx.globalAlpha=1;

        if(p.life<=0){
            particles.splice(index,1);
        }
    });
}

function drawGameOver(){

    ctx.fillStyle="rgba(0,0,0,0.85)";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle="white";
    ctx.textAlign="center";

    ctx.font="60px Arial";
    ctx.fillText("GAME OVER",250,300);

    ctx.font="32px Arial";
    ctx.fillText("SCORE : " + score,250,380);

    ctx.font="50px Arial";
    ctx.fillStyle="#00ffee";
    ctx.fillText(" Restart",250,470);
}

function restartGame(){

    gameOver = false;

    score = 0;
    scoreText.innerText = score;

    speed = 5;

    enemies.length = 0;
    coins.length = 0;
    particles.length = 0;

    player.x = 215;
    player.y = 500;

    gameLoop();
}

function gameLoop(){

    ctx.clearRect(0,0,canvas.width,canvas.height);

    drawBackground();

    drawRoad();

    movePlayer();

    drawPlayer();

    drawEnemies();

    drawCoins();

    drawParticles();

    if(!gameOver){

        requestAnimationFrame(gameLoop);

    }else{

        drawGameOver();
    }
}

