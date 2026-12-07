"""Quadros de Recebíveis e Editais: leitura da pasta do lobby, contadores e arquivos servidos com segurança.

Run: python3 -m unittest discover -s tests
"""
import json
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "server"))

from my3dlobby import servidor  # noqa: E402
from my3dlobby.config import Config  # noqa: E402
from my3dlobby.quadros import QuadrosReader  # noqa: E402


class Stub:
    def snapshot(self):
        return {}

    def agent_ids(self):
        return []

    def start(self):
        pass

    def stop(self):
        pass


def lobby_exemplo(raiz: Path) -> Path:
    r = raiz / "financeiro" / "recebiveis"
    r.mkdir(parents=True)
    (r / "quadro.json").write_text(json.dumps({
        "atualizado_em": "2026-12-07T16:38:00-03:00",
        "totais": {"aberto": 303916.8, "vencido": 158493.48, "qtd_abertas": 67, "qtd_vencidas": 34, "pagas_30d": 124334.41,
                   "qtd_pagas_30d": 28, "divergencias": 8},
        "clientes": [{"entidade": "4111100-prefeitura", "cliente": "Prefeitura de Itambé", "uf": "PR", "qtd": 2, "notas": []}],
        "linhas": [{"id": "x"}] * 3, "divergencias": [], "pagamentos_recentes": [], "por_situacao": [], "por_empresa": []}), encoding="utf-8")
    (r / "Controle de recebiveis.xlsx").write_bytes(b"PK\x03\x04planilha")
    e = raiz / "licitacoes" / "editais" / "76205806000188-1-000120-2026"
    (e / "documentos").mkdir(parents=True)
    (e / "relatorio.html").write_text("<!DOCTYPE html><p>relatório</p>", encoding="utf-8")
    (e / "matriz.xlsx").write_bytes(b"PK\x03\x04matriz")
    (e / "documentos" / "01 - edital - edital.pdf").write_bytes(b"%PDF-1.4 edital")
    (e / "segredo.txt").write_text("não pode sair", encoding="utf-8")
    (raiz / "licitacoes" / "quadro.json").write_text(json.dumps({
        "atualizado_em": "2026-12-07T17:00:00-03:00",
        "contagem": {"triagem": 2, "fila_licitante": 1, "em_analise": 1, "analisado": 1, "descartado": 3, "erro": 0},
        "editais": [{"id": "76205806000188-1-000120-2026", "status": "analisado", "atualizado_em": "2099-01-01T00:00:00-03:00"}]}), encoding="utf-8")
    return raiz


class TestQuadrosReader(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.q = QuadrosReader(lobby_exemplo(Path(self.tmp.name)))

    def tearDown(self):
        self.tmp.cleanup()

    def test_recebiveis_sem_linhas_e_com_planilha(self):
        r = self.q.recebiveis()
        self.assertTrue(r["ok"] and r["planilha"])
        self.assertNotIn("linhas", r)
        self.assertEqual(r["totais"]["qtd_vencidas"], 34)

    def test_resumo(self):
        s = self.q.resumo()
        self.assertEqual(s["recebiveis"]["vencidas"], 34)
        self.assertEqual(s["editais"]["triagem"], 2)
        self.assertEqual(s["editais"]["fila"], 2)
        self.assertEqual(s["editais"]["relatorios_7d"], 1)

    def test_arquivos_so_da_pasta_do_edital(self):
        ident = "76205806000188-1-000120-2026"
        caminho, tipo, inline, csp = self.q.arquivo_edital(ident, "relatorio.html")
        self.assertTrue(inline and "script" not in csp and "default-src 'none'" in csp)
        self.assertEqual(self.q.arquivo_edital(ident, "documentos/01 - edital - edital.pdf")[1], "application/pdf")
        self.assertIsNone(self.q.arquivo_edital(ident, "segredo.txt"))
        self.assertIsNone(self.q.arquivo_edital(ident, "../../financeiro/recebiveis/quadro.json"))
        self.assertIsNone(self.q.arquivo_edital("../financeiro", "quadro.json"))
        self.assertIsNone(self.q.arquivo_edital(ident, "documentos/../segredo.txt"))

    def test_sem_pasta_fica_indisponivel(self):
        vazio = QuadrosReader(Path(self.tmp.name) / "nada")
        self.assertFalse(vazio.recebiveis()["disponivel"])
        self.assertFalse(vazio.editais()["ok"])
        self.assertFalse(vazio.resumo()["recebiveis"]["disponivel"])


class TestEndpoints(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        raiz = lobby_exemplo(Path(self.tmp.name))
        cfg = Config()
        cfg.lobby_dir = str(raiz)
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), servidor.make_handler(Stub(), cfg))
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
        self.base = f"http://127.0.0.1:{self.httpd.server_address[1]}"

    def tearDown(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.tmp.cleanup()

    def get(self, caminho):
        try:
            with urllib.request.urlopen(self.base + caminho, timeout=5) as r:
                return r.status, dict(r.headers), r.read()
        except urllib.error.HTTPError as e:
            return e.code, dict(e.headers), e.read()

    def test_json(self):
        code, _, corpo = self.get("/api/quadros/resumo")
        self.assertEqual(code, 200)
        self.assertEqual(json.loads(corpo)["recebiveis"]["divergencias"], 8)
        code, _, corpo = self.get("/api/editais")
        self.assertEqual(json.loads(corpo)["contagem"]["analisado"], 1)

    def test_arquivos(self):
        code, h, corpo = self.get("/api/editais/arquivo?id=76205806000188-1-000120-2026&nome=relatorio.html")
        self.assertEqual(code, 200)
        self.assertIn("default-src 'none'", h["Content-Security-Policy"])
        self.assertEqual(h["X-Content-Type-Options"], "nosniff")
        code, h, corpo = self.get("/api/recebiveis/planilha")
        self.assertEqual(code, 200)
        self.assertTrue(h["Content-Disposition"].startswith("attachment"))
        code, _, _ = self.get("/api/editais/arquivo?id=76205806000188-1-000120-2026&nome=..%2F..%2Ffinanceiro%2Frecebiveis%2Fquadro.json")
        self.assertEqual(code, 404)
        code, _, _ = self.get("/api/editais/arquivo?id=76205806000188-1-000120-2026&nome=segredo.txt")
        self.assertEqual(code, 404)


if __name__ == "__main__":
    unittest.main()
