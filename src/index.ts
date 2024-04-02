import { App } from './App';

const app = App.getInstance();

process.on('SIGTERM', async () => {
  console.info('SIGTERM signal received.');
  await app.shutdown();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.info('SIGINT signal received.');
  await app.shutdown();
  process.exit(0);
});

process.on('uncaughtException', async (e) => {
  console.info('uncaughtException signal received.', e);
  // await app.shutdown();
  // process.exit(0);
});

app.start();
