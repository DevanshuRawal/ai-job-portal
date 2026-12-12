import path from "path";
import fs from "fs";

const uploadDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export const storageConfig = {
  uploadDir,
  maxFileSizeBytes: 5 * 1024 * 1024,
};
