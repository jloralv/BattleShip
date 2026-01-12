import { Game } from "./clases.js";
import { checkCorrectBoatConfiguration, checkShoot, checkWinner,setCPUBoats, getCPUShot  } from "./helpers.js";

const duoActiveGames = new Map(); 
const singleActiveGames = new Map();
let waitingPlayer=null;

export const socketHandler =  (io) => {
    
    io.on('connection', (socket) => {
        const mode = socket.handshake.query.mode;
        if (mode==="duo"){
            if (!waitingPlayer) {
            waitingPlayer = socket;
            socket.emit('waiting', { message: 'Esperando oponente...' });
           
            } else if (waitingPlayer){
                const player1 = waitingPlayer;
                const player2 = socket;
                const room = `currentGame:${player1.id}_${player2.id}`;
                player1.join(room);
                player2.join(room);
                
                const newGame = new Game();
                newGame.player1 = player1.id;
                newGame.player2 = player2.id;
                newGame.boatsP1 = [];
                newGame.boatsP2 = [];
                newGame.room=room;

                duoActiveGames.set(room, newGame);
                waitingPlayer = null; 

                io.to(room).emit('gameStart', {})
                io.to(room).emit('room', {room})
            }
            socket.on("sendBoats", ({room, boats}) => {  
                const currentGame = duoActiveGames.get(room);
                if (!currentGame) return;
                const validation= checkCorrectBoatConfiguration(boats);
                if (!validation){
                    socket.emit("wrongConfiguration", {message:"Barcos mal configurados...Inténtalo de nuevo" })
                    return
                }
                else{
                    if (socket.id===currentGame.player1){
                        currentGame.boatsP1=boats;
                        currentGame.P1ready=true;
                        currentGame.boatsP2.length===0? currentGame.turno="P1":currentGame.turno="P2"
                        socket.to(room).emit("startFire", 
                            {message: `Oponente listo!. Tu serás el Jugador P2. El primer disparo será para: ${currentGame.turno}`})
                    }
                    else if (socket.id=currentGame.player2){
                        currentGame.boatsP2 = boats;
                        currentGame.P2ready=true;
                        currentGame.boatsP1.length===0? currentGame.turno="P2":currentGame.turno="P1"
                        socket.to(room).emit("startFire", 
                            {message: `Oponente listo!. Tu serás el Jugador P1. El primer disparo será para: ${currentGame.turno}`})           
                    }
                }
            });
            socket.on("shoot", ({room, shoot})=>{
                const currentGame= duoActiveGames.get(room);
                if(!currentGame || !currentGame.P1ready || !currentGame.P2ready) return
                if((currentGame.turno==="P2" && socket.id !=currentGame.player2) || 
                    (currentGame.turno==="P1" && socket.id !=currentGame.player1)){
                    const result="notYourTurn"
                    socket.emit("shootResult", {result, shoot})
                    }
                else{
                    const {result, boatSunk}= checkShoot(shoot, currentGame)
                    socket.to(room).emit("getShoot", {result, shoot, boatSunk})
                    socket.emit("shootResult", {result, shoot, boatSunk})
                    currentGame.turno==="P2"?currentGame.turno='P1':currentGame.turno='P2'
                }
                const winner= checkWinner(currentGame);
                if (winner){
                    socket.emit("gameover", {message:"Enhorabuena, has ganado!!"})
                    socket.to(room).emit("gameover",{message:"Lo sentimos, has sido derrotado!!"})
                    duoActiveGames.delete(room);
                }

            });
            socket.on("disconnect", () => {
                
                for (let currentGame of duoActiveGames.values()) {
                if (currentGame.player1 === socket.id || currentGame.player2 === socket.id) {
                    socket.to(currentGame.room).emit("gameover", {message: "El oponente se ha desconectado."});
                    duoActiveGames.delete(currentGame.room);
                    break; 
                    }
                }
                if (waitingPlayer && waitingPlayer.id === socket.id) waitingPlayer = null;
            });
        }
        else if (mode==="single"){
            const player = socket.id;    
            const newGame = new Game();
            newGame.player1 = player;
            newGame.player2 = "cpu";
            newGame.boatsP1 = [];
            newGame.boatsP2 = [];
            singleActiveGames.set(player, newGame);
            
            socket.on("sendBoats", ({room, boats}) => {
                const game = singleActiveGames.get(socket.id);
                const validation= checkCorrectBoatConfiguration(boats);
    
                if (!validation){
                    socket.emit("wrongConfiguration", {message:"Barcos mal configurados...Inténtalo de nuevo" })
                    return
                }
                else{
                    game.boatsP1=boats;
                    game.boatsP2= setCPUBoats(boats)
                    game.turno="P1";
                    socket.emit("startFire",{message: `Flotas listas!. Empieza a disparar`})           
                }
            })
            socket.on("shoot", ({room, shoot})=>{
                const currentGame= singleActiveGames.get(socket.id);
                if(!currentGame) return
                
                let result;
                let boatSunk;
                let winner;
                
                ({result, boatSunk}= checkShoot(shoot, currentGame))
                socket.emit("shootResult", {result, shoot, boatSunk});
                winner=checkWinner(currentGame)
                currentGame.turno="P2"
                if (winner && winner===currentGame.player1){
                    socket.emit("gameover", {message:"Enhorabuena, has ganado!!"})
                    singleActiveGames.delete(socket.id);
                    return
                }
                setTimeout(()=>{
                    shoot= getCPUShot(currentGame);
                    ({result, boatSunk}= checkShoot(shoot, currentGame))
                    socket.emit("getShoot", {result, shoot, boatSunk})
                    winner=checkWinner(currentGame)
                    currentGame.turno="P1"
                    if (winner && winner===currentGame.player2) {
                        socket.emit("gameover", {message:"Lo sentimos, has sido derrotado!!"})
                        singleActiveGames.delete(socket.id);
                        return
                    }
                }, 1500); 
            })
            socket.on("disconnect", () => {
                for (let currentGame of singleActiveGames.values()) {
                if (currentGame.player1 === socket.id){
                    singleActiveGames.delete(socket.id);
                    break; 
                    }
                }
            })
        }
    })
}