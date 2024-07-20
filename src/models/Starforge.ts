import { DateHelper } from '../utils/Date.helper';
import { User } from './User.model';

const upgradePriorityList = {
  army: [
    'a12',
    'a11',
    'a5',
    'a10',
    'a1',
    'a2',
    'a3',
    'a4',
    'a5',
    'a6',
    'a7',
    'a8',
    'a9',
  ],
  self: ['s2', 's5', 's6', 's3', 's1', 's8', 's7', 's4'],
  resources: [
    ['r9'],
    ['r5', 'r6', 'r7', 'r8'],
    ['r1', 'r2', 'r3', 'r4'],
    ['r10'],
  ],
};

export class Starforge {
  private _user: User;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public async process(): Promise<any> {
    try {
      const data = await this._user.getApi().getRPG();
      const categories = ['army', 'resources', 'self'];

      for (const category of categories) {
        await this.processCategory({
          category,
          data,
        });
      }
    } catch (e) {
      console.error(new Date(), 'Starforge:process:error', e);
    }
  }

  public async processCategory(args: {
    category: string;
    data: any;
  }): Promise<any> {
    const { category, data } = args;
    const artefactCount = data.artefacts[category];

    if (!artefactCount) {
      console.error(
        new Date(),
        'Starforge:processCategory',
        'Artefact count not found',
        artefactCount,
      );

      return;
    }

    if (artefactCount <= 0) {
      console.log(
        new Date(),
        'Starforge:processCategory',
        'No artefacts found',
        artefactCount,
      );

      return;
    }

    const training = data.rpg[category].training[0];

    if (training) {
      console.log(
        new Date(),
        'Starforge:processCategory',
        'Training already in progress',
        training.meta.name,
        training.meta.level,
        DateHelper.createReadableTimeLeftByDate(training.downgrading),
      );

      return;
    }

    const priorityList: any =
      upgradePriorityList[category as keyof typeof upgradePriorityList];

    for (const prioritySkill of priorityList) {
      if (typeof prioritySkill === 'string') {
        const artefact = data.rpg[category].skills.find(
          (artefact: any) => artefact.key === prioritySkill,
        );

        if (artefact.level >= artefact.maxLevel) {
          continue;
        }

        await this._user.getApi().trainRPG(prioritySkill);

        console.log(
          new Date(),
          'Starforge:processCategory',
          'Training',
          artefact.name,
          artefact.level,
          prioritySkill,
        );

        return;
      }

      // When there are multiple skills in the same priority then train them equally in levels
      if (Array.isArray(prioritySkill)) {
        let lowestLevel = Infinity;
        let lowestArtefact: any = null;

        for (const skillKey of prioritySkill) {
          const artefact = data.rpg[category].skills.find(
            (artefact: any) => artefact.key === skillKey,
          );

          if (artefact.level < lowestLevel) {
            lowestLevel = artefact.level;
            lowestArtefact = artefact;
          }
        }

        if (!lowestArtefact) {
          continue;
        }

        if (lowestArtefact.level >= lowestArtefact.maxLevel) {
          continue;
        }

        await this._user.getApi().trainRPG(lowestArtefact.key);

        console.log(
          new Date(),
          'Starforge:processCategory',
          'Training',
          lowestArtefact.name,
          lowestArtefact.level,
          lowestArtefact.key,
        );

        return;
      }
    }
  }
}
