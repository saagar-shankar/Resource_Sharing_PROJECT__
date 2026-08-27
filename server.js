import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/common/config/db.js";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  // connect to db
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `Sever started at PORT : ${PORT} in ${process.env.NODE_ENV} mode`,
    );
    console.log(`URL: http://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  console.log("Failed to load the server... : ", error);
  process.exit(1);
});
