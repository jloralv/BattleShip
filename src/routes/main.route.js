import express from "express";
import { mainPageControler} from "../controllers/mainPage.controller.js";

const router= express.Router();

router.get('/', mainPageControler);

export default router;