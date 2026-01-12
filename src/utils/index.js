
import { Rectangles, Boats } from "./clases.js";
import { waiting, checkPermission, alert } from "./helpers.js";

let canvas1, ctx1, canvas2, ctx2, size={xSize:0, ySize:0}
const color={
    playerBoat: "rgba(115, 85, 65, 1)",
    boatHit:"yellow",
    boatSunk:"red",
    missedShoot:"blue",
}
const sounds = {
    intromusic: new Audio('/music/intromusic.mp3'),
    hit: new Audio('/music/hit.mp3'),
    miss: new Audio('/music/miss.mp3'),
    radar: new Audio('/music/radar.mp3')
};
let myRectanglesArray=[], enemyRectanglesArray=[], boatsArray=[], selectedBoat, currentboat=null;
let submitbtn, counters=[], pageId;
let room= null, shootPermited=false;
let socket=null;

window.addEventListener('DOMContentLoaded', ()=>{
    pageId = document.body.id;
    socket= io({query: { mode: pageId }})
    selectedBoat = document.querySelectorAll('input[name="shipType"]');
    selectedBoat.forEach(radio => radio.addEventListener('change', boatConfig));
    submitbtn=document.getElementById("boatsSubmit-btn");
    submitbtn.addEventListener('click', submitBoats);
    counters[1]=document.getElementById('count-1'); 
    counters[2]=document.getElementById('count-2'); 
    counters[3]=document.getElementById('count-3'); 
    counters[4]=document.getElementById('count-4');   
    canvas1 = document.getElementById('canvas1');
    ctx1 = canvas1.getContext('2d');
    canvas2 = document.getElementById('canvas2');
    ctx2 = canvas2.getContext('2d');
    canvas1.height=canvas1.offsetHeight;
    canvas1.width=canvas1.offsetWidth;
    canvas2.height=canvas2.offsetHeight;
    canvas2.width=canvas2.offsetWidth;
    size.xSize=canvas1.width/10
    size.ySize=canvas1.height/10
    canvas1.addEventListener('click', paintPlayerBoats);
    canvas2.addEventListener('click', shoot);
    drawRectangles();
    playSounds("start"); 
    socket.on("room", (data)=>room=data.room); 
    socket.on("startFire", start)
    socket.on("getShoot", paintEnemyShoots)
    socket.on("shootResult", paintMyShoots);
    socket.on("gameover", stop);
    if (pageId==="duo") waiting(socket);
});

window.addEventListener('resize', function(){
        canvas1.height=canvas1.offsetHeight;
        canvas1.width=canvas1.offsetWidth;
        canvas2.height=canvas2.offsetHeight;
        canvas2.width=canvas2.offsetWidth;
        size.xSize=canvas1.width/10
        size.ySize=canvas1.height/10
        drawRectangles()   
})
function start(data){
    alert(data.message)
    shootPermited=true
    playSounds("radar")
}
function stop(data){
    alert(data.message, true)
    shootPermited=false;
    playSounds("stop")
}
function drawRectangles(){
    let num=0;
    ctx1.clearRect(0,0,canvas1.width,canvas1.height)
    ctx2.clearRect(0,0,canvas2.width,canvas2.height)    
    for (let row=0; row<10; row++){
        for (let col=0; col<10; col++){
            ctx1.strokeStyle = "white"; 
            ctx1.lineWidth = 1;
            ctx2.strokeStyle = "white";
            ctx2.lineWidth = 1;
            ctx1.strokeRect(size.xSize*col,size.ySize*row, size.xSize,size.ySize)
            ctx2.strokeRect(size.xSize*col,size.ySize*row, size.xSize,size.ySize)
            if (!myRectanglesArray[num]){
                myRectanglesArray.push(new Rectangles
                ({dimensions:{x:size.xSize*col,y:size.ySize*row,
                    width:size.xSize,height:size.ySize}}, {location:{col, row}},true))
            }
            if (!enemyRectanglesArray[num]){
                enemyRectanglesArray.push(new Rectangles
                ({dimensions:{x:size.xSize*col,y:size.ySize*row,
                    width:size.xSize,height:size.ySize}}, {location:{col, row}},true))
            }
            else {
                myRectanglesArray[num].dimensions={x:size.xSize*col,y:size.ySize*row,
                    width:size.xSize,height:size.ySize}
                enemyRectanglesArray[num].dimensions={x:size.xSize*col, y:size.ySize*row,
                    width:size.xSize, height:size.ySize}
                if(!myRectanglesArray[num].isEmpty){
                    ctx1.fillStyle = myRectanglesArray[num].color;
                    ctx1.fillRect(myRectanglesArray[num].dimensions.x, myRectanglesArray[num].dimensions.y, 
                        myRectanglesArray[num].dimensions.width, myRectanglesArray[num].dimensions.height);
                } 
                if (!enemyRectanglesArray[num].isEmpty){
                    ctx2.fillStyle = enemyRectanglesArray[num].color;
                    ctx2.fillRect(enemyRectanglesArray[num].dimensions.x, enemyRectanglesArray[num].dimensions.y, 
                        enemyRectanglesArray[num].dimensions.width, enemyRectanglesArray[num].dimensions.height);
                } 
            }
            num++;
        }
    }
}
function paintPlayerBoats(event){
    if (!currentboat) return;
    for (let i=0; i<myRectanglesArray.length; i++){
        let rect=myRectanglesArray[i].dimensions

        if (event.offsetX>=rect.x && event.offsetX<=rect.x+rect.width &&
            event.offsetY>=rect.y && event.offsetY<=rect.y+rect.height){

            if (myRectanglesArray[i].isEmpty){
                if (checkPermission(currentboat, myRectanglesArray[i], myRectanglesArray)) {
                    myRectanglesArray[i].color=color.playerBoat;
                    myRectanglesArray[i].isEmpty=false;
                    ctx1.fillStyle = myRectanglesArray[i].color;
                    ctx1.fillRect(rect.x, rect.y, rect.width, rect.height);
                    currentboat.location.push({col:myRectanglesArray[i].location.col,
                    row:myRectanglesArray[i].location.row, hit:false});
                    currentboat.index++;
                    if (currentboat.index===currentboat.large){
                        currentboat.actualBoats++;
                        selectedBoat.forEach(radio => {
                            radio.disabled=false;
                            if (radio.value===currentboat.large.toString()){
                                radio.checked=false;
                                counters[currentboat.large].textContent=
                                `${currentboat.actualBoats}/${currentboat.numberOfBoats}`; 
                            }
                        });
                        if (currentboat.actualBoats===currentboat.numberOfBoats){
                            selectedBoat.forEach(radio => {
                                if (radio.value===currentboat.large.toString()){
                                    radio.disabled=true;
                                    radio.checked=false;
                                    counters[currentboat.large].textContent=
                                    `${currentboat.actualBoats}/${currentboat.numberOfBoats}`;  
                                }
                            });
                        }
                        currentboat=null;
                    }
                }
            } 
        }
    }               
}
function submitBoats(event){
    event.preventDefault();
    submitbtn.disabled=true;
    socket.emit ("sendBoats", {room: room?? "", boats:boatsArray});
    socket.on("wrongConfiguration", (data)=>{
            submitbtn.disabled=false;
            alert(data.message)
        })
} 
function shoot(event){
    if (!shootPermited)return;
    
    for (let i=0; i<enemyRectanglesArray.length; i++){
        let rect=enemyRectanglesArray[i].dimensions
        if (event.offsetX>=rect.x && event.offsetX<=rect.x+rect.width &&
            event.offsetY>=rect.y && event.offsetY<=rect.y+rect.height && enemyRectanglesArray[i].isEmpty){
                socket.emit("shoot", {room:room?? "", shoot:enemyRectanglesArray[i].location})
            }
    }
    if (pageId==="single") shootPermited=false;                
} 

function paintMyShoots(data){
    let shootLocation=data.shoot
    let boatSunk=data.boatSunk;
    let shootColor=data.result;
    if (data.result==='notYourTurn'){
        alert("No es tu turno!!!")
        return
    }
    playSounds(data.result)
    if (boatSunk) rePaintBoats(boatSunk, shootColor, "enemy")
    else{
        for(let i=0; i<enemyRectanglesArray.length; i++){
            let rect=enemyRectanglesArray[i].dimensions
            let loc=enemyRectanglesArray[i].location
    
            if (loc.col=== shootLocation.col && loc.row===shootLocation.row){
                enemyRectanglesArray[i].color= color[shootColor];
                enemyRectanglesArray[i].isEmpty=false
                ctx2.fillStyle=enemyRectanglesArray[i].color
                ctx2.fillRect(rect.x, rect.y, rect.width, rect.height);
            }
        }
    }
}
function paintEnemyShoots(data){
    let shootLocation=data.shoot;
    let shootColor=data.result;
    let boatSunk=data.boatSunk;
    playSounds(data.result);
    if (pageId==="single") shootPermited=true;
    if (boatSunk) rePaintBoats(boatSunk, shootColor, "myself")
    else{
        for(let i=0; i<myRectanglesArray.length; i++){
            let rect=myRectanglesArray[i].dimensions
            let loc=myRectanglesArray[i].location
            if (loc.col=== shootLocation.col && loc.row===shootLocation.row){
                myRectanglesArray[i].color= color[shootColor];
                myRectanglesArray[i].isEmpty=false
                ctx1.fillStyle=myRectanglesArray[i].color
                ctx1.fillRect(rect.x, rect.y, rect.width, rect.height);
            }
        }
    }
} 

function boatConfig(event){
    if (currentboat) return;

    else{
        selectedBoat.forEach(r=>r.disabled=true);
        const boatType = event.target.value;
        const lastBoat= boatsArray.filter(boat => boat.large==boatType);
        const actualBoat= lastBoat.length;
        switch(boatType){
            case "4":
                if (actualBoat===1){
                    selectedBoat.forEach(radio => radio.disabled=false);
                    return;
                }
                currentboat= new Boats("Portaaviones", 4, 0, 1,actualBoat);
                boatsArray.push(currentboat);
                break;
            case "3": 
                if (actualBoat===2){
                    selectedBoat.forEach(radio => radio.disabled=false);
                    return;
                }
                currentboat= new Boats("Acorazados", 3, 0, 2,actualBoat);
                boatsArray.push(currentboat);
                break;
            case "2":
                if (actualBoat===3){
                    selectedBoat.forEach(radio => radio.disabled=false);
                    return;
                }
                currentboat= new Boats("Destructores", 2, 0, 3,actualBoat);
                boatsArray.push(currentboat);
                break;
            case "1":
                if (actualBoat===4){
                    selectedBoat.forEach(radio => radio.disabled=false);
                    return;
                }
                currentboat= new Boats("Submarinos", 1, 0, 4,actualBoat);
                boatsArray.push(currentboat);
                break;
        }
    }      
} 
function rePaintBoats(boat, shootColor, target){
    
    boat.location.forEach(loc=>{
        if (target==="enemy"){
            enemyRectanglesArray.forEach(rectangle=>{
            if (loc.col===rectangle.location.col && loc.row===rectangle.location.row){
                rectangle.color=color[shootColor];
                ctx2.fillStyle = rectangle.color;
                ctx2.fillRect(rectangle.dimensions.x, rectangle.dimensions.y, 
                rectangle.dimensions.width, rectangle.dimensions.height);
                }
            });
        }
        else if (target==="myself"){
            myRectanglesArray.forEach(rectangle=>{
            if (loc.col===rectangle.location.col && loc.row===rectangle.location.row){
                rectangle.color=color[shootColor];
                ctx1.fillStyle = rectangle.color;
                ctx1.fillRect(rectangle.dimensions.x, rectangle.dimensions.y, 
                rectangle.dimensions.width, rectangle.dimensions.height);
                }
            });
        }
    });             
}
function playSounds(action){
    switch (action){
        case "start": sounds.intromusic.play();  
            break;
        case "radar": sounds.intromusic.pause(); sounds.radar.volumen=0.3; sounds.radar.loop=true;sounds.radar.play();
            break;
        case "boatHit": sounds.hit.volume = 0.5;sounds.hit.currentTime = 0; sounds.hit.play();
            break;
        case "boatSunk":  sounds.hit.volume = 1;sounds.hit.currentTime = 0; sounds.hit.play(); sounds.hit.play();
            break;
        case "missedShoot": sounds.miss.currentTime = 0; sounds.miss.play();
            break;
        case "stop": sounds.radar.pause(); sounds.intromusic.play();
            break;
    }
}