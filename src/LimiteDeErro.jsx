import React from "react";

/* Depois de uma publicação, a página já aberta pede arquivos que não existem mais. Não é defeito
   da carreira: basta carregar a versão nova. A mensagem muda conforme o navegador. */
export const faltouArquivo = erro => /Unable to preload CSS|dynamically imported module|Importing a module script failed|error loading dynamically/i.test(erro?.message || "");
const atualizar = () => window.atualizarAJoia ? window.atualizarAJoia() : window.location.reload();

/* Quando algo quebra durante a renderização, o React apaga a tela inteira e
   não diz nada. Este componente intercepta o erro e mostra o que aconteceu,
   com opção de voltar pro último save em vez de perder a carreira. */
export default class LimiteDeErro extends React.Component {
  constructor(props) {
    super(props);
    this.state = { erro: null, pilha: null };
  }

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  componentDidCatch(erro, info) {
    this.setState({ pilha: info?.componentStack || null });
    // deixa registrado no console pra quem quiser investigar (F12)
    console.error("A JOIA — erro capturado:", erro, info);
  }

  copiarRelatorio = () => {
    const txt = [
      "=== A JOIA — relatório de erro ===",
      "Mensagem: " + (this.state.erro?.message || "desconhecida"),
      "",
      "Pilha do erro:",
      this.state.erro?.stack || "(sem pilha)",
      "",
      "Componentes:",
      this.state.pilha || "(sem informação)",
    ].join("\n");
    try {
      navigator.clipboard.writeText(txt);
      alert("Relatório copiado. Cole aqui na conversa que eu resolvo.");
    } catch {
      alert(txt);
    }
  };

  render() {
    if (!this.state.erro) return this.props.children;
    if (faltouArquivo(this.state.erro)) return (
      <div role="alert" style={{ minHeight: "100vh", background: "#071321", color: "#e4edf6", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 460, width: "100%", background: "#0a1626", border: "1px solid #2b4460", borderRadius: 12, padding: 24 }}>
          <h1 style={{ fontSize: 21, fontWeight: 800, margin: "0 0 10px", color: "#fff" }}>Saiu uma versão nova do jogo</h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, margin: "0 0 18px", color: "#a5b8cc" }}>Esta página estava aberta com a versão anterior e não conseguiu carregar esta tela. Suas carreiras salvas continuam guardadas. Se o aviso voltar, confira a internet.</p>
          <button onClick={atualizar} style={{ width: "100%", minHeight: 48, background: "#9BDEFF", color: "#071321", fontWeight: 800, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 15 }}>Atualizar e continuar</button>
        </div>
      </div>
    );
    const msg = this.state.erro?.message || "erro desconhecido";
    return (
      <div style={{ minHeight: "100vh", background: "#09090b", color: "#e4e4e7", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 640, width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(214,72,63,0.4)", borderRadius: 10, padding: 24 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "#D6483F", marginBottom: 8 }}>⚠️ O jogo travou</div>
          <h1 style={{ fontSize: 20, fontWeight: 900, margin: "0 0 12px" }}>Alguma coisa quebrou na hora de desenhar a tela</h1>
          <p style={{ fontSize: 13, lineHeight: 1.6, color: "#a1a1aa", margin: "0 0 16px" }}>
            Sua carreira salva <strong style={{ color: "#9BDEFF" }}>não foi perdida</strong>. Você pode recarregar e continuar do último save.
          </p>

          <div style={{ background: "#0a0a0a", border: "1px solid #27272a", borderRadius: 6, padding: 12, marginBottom: 16 }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#71717a", marginBottom: 6 }}>Erro</div>
            <code style={{ fontSize: 12, color: "#ff9d97", wordBreak: "break-word" }}>{msg}</code>
            {this.state.erro?.stack && (
              <>
                <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#71717a", margin: "10px 0 6px" }}>Onde aconteceu</div>
                <pre style={{ fontSize: 10.5, color: "#a1a1aa", whiteSpace: "pre-wrap", margin: 0, maxHeight: 160, overflow: "auto" }}>
                  {this.state.erro.stack.split("\n").slice(0, 6).join("\n")}
                </pre>
              </>
            )}
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => window.location.reload()} style={{ flex: 1, minWidth: 150, padding: "10px 16px", background: "#9BDEFF", color: "#0a0a0a", fontWeight: 800, border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>
              ↻ Recarregar e continuar
            </button>
            <button onClick={this.copiarRelatorio} style={{ flex: 1, minWidth: 150, padding: "10px 16px", background: "transparent", color: "#e4e4e7", border: "1px solid #3f3f46", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>
              📋 Copiar relatório
            </button>
          </div>
          <p style={{ fontSize: 11, color: "#52525b", marginTop: 14, marginBottom: 0 }}>
            Se puder, copie o relatório e me mande — com ele dá pra corrigir a causa exata.
          </p>
        </div>
      </div>
    );
  }
}
