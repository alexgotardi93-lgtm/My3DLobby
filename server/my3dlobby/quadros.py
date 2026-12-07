"""Quadros do escritório, lidos da pasta do lobby (somente leitura):

  Recebíveis  <lobby>/financeiro/recebiveis/quadro.json   (Financeiro: notas x portais da transparência)
  Editais     <lobby>/licitacoes/quadro.json              (Buscador no PNCP -> Licitante -> Alex)

  GET /api/quadros/resumo            -> contadores para os botões da barra de baixo
  GET /api/recebiveis                -> o quadro de recebíveis (clientes, notas, divergências, pagamentos)
  GET /api/recebiveis/planilha       -> "Controle de recebiveis.xlsx" (download)
  GET /api/editais                   -> o quadro de editais (triagem, fila do Licitante, relatórios)
  GET /api/editais/arquivo?id=&nome= -> relatorio.html (inline, sem script), matriz.xlsx ou um documento do edital

Nada aqui escreve: quem gera os quadros são os próprios agentes (recebiveis / licitacoes). Só arquivos dentro da
pasta de cada edital podem ser servidos, e o relatório HTML vai com uma CSP que proíbe script.
"""
from __future__ import annotations

import json
import re
import threading
from datetime import datetime, timedelta
from pathlib import Path

ID_EDITAL = re.compile(r"^[0-9A-Za-z][0-9A-Za-z-]{5,90}$")
CSP_RELATORIO = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"
TIPOS = {".pdf": "application/pdf", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
         ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".zip": "application/zip",
         ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".json": "application/json"}


class QuadrosReader:
    def __init__(self, lobby: Path):
        self.lobby = Path(lobby).expanduser()
        self._cache: dict[Path, tuple[float, dict]] = {}
        self._lock = threading.Lock()

    # ---- leitura com cache por data de modificação
    def _ler(self, caminho: Path) -> dict | None:
        try:
            mtime = caminho.stat().st_mtime
        except OSError:
            return None
        with self._lock:
            hit = self._cache.get(caminho)
            if hit and hit[0] == mtime:
                return hit[1]
        try:
            dados = json.loads(caminho.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return None
        with self._lock:
            self._cache[caminho] = (mtime, dados)
        return dados

    @property
    def pasta_recebiveis(self) -> Path:
        return self.lobby / "financeiro" / "recebiveis"

    @property
    def pasta_licitacoes(self) -> Path:
        return self.lobby / "licitacoes"

    def recebiveis(self) -> dict:
        q = self._ler(self.pasta_recebiveis / "quadro.json")
        if not q:
            return {"ok": False, "disponivel": False, "erro": "o Financeiro ainda não gerou o quadro de recebíveis"}
        out = {k: v for k, v in q.items() if k != "linhas"}  # as notas já vêm dentro de cada cliente
        out.update({"ok": True, "disponivel": True,
                    "planilha": (self.pasta_recebiveis / "Controle de recebiveis.xlsx").exists()})
        return out

    def editais(self) -> dict:
        q = self._ler(self.pasta_licitacoes / "quadro.json")
        if not q:
            return {"ok": False, "disponivel": False, "erro": "o Buscador ainda não rodou"}
        return {**q, "ok": True, "disponivel": True}

    def resumo(self) -> dict:
        r = self._ler(self.pasta_recebiveis / "quadro.json") or {}
        e = self._ler(self.pasta_licitacoes / "quadro.json") or {}
        tot = r.get("totais") or {}
        cont = e.get("contagem") or {}
        recentes = 0
        limite = datetime.now().astimezone() - timedelta(days=7)
        for ed in e.get("editais") or []:
            if ed.get("status") == "analisado":
                try:
                    if datetime.fromisoformat(str(ed.get("atualizado_em"))) >= limite:
                        recentes += 1
                except ValueError:
                    pass
        return {
            "recebiveis": {"disponivel": bool(r), "vencidas": tot.get("qtd_vencidas", 0), "valor_vencido": tot.get("vencido", 0),
                           "divergencias": tot.get("divergencias", 0), "atualizado_em": r.get("atualizado_em")},
            "editais": {"disponivel": bool(e), "triagem": cont.get("triagem", 0), "fila": cont.get("fila_licitante", 0) + cont.get("em_analise", 0),
                        "relatorios_7d": recentes, "atualizado_em": e.get("atualizado_em")},
        }

    # ---- arquivos
    def planilha(self) -> tuple[Path, str, bool, str] | None:
        p = self.pasta_recebiveis / "Controle de recebiveis.xlsx"
        return (p, TIPOS[".xlsx"], False, "") if p.is_file() else None

    def arquivo_edital(self, ident: str, nome: str) -> tuple[Path, str, bool, str] | None:
        """(caminho, content-type, inline?, csp) ou None se não for permitido ou não existir."""
        if not ID_EDITAL.match(ident or "") or not nome or "\x00" in nome:
            return None
        base = (self.pasta_licitacoes / "editais" / ident).resolve()
        alvo = (base / nome).resolve()
        if base not in alvo.parents or not alvo.is_file():
            return None
        rel = alvo.relative_to(base).as_posix()
        if rel == "relatorio.html":
            return alvo, "text/html; charset=utf-8", True, CSP_RELATORIO
        if rel in ("relatorio.md", "matriz.xlsx", "ficha.md", "analise.json") or rel.startswith("documentos/"):
            ext = alvo.suffix.lower()
            tipo = TIPOS.get(ext, "application/octet-stream")
            return alvo, tipo, ext == ".pdf", ""
        return None


class QuadrosDemo(QuadrosReader):
    """Dados de exemplo para o modo demonstração (sem a pasta do escritório)."""

    def __init__(self):
        super().__init__(Path("/nao/existe"))

    def recebiveis(self) -> dict:
        notas = [{"id": "d1", "nf": "137", "empresa": "bpg", "valor": 3461.73, "emissao": "2026-11-23", "vencimento": "2026-12-21",
                  "situacao": "liquidada", "rotulo": "Liquidada - aguardando pagamento", "dias_atraso": 0, "empenho": "11728/2026",
                  "liquidacao": "1", "data_pagamento": None, "previsao_pagamento": None, "divergencia": "", "fonte": "portal (elotech)"},
                 {"id": "d2", "nf": "100", "empresa": "bpg", "valor": 3461.73, "emissao": "2026-10-26", "vencimento": "2026-11-24",
                  "situacao": "liquidada", "rotulo": "Liquidada - aguardando pagamento", "dias_atraso": 13, "empenho": "10782/2026",
                  "liquidacao": "1", "data_pagamento": None, "previsao_pagamento": None, "divergencia": "", "fonte": "portal (elotech)"}]
        return {"ok": True, "disponivel": True, "demo": True, "atualizado_em": datetime.now().astimezone().isoformat(timespec="seconds"),
                "totais": {"aberto": 6923.46, "vencido": 3461.73, "qtd_abertas": 2, "qtd_vencidas": 1, "a_vencer_7d": 0, "qtd_a_vencer_7d": 0,
                           "pagas_30d": 3461.73, "qtd_pagas_30d": 1, "divergencias": 0},
                "por_situacao": [{"situacao": "liquidada", "rotulo": "Liquidada - aguardando pagamento", "qtd": 2, "valor": 6923.46}],
                "por_empresa": [{"empresa": "BPG Sistemas", "aberto": 6923.46, "vencido": 3461.73, "qtd": 2}],
                "clientes": [{"entidade": "demo", "cliente": "Prefeitura de Exemplo", "uf": "PR", "aberto": 6923.46, "vencido": 3461.73,
                              "maior_atraso": 13, "qtd": 2, "empresas": ["BPG Sistemas"], "verificacao": "lido do portal", "erro": "", "notas": notas}],
                "pagamentos_recentes": [], "divergencias": [], "manuais_pendentes": 0, "planilha": False}

    def editais(self) -> dict:
        return {"ok": True, "disponivel": True, "demo": True, "atualizado_em": datetime.now().astimezone().isoformat(timespec="seconds"),
                "contagem": {"triagem": 1, "fila_licitante": 0, "em_analise": 0, "analisado": 1, "descartado": 0, "erro": 0},
                "editais": [{"id": "demo-1", "status": "analisado", "rotulo": "Relatório pronto", "orgao": "MUNICÍPIO DE EXEMPLO", "municipio": "Exemplo",
                             "uf": "PR", "objeto": "Licenciamento de sistema de gestão em saúde com prontuário eletrônico", "valor": 480000.0,
                             "abertura": "2026-12-28T09:00", "dias_para_abertura": 20, "plataforma": "Licitanet", "link_pncp": "https://pncp.gov.br/app/editais",
                             "produto": "vitalcore", "produto_nome": "VitalCore", "pontos": 61, "recomendacao": "participar_com_ressalvas",
                             "percentuais": {"atende_pct": 78, "parcial_pct": 12, "nao_atende_pct": 6, "a_confirmar_pct": 4, "total": 50}, "poc": True,
                             "relatorio": "", "matriz": "", "documentos": [], "atualizado_em": datetime.now().astimezone().isoformat(timespec="seconds")},
                            {"id": "demo-2", "status": "triagem", "rotulo": "Novo — triagem do Buscador", "orgao": "CÂMARA MUNICIPAL DE EXEMPLO",
                             "municipio": "Exemplo", "uf": "SC", "objeto": "Plataforma de protocolo eletrônico e processo administrativo digital",
                             "valor": 96000.0, "abertura": "2026-12-19T10:00", "dias_para_abertura": 11, "produto": "econsultec",
                             "produto_nome": "eConsultec", "pontos": 35, "documentos": []}],
                "ultima_busca": None}

    def resumo(self) -> dict:
        return {"recebiveis": {"disponivel": True, "vencidas": 1, "valor_vencido": 3461.73, "divergencias": 0},
                "editais": {"disponivel": True, "triagem": 1, "fila": 0, "relatorios_7d": 1}}

    def planilha(self):
        return None

    def arquivo_edital(self, ident, nome):
        return None
