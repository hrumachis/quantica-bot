export enum CENTER_BUILDING_TYPE {
  EmptySpot = 0,
  Central = 1,
  CarbonStorage = 2,
  TitaniumStorage = 3,
  AntimatterStorage = 4,
  DarkEssenceStorage = 5,
  DiamondsStorage = 6,
  DioxideStorage = 7,
  GravitonsStorage = 8,
  DarkMatterStorage = 9,
  Converter = 10,
  BasicDiscounter = 15,
  AscendedDiscounter = 16,
  CarbonBooster = 20,
  TitaniumBooster = 21,
  AntimatterBooster = 22,
  DarkEssenceBooster = 23,
  Army = 26,
  Laboratory = 28,
  Transcom = 30,
  ExpensionHouse = 32,
  Hospital = 34,
}

export enum BUILDING_NAME {
  '_1' = 'Central',
  '_2' = 'Carbon storage',
  '_3' = 'Titanium storage',
  '_4' = 'Antimatter storage',
  '_5' = 'Dark essence storage',
  '_6' = 'Diamonds storage',
  '_7' = 'Dioxide storage',
  '_8' = 'Gravitons storage',
  '_9' = 'Dark matter storage',
  '_10' = 'Converter',
  '_15' = 'Basic discounter',
  '_16' = 'Ascended discounter',
  '_20' = 'Carbon booster',
  '_21' = 'Titanium booster',
  '_22' = 'Antimatter booster',
  '_23' = 'Dark essence booster',
  '_26' = 'Army',
  '_30' = 'Transcom',
  '_32' = 'Expension house',
  '_34' = 'Hospital',
}

export enum MINE_BUILDING_TYPE {
  EmptySpot = 0,
  CarbonMine = 1,
  TitaniumMine = 2,
  AntimatterExtractor = 3,
  DarkEssenceCollector = 4,
  DiamondsMine = 5,
  DioxideMine = 6,
  GravitonsCollector = 7,
  DarkMatterCollector = 8,
}

export enum BUILDING_PRODUCTION_NAME {
  '_1' = 'Carbon mine',
  '_2' = 'Titanium mine',
  '_3' = 'Antimatter extractor',
  '_4' = 'Dark essence collector',
  '_5' = 'Diamonds mine',
  '_6' = 'Dioxide mine',
  '_7' = 'Gravitons collector',
  '_8' = 'Dark matter collector',
}

export enum POTION_NAME {
  '_1' = 'Luck potion',
  '_19' = 'Bending potion',
}

export type ITroopTypes =
  | 't1'
  | 't2'
  | 't3'
  | 't4'
  | 't5'
  | 't6'
  | 't7'
  | 't8'
  | 't9'
  | 't10';
