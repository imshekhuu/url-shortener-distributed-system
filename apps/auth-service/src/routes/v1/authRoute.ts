import express  from "express";
import type { Router } from "express";
import { registerUserWithoutOauth, loginUser } from "../../controllers/userController.js";

const authRouter: Router = express.Router();

authRouter.post("/register", registerUserWithoutOauth);
authRouter.post("/login", loginUser);


export default authRouter;