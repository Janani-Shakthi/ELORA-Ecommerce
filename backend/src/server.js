import "dotenv/config";
import app from "./app.js";

const port = Number(process.env.PORT || 5000);

app.listen(port, () => {
  console.log(`ELORA API listening on port ${port}`);
});
