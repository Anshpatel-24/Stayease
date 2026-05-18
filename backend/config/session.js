const MongoStoreImport = require("connect-mongo");
const MongoStore = MongoStoreImport.default || MongoStoreImport;

const store = MongoStore.create({
  mongoUrl: process.env.DBPath,
  collectionName: "MERN_sessions",
});

// Add error handling for the session store
store.on("error", function (error) {
  console.error("Session store error:", error);
});

const sessionConfig = {
  secret: "Hi I am Patel Ansh",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24, // 24 hours
  },
  store,
};

module.exports = sessionConfig;