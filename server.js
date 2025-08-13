import express from "express";
const app = express();
import dotenv from "dotenv";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
dotenv.config();
import apiError from "./utils/apiError.js";
import cors from "cors";
import fs from "fs";

app.use(express.json());
app.use(cookieParser());
const corsoptions = {
  origin: [process.env.FRONTEND_URL],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
};
app.use(cors(corsoptions));

const mongoUrl = process.env.MONGODB_URI;

async function main() {
  mongoose.connect(mongoUrl);
}

main()
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log(err);
  });

app.post("/track-click", (req, res) => {
  const { Time, Event_context, Event_name, Description, Origin, IP, email } =
    req.body;
  const log = `${Time}, ${Event_context}, ${Event_name}, ${Description}, ${Origin}, ${IP}, ${email}`;
  fs.appendFileSync("data.csv", log + "\n");
  res.send("Log saved");
});

//404 page
app.use((req, res, next) => {
  const route = req.originalUrl;
  const error = new apiError(`${route} Route Not Found`, 404);
  next(error);
});

// error handling
app.use((err, req, res, next) => {
  const { status = 500, message = "Something happened went wrong" } = err;
  console.log(err);
  res.status(status).json({ message, success: false });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
