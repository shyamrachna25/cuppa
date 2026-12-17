import express from "express";
import session from "express-session";
import path from "node:path";
import { fileURLToPath } from "node:url";
import MongoStore from "connect-mongo";
import passport from "./auth/passportConfig.js";
import authRouter from "./routes/auth.js";
import brewsRouter from "./routes/brews.js";
import tastingsRouter from "./routes/tastings.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
    // REVIEW (Alejandra Rivas): Session cookie, same as in the first review. Only maxAge
    // is set. express-session already makes it httpOnly, but it is not marked secure, so
    // the browser would also send it over plain HTTP. Render serves HTTPS through a proxy,
    // so secure cookies also need app.set("trust proxy", 1) before app.use(session(...)),
    // otherwise express-session sees HTTP and never sets the cookie. Suggest:
    //   cookie: {
    //     maxAge: 1000 * 60 * 60 * 24 * 7,
    //     httpOnly: true,
    //     secure: process.env.NODE_ENV === "production",
    //     sameSite: "lax",
    //   },
    // sameSite "lax" is enough here because Express serves the React app from the same
    // origin as the API.
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/api/auth", authRouter);
app.use("/api/brews", brewsRouter);
app.use("/api/tastings", tastingsRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(__dirname, "../frontend/dist")));

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

app.listen(PORT, () => {
  console.log(`Cuppa server running on port ${PORT}`);
});
