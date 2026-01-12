import express from "express";
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mainRouter from "./routes/main.route.js"
import playRouter from "./routes/play.route.js"
import {socketHandler} from './utils/socket.js'



dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)
const app = express();
const PORT = process.env.PORT || 3030;
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*" , 
    methods: ["GET", "POST"]
  }
});

app.set ("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use( '/utils', express.static(path.join(__dirname, "utils")));
app.use (express.urlencoded({extended:true}));
app.use (express.json());
app.use (cookieParser());
app.use(cors({
    origin: '*',              
    methods: '*',             
    allowedHeaders: '*',      
    credentials: true         
}));

app.use( "/", mainRouter);
app.use( "/play", playRouter);
socketHandler(io);

httpServer.listen(PORT, ()=>{console.log("server running on http://localhost:" + PORT)})