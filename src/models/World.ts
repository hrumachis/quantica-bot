import { User } from './User.model';

export class World {
  private _user: User;
  private _searchRadius = 16;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  public async findWeakestComet(args: { baseId: number }): Promise<any> {
    try {
      console.log(new Date(), 'findWeakestComet', this._searchRadius);

      const result = await this._user.getApi().getWeakestTargets({
        baseId: args.baseId,
        filter: 'comets',
        radius: this._searchRadius,
        strongest: false,
      });

      if (result.targets.length <= 0) {
        this._searchRadius += 1;

        if (this._searchRadius > 50) {
          console.log(
            new Date(),
            'findWeakestComet:searchRadiusExceeded',
            this._searchRadius,
          );

          this._searchRadius = 50;

          return null;
        }

        return await this.findWeakestComet(args);
      }

      return result.targets[0];
    } catch (e) {
      console.error(new Date(), 'findWeakestComet:error', e);
    }
  }
}
