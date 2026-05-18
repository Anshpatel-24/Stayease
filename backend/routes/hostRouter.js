const express = require("express");
const hostRouter = express.Router();
const hostController = require("../controllers/hostController");

// Middeleware
const { checkHost } = require("../middleware/checkAuth");

hostRouter.post("/add-home", checkHost, hostController.addHome);
hostRouter.get("/list", checkHost, hostController.getHostHomes);
hostRouter.get("/edit/:homeId", checkHost, hostController.getEditHome);

hostRouter.put("/edit", checkHost, hostController.editHome);
hostRouter.delete("/delete/:homeId", checkHost, hostController.deleteHome);

module.exports = hostRouter;
