
import "dotenv/config";
import app from "./app.js";
import { startAnalysisWorker } from "./modules/analysis/analysis.worker.js";

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`RepoMind API running on http://localhost:${PORT}`);
  startAnalysisWorker();
});
