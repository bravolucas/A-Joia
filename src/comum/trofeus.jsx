import React from "react";
import { logoCompeticao } from "./arte.js";
import { imagemEstadualCommons } from "./arteCompeticoes.js";
import { svgDaTaca, metalDaTaca } from "./tacas.js";
import { chaveCompeticao } from "./arteCompeticoes.js";
import { FOTOS_PREMIOS, FotoPremio } from "./fotosPremios.jsx";

/* O acervo apresenta a taça da competição quando existe uma imagem licenciada.
   As demais usam uma silhueta original do A JOIA, definida pelo tipo e nome. */

const METAIS = {
  ouro: ["#FFF1B8", "#E3B93B", "#8E6F00"],
  prata: ["#FFFFFF", "#C7CDD6", "#6C7470"],
  bronze: ["#F3C49A", "#C27A44", "#6B4320"],
};

/* Taças: cada competição tem a sua, gerada em tacas.js a partir do nome. */
export function TacaCompeticao({ tipo = "liga", size = 40, nome = null, preferirTaca = false }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [imagensFalharam, setImagensFalharam] = React.useState([]);
  const premio = tipo === 'premio' && nome ? FOTOS_PREMIOS[chaveCompeticao(nome)] : null;
  if (premio && !preferirTaca && !imagensFalharam.includes(premio.src)) return <FotoPremio foto={premio} size={size} onError={() => setImagensFalharam(anteriores => [...anteriores, premio.src])} />;
  // Imagem da taça da competição; algumas são fornecidas pelo autor do jogo.
  const local = nome ? logoCompeticao(nome) : null;
  const externa = nome ? imagemEstadualCommons(nome) : null;
  const logo = [local, externa].find(src => src && !imagensFalharam.includes(src));
  if (logo && !preferirTaca) return <img key={logo} src={logo} data-origem-taca={logo === local ? "acervo-local" : "commons"} onError={() => setImagensFalharam(anteriores => anteriores.includes(logo) ? anteriores : [...anteriores, logo])} loading="lazy" decoding="async" alt="" aria-hidden="true" className="shrink-0 object-contain select-none vf-revelar" draggable="false" style={{ width: size, height: size * 1.2, filter: "drop-shadow(0 2px 6px rgba(0,0,0,.5))" }} />;
  const brilho = METAIS[metalDaTaca(tipo, nome) === "bronze" ? "bronze" : metalDaTaca(tipo, nome) === "ouro" ? "ouro" : "prata"][1];
  const sombra = { filter: `drop-shadow(0 ${Math.max(2, size / 20)}px ${Math.max(4, size / 7)}px rgba(0,0,0,.55)) drop-shadow(0 0 ${Math.max(4, size / 6)}px ${brilho}55)` };
  const html = svgDaTaca(tipo, nome).replaceAll("__ID__", `t${uid}`);
  return <span data-origem-taca="ilustracao-original" aria-hidden="true" className="shrink-0 inline-block select-none vf-cup-stage vf-revelar" style={{ width: size, height: size * 1.2, ...sombra }} dangerouslySetInnerHTML={{ __html: html }} />;
}
