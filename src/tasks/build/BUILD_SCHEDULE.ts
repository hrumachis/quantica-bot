import { CENTER_BUILDING_TYPE } from '../../constants';

export const BUILD_SCHEDULE = [
  {
    type: CENTER_BUILDING_TYPE.Central,
    queue: 1,
  },
  {
    type: CENTER_BUILDING_TYPE.Transcom,
    queue: 6,
  },
  {
    type: CENTER_BUILDING_TYPE.BasicDiscounter,
    queue: 7,
  },
  {
    type: CENTER_BUILDING_TYPE.CarbonBooster,
    queue: 12,
  },
  {
    type: CENTER_BUILDING_TYPE.TitaniumBooster,
    queue: 13,
  },
  {
    type: CENTER_BUILDING_TYPE.AntimatterBooster,
    queue: 14,
  },
  {
    type: CENTER_BUILDING_TYPE.DarkEssenceBooster,
    queue: 15,
  },
  {
    type: CENTER_BUILDING_TYPE.ExpensionHouse,
    queue: 16,
    onlyMain: true,
  },
  {
    type: CENTER_BUILDING_TYPE.Laboratory,
    onlySubBase: true,
    queue: 20,
  },
  {
    type: CENTER_BUILDING_TYPE.Army,
    queue: 21,
  },
  {
    type: CENTER_BUILDING_TYPE.Converter,
    queue: 22,
    onlyMain: true,
  },
];
