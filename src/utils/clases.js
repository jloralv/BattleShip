export class Rectangles {
    constructor({dimensions}, {location}, isEmpty, color="black"){
        this.dimensions=dimensions,
        this.location=location
        this.isEmpty=isEmpty
        this.color=color
    }
}
export class Boats {
    constructor(name, large, index, numberOfBoats, actualBoats, hit=false, sunk=false){
        this.name=name;
        this.large=large;
        this.index=index;
        this.numberOfBoats=numberOfBoats;
        this.actualBoats=actualBoats;
        this.location=[];
        this.hit=hit;
        this.sunk=sunk;

    }
}
export class Game{
    constructor(player1=0,player2=0,boatsP1=[],boatsP2=[],turno=0,room=null,previousCPUShoots=[],P1ready=false,P2ready=false){
        this.player1=player1;
        this.player2=player2;
        this.boatsP1=boatsP1;
        this.boatsP2=boatsP2;
        this.P1ready=P1ready;
        this.P2ready=P2ready;
        this.turno=turno;
        this.room=room;
        this.previousCPUShoots=previousCPUShoots;
    }
}