import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDB } from "./config/db";

const PORT = process.env.PORT || 5000;

const start = () => {
  // Listen immediately — don't make the whole process wait on Mongo.
  // connectDB() runs in the background; until it resolves, requests to
  // data routes get an instant 503 from requireDbConnection instead of
  // the server itself being slow to come up.
  app.listen(PORT, () => {
    console.log(`[server] Hero Cycles API listening on http://localhost:${PORT}`);
  });
  connectDB();
};

start();
