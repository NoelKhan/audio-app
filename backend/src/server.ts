import 'dotenv/config'; // First, so every module below sees the settings.
import { createApp } from './app';
import { connectDB } from './config/database';

const start = async (): Promise<void> => {
  const app = createApp();
  await connectDB();
  const port = Number(process.env.PORT) || 5001;
  app.listen(port, () => console.log(`My Personal DJ API running on port ${port}`));
};

start().catch((err) => {
  console.error(`The server could not start: ${err.message}`);
  process.exit(1);
});
