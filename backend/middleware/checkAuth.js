const fs = require("fs");
const path = require("path");

const cleanupUploadedFiles = (req) => {
  const files = req.files || [];
  const photos = files.map((f) => f.path);

  photos.forEach((photoPath) => {
    if (photoPath) {
      fs.unlink(path.join(__dirname, "../", photoPath), (err) => {
        if (err) console.log("Error While Deleting File :", err);
      });
    }
  });
};

const checkAuth = (req, res, next) => {
  if (!req.session.isLoggedIn) {
    cleanupUploadedFiles(req);
    return res.status(401).json({ error: "Not Authenticated" });
  }
  next();
};

const checkHost = (req, res, next) => {
  if (!req.session.isLoggedIn || req.session.user.userType !== "host") {
    cleanupUploadedFiles(req);
    return res.status(401).json({
      error:
        req.session?.user?.userType === "guest"
          ? "Not Authorized"
          : "Not Authenticated",
    });
  }
  next();
};

module.exports = { checkAuth, checkHost };
