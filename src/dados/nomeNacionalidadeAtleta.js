import {NACIONALIDADES} from './data.js';

// Países presentes nos elencos reais sem seleção jogável no calendário atual.
const NOMES_ADICIONAIS = {
  ALB: 'Albânia',
  ARM: 'Armênia',
  BFA: 'Burkina Faso',
  CAF: 'República Centro-Africana',
  CPV: 'Cabo Verde',
  DOM: 'República Dominicana',
  FIN: 'Finlândia',
  GAB: 'Gabão',
  GEO: 'Geórgia',
  GLP: 'Guadalupe',
  GNB: 'Guiné-Bissau',
  GUI: 'Guiné',
  IDN: 'Indonésia',
  KOS: 'Kosovo',
  LUX: 'Luxemburgo',
  MKD: 'Macedônia do Norte',
  MLI: 'Mali',
  MNE: 'Montenegro',
  MOZ: 'Moçambique',
  UKR: 'Ucrânia',
  UZB: 'Uzbequistão',
  VEN: 'Venezuela',
};

const NOMES = new Map([
  ...NACIONALIDADES.map(({id, label}) => [id, label]),
  ...Object.entries(NOMES_ADICIONAIS),
]);

export function nomeNacionalidadeAtleta(nac) {
  return NOMES.get(nac) || nac || 'Nacionalidade não confirmada';
}
