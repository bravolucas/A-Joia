// Adaptador de copas: usa o cadastro atual, nunca reprocessa confrontos já arquivados.
import {elencosParaLigasRapidas,prepararPartidasLigasRapidas} from '../jogador/escalacoesLigasRapido.js';
export function prepararPartidasCopaIAHistoria(c,campanha){
 const t=c?.tecnico,m=c?.mundo;
 if(t?.modalidade!=='historia'||t.motorTecnicoVersao!==2||t.tipoEquipe==='selecao'||!m?.elencosCompletos||campanha?.motorTecnicoVersao!==2||campanha.selecao||!Array.isArray(m.jogadores))return undefined;
 const nomes=new Set([...Object.keys(campanha.forcas||{}),...(campanha.pool||[]).map(p=>p.nome)]);
 const ids=new Set(m.jogadores.map(p=>String(p.id)));
 const elencos=elencosParaLigasRapidas(m.jogadores.filter(p=>nomes.has(p.clubeNome)),{atributosHistoria:true});
 const baseTemporaria=elencosParaLigasRapidas(Object.entries(m.academiasV2||{}).filter(([nome])=>nomes.has(nome)).flatMap(([nome,a])=>(a.candidatos||[]).filter(p=>p.clubeNome===nome&&p.idade>=16&&p.idade<=20&&!p.emprestimo&&!ids.has(String(p.id)))),{atributosHistoria:true});
 for(const nome of nomes)if(m.academiasV2?.[nome]||m.gestoesClubes?.[nome]?.cadastroUnificado)elencos[nome]??=[];
 const tecnicos=t.universo?.tecnicos||c.universo?.tecnicos||{};
 const motor=prepararPartidasLigasRapidas(elencos,campanha.seed,{},tecnicos,null,{emergenciaHistoria:true,baseTemporaria});
 let rodada=Math.max(1,(campanha.etapa||0)+1,(campanha.rodada||0)+1);
 // Memória transitória desta ação, sem alterar saves nem registros anteriores.
 const disputar=(a,b,simular)=>{
  const j=motor.jogar(a,b,rodada,rodada,simular,'copa:'+campanha.nome);
  rodada++;
  return {...j,casa:a.nome,fora:b.nome};
 };
 disputar.emergenciaHistoria=true;return disputar;
}
