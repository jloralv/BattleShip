import express from "express";
import { playPageControler} from "../controllers/playPage.controller.js";

const router= express.Router();

router.get('/', playPageControler);

export default router;