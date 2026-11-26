const express = require("express");
const forgotController = require("../controllers/password");
const authmiddleware = require("../middleware/authentication");
const router = express.Router();

router.post("/password/forgotpassword", forgotController.postForgotpass);
router.get("/password/verify/:uuid", forgotController.verifyResetToken);
router.post("/password/update/:uuid", forgotController.postUpdate);
router.post("/password/change", authmiddleware.authenticate, forgotController.changePassword);

module.exports = router;
