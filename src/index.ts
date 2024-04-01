import { App } from './App';

export class UpgradeStoragesTask {
  static async do(buildings: any, base: any) {
    const building = buildings.findLowestLevelByTypes([2, 3, 4, 5]);

    await base.upgradeBuilding(building.id);
  }
}

export class UpgradeProductionTask {
  public static async do(buildingsProduction: any, base: any) {
    const building = buildingsProduction.findLowestLevelByTypes([1, 2, 3, 4]);

    await base.upgradeProductionBuilding(building.id);
  }
}

const app = new App();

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

process.on('uncaughtException', async () => {
  console.info('uncaughtException signal received.');
  await app.shutdown();
  process.exit(0);
});

app.start();
