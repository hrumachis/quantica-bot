import { User } from './User.model';

export class Reports {
  private _user: User;

  public constructor(args: { user: User }) {
    this._user = args.user;
  }

  // delete all reports with report.reports[].data.fromTroops.t5 === 1
  public async process() {
    await this.cleanReportPage(0);
  }

  public async cleanReportPage(page: number) {
    const result = await this._user.getApi().getReports(page);

    if (!result) {
      console.log(new Date(), 'Reports:process', page, 'No result found');

      return;
    }

    if (!result.reports.length) {
      console.log(new Date(), 'Reports:process', page, 'No reports found');

      return;
    }

    const reportsToDelete = result.reports.filter((report: any) => {
      if (!report.data.fromTroops) {
        return false;
      }

      if (!report.message.includes('Attacked')) {
        return false;
      }

      for (let i = 1; i <= 10; i++) {
        const key = 't' + i;
        const fromTroops = report.data.fromTroops[key];

        if (fromTroops === undefined) {
          return false;
        }

        if (typeof fromTroops !== 'number') {
          return false;
        }

        if (fromTroops > 1) {
          return false;
        }
      }

      return true;
    });

    if (reportsToDelete.length === 0) {
      if (result.maxPage >= page + 1) {
        await this.cleanReportPage(page + 1);

        return;
      }

      return;
    }

    console.log(
      new Date(),
      'Reports:process',
      page,
      'Deleting',
      reportsToDelete.length,
      'reports',
    );

    const ids = reportsToDelete.map((report: any) => report.id);

    await this._user.getApi().deleteReportsByIds(ids);

    if (result.maxPage >= page + 1) {
      await this.cleanReportPage(page);
    }
  }
}
