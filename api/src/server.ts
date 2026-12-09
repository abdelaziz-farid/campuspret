import "dotenv/config";
import { app } from "./app";

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`API CampusPrêt sur http://localhost:${port}/api/v1`);
});