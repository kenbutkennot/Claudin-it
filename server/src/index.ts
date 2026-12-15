import { createApp } from './app';
import { seed } from './data/seed';
import { Store } from './store';

const PORT = Number(process.env.PORT ?? 3001);
const HOST = '127.0.0.1'; // local machine only (hackathon rule: no public hosting)

const store = new Store();
seed(store);

createApp(store).listen(PORT, HOST, () => {
  console.log(`API on http://${HOST}:${PORT} with ${store.agents.length} agents, ${store.incidents.length} incidents seeded`);
});
