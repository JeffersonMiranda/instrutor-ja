// URLs das bandeiras dos estados brasileiros e Distrito Federal
// As imagens devem ser quadradas e estar hospedadas em um CDN ou servidor
// Por enquanto, usando placeholders - substitua pelas URLs reais das bandeiras

const BASE_URL = "https://raw.githubusercontent.com/"; // Substitua pela URL real do repositório de imagens

export const ESTADOS_BANDEIRAS: Record<string, string> = {
  AC: `${BASE_URL}bandeiras-brasil/acre.png`, // Acre
  AL: `${BASE_URL}bandeiras-brasil/alagoas.png`, // Alagoas
  AP: `${BASE_URL}bandeiras-brasil/amapa.png`, // Amapá
  AM: `${BASE_URL}bandeiras-brasil/amazonas.png`, // Amazonas
  BA: `${BASE_URL}bandeiras-brasil/bahia.png`, // Bahia
  CE: `${BASE_URL}bandeiras-brasil/ceara.png`, // Ceará
  DF: `${BASE_URL}bandeiras-brasil/distrito-federal.png`, // Distrito Federal
  ES: `${BASE_URL}bandeiras-brasil/espirito-santo.png`, // Espírito Santo
  GO: `${BASE_URL}bandeiras-brasil/goias.png`, // Goiás
  MA: `${BASE_URL}bandeiras-brasil/maranhao.png`, // Maranhão
  MT: `${BASE_URL}bandeiras-brasil/mato-grosso.png`, // Mato Grosso
  MS: `${BASE_URL}bandeiras-brasil/mato-grosso-do-sul.png`, // Mato Grosso do Sul
  MG: `${BASE_URL}bandeiras-brasil/minas-gerais.png`, // Minas Gerais
  PA: `${BASE_URL}bandeiras-brasil/para.png`, // Pará
  PB: `${BASE_URL}bandeiras-brasil/paraiba.png`, // Paraíba
  PR: `${BASE_URL}bandeiras-brasil/parana.png`, // Paraná
  PE: `${BASE_URL}bandeiras-brasil/pernambuco.png`, // Pernambuco
  PI: `${BASE_URL}bandeiras-brasil/piaui.png`, // Piauí
  RJ: `${BASE_URL}bandeiras-brasil/rio-de-janeiro.png`, // Rio de Janeiro
  RN: `${BASE_URL}bandeiras-brasil/rio-grande-do-norte.png`, // Rio Grande do Norte
  RS: `${BASE_URL}bandeiras-brasil/rio-grande-do-sul.png`, // Rio Grande do Sul
  RO: `${BASE_URL}bandeiras-brasil/rondonia.png`, // Rondônia
  RR: `${BASE_URL}bandeiras-brasil/roraima.png`, // Roraima
  SC: `${BASE_URL}bandeiras-brasil/santa-catarina.png`, // Santa Catarina
  SP: `${BASE_URL}bandeiras-brasil/sao-paulo.png`, // São Paulo
  SE: `${BASE_URL}bandeiras-brasil/sergipe.png`, // Sergipe
  TO: `${BASE_URL}bandeiras-brasil/tocantins.png`, // Tocantins
};

// Função helper para obter a bandeira do estado
export const getEstadoBandeira = (estado: string): string => {
  return ESTADOS_BANDEIRAS[estado] || "";
};

// Nomes completos dos estados
export const ESTADOS_NOMES: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};
