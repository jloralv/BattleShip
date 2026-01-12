export const waiting=(socket)=>{
    const LoadingModal = {
        overlay: document.getElementById('loadingModal'),
        text: document.getElementById('modalText'),
        show(mensaje = "") {
            if (this.overlay) {
                this.text.innerText = mensaje;
                this.overlay.style.display = 'flex';
            }
        },
        hide() {
            if (this.overlay) {
                this.overlay.style.display = 'none';
            }
        }
    };
    socket.on('waiting', (data) => {
        LoadingModal.show(data.message);
    });
    socket.on('gameStart', (data) => {
        
        LoadingModal.hide();
    });
}

export const alert= (message, redirection=null)=>{
    const AlertModal = {
        overlay: document.getElementById('alertModal'),
        text: document.getElementById('alertModalText'),
        closebtn: document.getElementById('modalCloseBtn'),
        show(message = "") {
            if (this.overlay) {
                this.text.innerText = message;
                this.overlay.style.display = 'flex';
                
            }
            this.closebtn.addEventListener("click", hideHandler)
        },
        hide() {
            if (this.overlay) {
                this.overlay.style.display = 'none';
            }
        }
    };
    const hideHandler=(e)=>{
        AlertModal.hide()
        if (redirection) window.location.href="/"
    }
    AlertModal.show(message)
}

export const checkPermission= (currentboat, rectangle, myRectanglesArray)=>{ 
    let globalPermission=true;
    let singlePermission=true;
    let permision=true
    let cornerRectangleUpperLeft= myRectanglesArray.find(r=> r.location.col===rectangle.location.col-1 &&
        r.location.row===rectangle.location.row-1)
    let cornerRectangleUpperRight= myRectanglesArray.find(r=> r.location.col===rectangle.location.col+1 &&
        r.location.row===rectangle.location.row-1)
    let cornerRectangleLowerLeft= myRectanglesArray.find(r=> r.location.col===rectangle.location.col-1 &&
        r.location.row===rectangle.location.row+1)
    let cornerRectangleLowerRight= myRectanglesArray.find(r=> r.location.col===rectangle.location.col+1 &&
        r.location.row===rectangle.location.row+1)
    let sideRectangleLeft= myRectanglesArray.find(r=> r.location.col===rectangle.location.col-1 &&
        r.location.row===rectangle.location.row)
    let sideRectangleRight= myRectanglesArray.find(r=> r.location.col===rectangle.location.col+1 &&
        r.location.row===rectangle.location.row)    
    let sideRectangleUp= myRectanglesArray.find(r=> r.location.col===rectangle.location.col &&
        r.location.row===rectangle.location.row-1)
    let sideRectangleDown= myRectanglesArray.find(r=> r.location.col===rectangle.location.col &&          
        r.location.row===rectangle.location.row+1)
    if (cornerRectangleUpperLeft) !cornerRectangleUpperLeft.isEmpty? 
        globalPermission=false:globalPermission=globalPermission;
    if (cornerRectangleUpperRight) !cornerRectangleUpperRight.isEmpty? 
        globalPermission=false:globalPermission=globalPermission;
    if (cornerRectangleLowerLeft) !cornerRectangleLowerLeft.isEmpty? 
        globalPermission=false:globalPermission=globalPermission;
    if (cornerRectangleLowerRight) !cornerRectangleLowerRight.isEmpty? 
        globalPermission=false:globalPermission=globalPermission;
    if (sideRectangleLeft) !sideRectangleLeft.isEmpty? 
        singlePermission=false:singlePermission=singlePermission;
    if (sideRectangleRight) !sideRectangleRight.isEmpty? 
        singlePermission=false:singlePermission=singlePermission;
    if (sideRectangleUp) !sideRectangleUp.isEmpty? 
        singlePermission=false:singlePermission=singlePermission;
    if (sideRectangleDown) !sideRectangleDown.isEmpty? 
        singlePermission=false:singlePermission=singlePermission;

    switch(currentboat.large){
        case 1:
            globalPermission && singlePermission? permision=true:permision=false;
            break;
        case 2:
        case 3:
        case 4:
            if (currentboat.index===0){
                globalPermission? permision=true: permision=false;
                return permision;
            }
            else {
                !singlePermission && globalPermission && currentboat.index<currentboat.large? permision=true:permision=false;
            }
        break;
    }
        return permision;
}
export const checkCorrectBoatConfiguration= (boatsArray)=>{
    let correctLength=true;
    let correctLarge=true;
    let correctNumber=true;
    /*boatsArray.length===10?correctLength=true:correctLength=false;
    boatsArray.forEach(boat => {
        boat.index<boat.large?correctLarge=false:correctLarge=correctLarge;
        switch(boat.name){
            case "Portaaviones": boat.numberOfBoats<1?correctNumber=false:correctNumber=correctNumber;
            break;
            case "Acorazados": boat.numberOfBoats<2?correctNumber=false:correctNumber=correctNumber;
            break;
            case "Destructores": boat.numberOfBoats<3?correctNumber=false:correctNumber=correctNumber;
            break;
            case "Submarinos": boat.numberOfBoats<4?correctNumber=false:correctNumber=correctNumber;
            break;     
        }
    });*/
    if (correctLength && correctLarge && correctNumber) return true
    else return false
}
export const setCPUBoats=(boats)=>{

    const transformacion = Math.floor(Math.random() * 8) + 1;
    return boats.map(boat => {
        return {
            large: boat.large,
            location: boat.location.map(coord => {
                let c = coord.col;
                let r = coord.row;
                switch (transformacion) {
                    case 2: c = 9 - c; break;                
                    case 3: r = 9 - r; break;                
                    case 4: c = 9 - c; r = 9 - r; break;    
                    case 5: [c, r] = [r, c]; break;          
                    case 6: [c, r] = [9 - r, c]; break;      
                    case 7: [c, r] = [r, 9 - c]; break;      
                    case 8: [c, r] = [9 - r, 9 - c]; break;  
                }
                return { col: c, row: r };
            })
        };
    });
}
export const getCPUShot = (currentGame) => {
    const alreadyHitBoat = currentGame.boatsP1.find(boat => boat.hit === true);

    if (alreadyHitBoat) {
        const target = alreadyHitBoat.location.find(loc => loc.hit === false)
        const shoot = { col: target.col, row: target.row }
        currentGame.previousCPUShoots.push(shoot);
        return shoot;
    }
    let col, row, alreadyShot;
    do {
        col = Math.floor(Math.random() * 10);
        row = Math.floor(Math.random() * 10);
        alreadyShot = currentGame.previousCPUShoots.some(s => s.col === col && s.row === row);
        
    } while (alreadyShot); 

    const finalShoot = { col, row };
    currentGame.previousCPUShoots.push(finalShoot);
    return finalShoot;
};

export const checkShoot= (shoot, currentGame)=>{

    let result="missedShoot";
    let boatsToCheck=[];
    let boatSunk=null;
    currentGame.turno==='P1'? boatsToCheck=currentGame.boatsP2 : boatsToCheck=currentGame.boatsP1

    const hitBoat = boatsToCheck.find(boat => 
        boat.location.some(loc => loc.col === shoot.col && loc.row === shoot.row)
    );

    if (hitBoat) {
        const specificLocation = hitBoat.location.find(loc =>loc.col === shoot.col && loc.row === shoot.row);
        if (specificLocation) specificLocation.hit = true; 
        hitBoat.large--; 
        if (hitBoat.large === 0) {
            result = "boatSunk";
            hitBoat.hit=false;
            hitBoat.sunk=true;
            boatSunk = hitBoat; 
        } else {
            hitBoat.hit=true
            result = "boatHit";
        }
    }
    return { result, boatSunk };

}
export const checkWinner=(currentGame)=>{
    let winner=false;
    currentGame.boatsP1.every(boat => boat.large === 0)? winner=currentGame.player2:null;
    currentGame.boatsP2.every(boat => boat.large === 0)? winner=currentGame.player1:null;
    return winner
}