"use client";

import React, { useEffect, useMemo, useState } from "react";

type Etapa = "Lead novo" | "Qualificação" | "Negociação" | "Proposta" | "Fechado";
type AbaInferior = "pipeline" | "atividades" | "tarefas";
type AbaDetalhe = "visao" | "historico" | "dados";
type MenuAtivo = "dashboard" | "empresas" | "pipeline" | "atividades" | "relatorios";

type Empresa = {
  id: number;
  nome: string;
  segmento: string;
  responsavel: string;
  telefone: string;
  email: string;
  cidade: string;
  etapa: Etapa;
  valor: number;
  ultimaInteracao: string;
  origem: string;
  score: number;
  observacoes: string[];
};

type Atividade = {
  id: number;
  empresaId: number;
  texto: string;
  data: string;
};

type Tarefa = {
  id: number;
  titulo: string;
  prazo: string;
  concluida: boolean;
};

type MetaMensal = {
  objetivo: number;
  valorFechadoManual: number;
};

const STORAGE_KEY = "agencia-silva-crm-v4";

const empresasIniciais: Empresa[] = [
  {
    id: 1,
    nome: "Zéboleia",
    segmento: "Transportes",
    responsavel: "Leonardo Souza",
    telefone: "(47) 99999-1000",
    email: "leonardo@zeboleia.com.br",
    cidade: "Joinville, SC",
    etapa: "Negociação",
    valor: 9300,
    ultimaInteracao: "Hoje, 09:15",
    origem: "Prospecção ativa",
    score: 84,
    observacoes: [
      "Cliente demonstrou interesse em captação de leads qualificados.",
      "Solicitou proposta com SLA de atendimento e cadência comercial.",
      "Próximo passo: alinhar fechamento na quinta-feira às 14h.",
    ],
  },
  {
    id: 2,
    nome: "Quimiflex Resinas",
    segmento: "Indústria química",
    responsavel: "Mariana Rocha",
    telefone: "(47) 99999-2000",
    email: "mariana@quimiflex.com.br",
    cidade: "Araquari, SC",
    etapa: "Qualificação",
    valor: 5700,
    ultimaInteracao: "Ontem, 17:40",
    origem: "Indicação",
    score: 71,
    observacoes: [
      "Precisa de operação dedicada para expansão comercial no Sul.",
      "Retornar com proposta ajustada.",
    ],
  },
  {
    id: 3,
    nome: "AgroVia Transportes",
    segmento: "Agronegócio",
    responsavel: "Paulo Nunes",
    telefone: "(41) 99999-3000",
    email: "paulo@agrovia.com.br",
    cidade: "Curitiba, PR",
    etapa: "Proposta",
    valor: 8000,
    ultimaInteracao: "Seg, 11:00",
    origem: "Outbound",
    score: 78,
    observacoes: [
      "Interesse em SDR + closer.",
      "Boa aderência para operação com metas semanais.",
    ],
  },
  {
    id: 4,
    nome: "PlastPrime",
    segmento: "Termoplásticos",
    responsavel: "Juliana Costa",
    telefone: "(47) 99999-4000",
    email: "juliana@plastprime.com.br",
    cidade: "Blumenau, SC",
    etapa: "Fechado",
    valor: 7900,
    ultimaInteracao: "Sex, 15:22",
    origem: "Reativação",
    score: 91,
    observacoes: ["Contrato ativo.", "Solicitar case e indicação em 30 dias."],
  },
];

const atividadesIniciais: Atividade[] = [
  { id: 1, empresaId: 1, texto: "Ligação realizada com o decisor.", data: "Hoje, 09:15" },
  { id: 2, empresaId: 2, texto: "Follow-up com proposta ajustada.", data: "Ontem, 17:40" },
  { id: 3, empresaId: 3, texto: "Proposta enviada para análise.", data: "Seg, 11:00" },
];

const tarefasIniciais: Tarefa[] = [
  { id: 1, titulo: "Enviar proposta final para Zéboleia", prazo: "Hoje", concluida: false },
  { id: 2, titulo: "Atualizar follow-up da Quimiflex", prazo: "Hoje", concluida: false },
  { id: 3, titulo: "Pedir documentos da PlastPrime", prazo: "Amanhã", concluida: true },
];

const metaInicial: MetaMensal = {
  objetivo: 30000,
  valorFechadoManual: 21200,
};

const etapas: Etapa[] = ["Lead novo", "Qualificação", "Negociação", "Proposta", "Fechado"];

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function corEtapa(etapa: Etapa) {
  switch (etapa) {
    case "Lead novo":
      return "bg-sky-500/15 text-sky-300 border-sky-500/20";
    case "Qualificação":
      return "bg-violet-500/15 text-violet-300 border-violet-500/20";
    case "Negociação":
      return "bg-amber-500/15 text-amber-300 border-amber-500/20";
    case "Proposta":
      return "bg-orange-500/15 text-orange-300 border-orange-500/20";
    case "Fechado":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/20";
    default:
      return "bg-zinc-500/15 text-zinc-300 border-zinc-500/20";
  }
}

function scoreCor(score: number) {
  if (score >= 85) return "bg-emerald-500";
  if (score >= 70) return "bg-amber-500";
  return "bg-rose-500";
}

function CardMetrica({
  titulo,
  valor,
  detalhe,
}: {
  titulo: string;
  valor: string;
  detalhe: string;
}) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5">
      <p className="text-sm text-zinc-400">{titulo}</p>
      <h3 className="mt-2 text-2xl font-semibold text-white">{valor}</h3>
      <p className="mt-1 text-xs text-zinc-500">{detalhe}</p>
    </div>
  );
}

function MenuButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-2xl px-4 py-3 text-left text-sm ${
        active
          ? "bg-white font-semibold text-zinc-950"
          : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

export default function Page() {
  const [carregado, setCarregado] = useState(false);
  const [busca, setBusca] = useState("");
  const [menuAtivo, setMenuAtivo] = useState<MenuAtivo>("dashboard");

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [atividades, setAtividades] = useState<Atividade[]>([]);
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [metaMensal, setMetaMensal] = useState<MetaMensal>(metaInicial);
  const [empresaSelecionadaId, setEmpresaSelecionadaId] = useState<number>(1);

  const [abaDetalhe, setAbaDetalhe] = useState<AbaDetalhe>("visao");
  const [abaInferior, setAbaInferior] = useState<AbaInferior>("pipeline");

  const [mostrarNovaEmpresa, setMostrarNovaEmpresa] = useState(false);
  const [mostrarEditarEmpresa, setMostrarEditarEmpresa] = useState(false);
  const [mostrarRegistrarAtividade, setMostrarRegistrarAtividade] = useState(false);
  const [mostrarAcoes, setMostrarAcoes] = useState(false);
  const [mostrarEditarMeta, setMostrarEditarMeta] = useState(false);

  const [novoNome, setNovoNome] = useState("");
  const [novoSegmento, setNovoSegmento] = useState("");
  const [novoResponsavel, setNovoResponsavel] = useState("");
  const [novoTelefone, setNovoTelefone] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novoCidade, setNovoCidade] = useState("");
  const [novoEtapa, setNovoEtapa] = useState<Etapa>("Lead novo");
  const [novoValor, setNovoValor] = useState("");
  const [novaOrigem, setNovaOrigem] = useState("");

  const [textoAtividade, setTextoAtividade] = useState("");

  const [metaObjetivoInput, setMetaObjetivoInput] = useState("");
  const [metaFechadoInput, setMetaFechadoInput] = useState("");

  useEffect(() => {
    const salvo = localStorage.getItem(STORAGE_KEY);

    if (salvo) {
      const dados = JSON.parse(salvo);
      setEmpresas(dados.empresas || empresasIniciais);
      setAtividades(dados.atividades || atividadesIniciais);
      setTarefas(dados.tarefas || tarefasIniciais);
      setMetaMensal(dados.metaMensal || metaInicial);
      setEmpresaSelecionadaId((dados.empresas?.[0]?.id ?? empresasIniciais[0].id) as number);
    } else {
      setEmpresas(empresasIniciais);
      setAtividades(atividadesIniciais);
      setTarefas(tarefasIniciais);
      setMetaMensal(metaInicial);
      setEmpresaSelecionadaId(empresasIniciais[0].id);
    }

    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        empresas,
        atividades,
        tarefas,
        metaMensal,
      })
    );
  }, [empresas, atividades, tarefas, metaMensal, carregado]);

  const empresaSelecionada =
    empresas.find((empresa) => empresa.id === empresaSelecionadaId) || empresas[0];

  const empresasFiltradas = useMemo(() => {
    return empresas.filter((empresa) => {
      const texto = [
        empresa.nome,
        empresa.segmento,
        empresa.responsavel,
        empresa.cidade,
        empresa.origem,
        empresa.etapa,
      ]
        .join(" ")
        .toLowerCase();

      return texto.includes(busca.toLowerCase());
    });
  }, [empresas, busca]);

  const pipelineAberto = useMemo(() => {
    return empresas
      .filter((item) => item.etapa !== "Fechado")
      .reduce((acc, item) => acc + item.valor, 0);
  }, [empresas]);

  const fechadosCalculado = useMemo(() => {
    return empresas
      .filter((item) => item.etapa === "Fechado")
      .reduce((acc, item) => acc + item.valor, 0);
  }, [empresas]);

  const fechadosExibicao = metaMensal.valorFechadoManual > 0 ? metaMensal.valorFechadoManual : fechadosCalculado;

  const percentualMeta =
    metaMensal.objetivo > 0
      ? Math.min(Math.round((fechadosExibicao / metaMensal.objetivo) * 100), 100)
      : 0;

  const faltanteMeta = Math.max(metaMensal.objetivo - fechadosExibicao, 0);

  const atividadesDaEmpresa = atividades.filter(
    (atividade) => atividade.empresaId === empresaSelecionada?.id
  );

  function limparFormulario() {
    setNovoNome("");
    setNovoSegmento("");
    setNovoResponsavel("");
    setNovoTelefone("");
    setNovoEmail("");
    setNovoCidade("");
    setNovoEtapa("Lead novo");
    setNovoValor("");
    setNovaOrigem("");
  }

  function abrirEditarEmpresa() {
    if (!empresaSelecionada) return;
    setNovoNome(empresaSelecionada.nome);
    setNovoSegmento(empresaSelecionada.segmento);
    setNovoResponsavel(empresaSelecionada.responsavel);
    setNovoTelefone(empresaSelecionada.telefone);
    setNovoEmail(empresaSelecionada.email);
    setNovoCidade(empresaSelecionada.cidade);
    setNovoEtapa(empresaSelecionada.etapa);
    setNovoValor(String(empresaSelecionada.valor));
    setNovaOrigem(empresaSelecionada.origem);
    setMostrarEditarEmpresa(true);
  }

  function salvarNovaEmpresa() {
    if (!novoNome || !novoResponsavel) return;

    const novaEmpresa: Empresa = {
      id: Date.now(),
      nome: novoNome,
      segmento: novoSegmento || "Não informado",
      responsavel: novoResponsavel,
      telefone: novoTelefone || "-",
      email: novoEmail || "-",
      cidade: novoCidade || "-",
      etapa: novoEtapa,
      valor: Number(novoValor || 0),
      ultimaInteracao: "Agora",
      origem: novaOrigem || "Manual",
      score: 60,
      observacoes: ["Empresa cadastrada manualmente."],
    };

    setEmpresas((prev) => [novaEmpresa, ...prev]);
    setEmpresaSelecionadaId(novaEmpresa.id);
    setMostrarNovaEmpresa(false);
    setMenuAtivo("empresas");
    limparFormulario();
  }

  function salvarEdicaoEmpresa() {
    if (!empresaSelecionada) return;

    setEmpresas((prev) =>
      prev.map((empresa) =>
        empresa.id === empresaSelecionada.id
          ? {
              ...empresa,
              nome: novoNome,
              segmento: novoSegmento,
              responsavel: novoResponsavel,
              telefone: novoTelefone,
              email: novoEmail,
              cidade: novoCidade,
              etapa: novoEtapa,
              valor: Number(novoValor || 0),
              origem: novaOrigem,
            }
          : empresa
      )
    );

    setMostrarEditarEmpresa(false);
    limparFormulario();
  }

  function registrarAtividade() {
    if (!empresaSelecionada || !textoAtividade) return;

    const novaAtividade: Atividade = {
      id: Date.now(),
      empresaId: empresaSelecionada.id,
      texto: textoAtividade,
      data: "Agora",
    };

    setAtividades((prev) => [novaAtividade, ...prev]);

    setEmpresas((prev) =>
      prev.map((empresa) =>
        empresa.id === empresaSelecionada.id
          ? { ...empresa, ultimaInteracao: "Agora" }
          : empresa
      )
    );

    setTextoAtividade("");
    setMostrarRegistrarAtividade(false);
  }

  function avancarEtapa() {
    if (!empresaSelecionada) return;
    const indice = etapas.indexOf(empresaSelecionada.etapa);
    if (indice < etapas.length - 1) {
      const novaEtapa = etapas[indice + 1];
      setEmpresas((prev) =>
        prev.map((empresa) =>
          empresa.id === empresaSelecionada.id ? { ...empresa, etapa: novaEtapa } : empresa
        )
      );
    }
    setMostrarAcoes(false);
  }

  function voltarEtapa() {
    if (!empresaSelecionada) return;
    const indice = etapas.indexOf(empresaSelecionada.etapa);
    if (indice > 0) {
      const novaEtapa = etapas[indice - 1];
      setEmpresas((prev) =>
        prev.map((empresa) =>
          empresa.id === empresaSelecionada.id ? { ...empresa, etapa: novaEtapa } : empresa
        )
      );
    }
    setMostrarAcoes(false);
  }

  function excluirEmpresa() {
    if (!empresaSelecionada) return;
    const confirmar = window.confirm(`Excluir ${empresaSelecionada.nome}?`);
    if (!confirmar) return;

    const restantes = empresas.filter((empresa) => empresa.id !== empresaSelecionada.id);
    setEmpresas(restantes);
    setAtividades((prev) => prev.filter((a) => a.empresaId !== empresaSelecionada.id));

    if (restantes.length > 0) {
      setEmpresaSelecionadaId(restantes[0].id);
    }

    setMostrarAcoes(false);
  }

  function alternarTarefa(id: number) {
    setTarefas((prev) =>
      prev.map((tarefa) =>
        tarefa.id === id ? { ...tarefa, concluida: !tarefa.concluida } : tarefa
      )
    );
  }

  function abrirEditarMeta() {
    setMetaObjetivoInput(String(metaMensal.objetivo));
    setMetaFechadoInput(String(metaMensal.valorFechadoManual));
    setMostrarEditarMeta(true);
  }

  function salvarMeta() {
    setMetaMensal({
      objetivo: Number(metaObjetivoInput || 0),
      valorFechadoManual: Number(metaFechadoInput || 0),
    });
    setMostrarEditarMeta(false);
  }

  if (!carregado) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        Carregando CRM...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="grid min-h-screen grid-cols-1 xl:grid-cols-[270px_1fr]">
        <aside className="border-r border-zinc-900 bg-black p-5">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-bold text-zinc-950">
                AS
              </div>
              <div>
                <h1 className="text-base font-semibold">Agência Silva</h1>
                <p className="text-xs text-zinc-500">CRM Comercial</p>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <MenuButton
              label="Dashboard"
              active={menuAtivo === "dashboard"}
              onClick={() => setMenuAtivo("dashboard")}
            />
            <MenuButton
              label="Empresas"
              active={menuAtivo === "empresas"}
              onClick={() => setMenuAtivo("empresas")}
            />
            <MenuButton
              label="Pipeline"
              active={menuAtivo === "pipeline"}
              onClick={() => {
                setMenuAtivo("pipeline");
                setAbaInferior("pipeline");
              }}
            />
            <MenuButton
              label="Atividades"
              active={menuAtivo === "atividades"}
              onClick={() => {
                setMenuAtivo("atividades");
                setAbaInferior("atividades");
              }}
            />
            <MenuButton
              label="Relatórios"
              active={menuAtivo === "relatorios"}
              onClick={() => setMenuAtivo("relatorios")}
            />
          </div>

          <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">Meta mensal</span>
              <button
                onClick={abrirEditarMeta}
                className="rounded-xl border border-zinc-700 px-3 py-1 text-xs hover:bg-zinc-800"
              >
                Editar
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-zinc-500">Progresso</span>
              <span className="text-sm font-semibold">{percentualMeta}%</span>
            </div>

            <div className="mt-3 h-2.5 rounded-full bg-zinc-800">
              <div
                className="h-2.5 rounded-full bg-white"
                style={{ width: `${percentualMeta}%` }}
              />
            </div>

            <div className="mt-4 space-y-1 text-xs text-zinc-500">
              <p>Meta: {formatarMoeda(metaMensal.objetivo)}</p>
              <p>Fechado: {formatarMoeda(fechadosExibicao)}</p>
              <p>Faltam {formatarMoeda(faltanteMeta)} para bater a meta.</p>
            </div>
          </div>
        </aside>

        <main className="p-4 md:p-6">
          <div className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight">Painel comercial</h2>
                <p className="text-sm text-zinc-500">
                  Gestão de empresas, pipeline, tarefas e follow-ups.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar empresa, contato ou segmento"
                  className="min-w-[290px] rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-500"
                />
                <button
                  onClick={() => setBusca("")}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm font-medium hover:bg-zinc-800"
                >
                  Limpar filtro
                </button>
                <button
                  onClick={() => {
                    limparFormulario();
                    setMostrarNovaEmpresa(true);
                  }}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950"
                >
                  Nova empresa
                </button>
              </div>
            </div>

            {(menuAtivo === "dashboard" || menuAtivo === "relatorios") && (
              <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                <CardMetrica
                  titulo="Empresas ativas"
                  valor={String(empresas.length)}
                  detalhe="Base atual cadastrada"
                />
                <CardMetrica
                  titulo="Oportunidades"
                  valor={String(empresas.filter((i) => i.etapa !== "Fechado").length)}
                  detalhe="Em andamento"
                />
                <CardMetrica
                  titulo="Pipeline"
                  valor={formatarMoeda(pipelineAberto)}
                  detalhe="Valor em aberto"
                />
                <CardMetrica
                  titulo="Fechamentos"
                  valor={formatarMoeda(fechadosExibicao)}
                  detalhe="Receita fechada"
                />
              </section>
            )}

            {(menuAtivo === "dashboard" || menuAtivo === "empresas") && (
              <section className="grid grid-cols-1 gap-6 2xl:grid-cols-[1.05fr_0.95fr]">
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900">
                  <div className="border-b border-zinc-800 px-4 py-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold">Empresas</h3>
                      <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300">
                        {empresasFiltradas.length} registros
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-zinc-950 text-zinc-400">
                        <tr className="border-b border-zinc-800">
                          <th className="px-4 py-3 text-left font-medium">Empresa</th>
                          <th className="px-4 py-3 text-left font-medium">Contato</th>
                          <th className="px-4 py-3 text-left font-medium">Etapa</th>
                          <th className="px-4 py-3 text-left font-medium">Valor</th>
                          <th className="px-4 py-3 text-left font-medium">Último contato</th>
                        </tr>
                      </thead>
                      <tbody>
                        {empresasFiltradas.map((empresa) => {
                          const ativa = empresaSelecionada?.id === empresa.id;

                          return (
                            <tr
                              key={empresa.id}
                              onClick={() => setEmpresaSelecionadaId(empresa.id)}
                              className={`cursor-pointer border-b border-zinc-800 transition ${
                                ativa ? "bg-white/5" : "hover:bg-zinc-950"
                              }`}
                            >
                              <td className="px-4 py-4">
                                <div>
                                  <p className="font-semibold text-white">{empresa.nome}</p>
                                  <p className="text-xs text-zinc-500">{empresa.segmento}</p>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-zinc-300">{empresa.responsavel}</td>
                              <td className="px-4 py-4">
                                <span
                                  className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${corEtapa(
                                    empresa.etapa
                                  )}`}
                                >
                                  {empresa.etapa}
                                </span>
                              </td>
                              <td className="px-4 py-4 font-medium text-white">
                                {formatarMoeda(empresa.valor)}
                              </td>
                              <td className="px-4 py-4 text-zinc-400">{empresa.ultimaInteracao}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {empresaSelecionada && (
                  <div className="relative rounded-3xl border border-zinc-800 bg-zinc-900">
                    <div className="border-b border-zinc-800 px-5 py-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white font-bold text-zinc-950">
                            {empresaSelecionada.nome.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold">{empresaSelecionada.nome}</h3>
                            <p className="text-sm text-zinc-500">{empresaSelecionada.segmento}</p>
                          </div>
                        </div>

                        <div className="relative flex gap-2">
                          <button
                            onClick={abrirEditarEmpresa}
                            className="rounded-2xl border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
                          >
                            Editar
                          </button>

                          <button
                            onClick={() => setMostrarAcoes((prev) => !prev)}
                            className="rounded-2xl border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800"
                          >
                            Ações
                          </button>

                          {mostrarAcoes && (
                            <div className="absolute right-0 top-14 z-20 w-52 rounded-2xl border border-zinc-700 bg-zinc-950 p-2 shadow-xl">
                              <button
                                onClick={avancarEtapa}
                                className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-900"
                              >
                                Avançar etapa
                              </button>
                              <button
                                onClick={voltarEtapa}
                                className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-zinc-900"
                              >
                                Voltar etapa
                              </button>
                              <button
                                onClick={excluirEmpresa}
                                className="w-full rounded-xl px-3 py-2 text-left text-sm text-red-400 hover:bg-zinc-900"
                              >
                                Excluir empresa
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-zinc-800 px-5 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setAbaDetalhe("visao")}
                          className={`rounded-2xl px-4 py-2 text-sm ${
                            abaDetalhe === "visao"
                              ? "bg-white font-semibold text-zinc-950"
                              : "bg-zinc-950 text-zinc-300"
                          }`}
                        >
                          Visão geral
                        </button>
                        <button
                          onClick={() => setAbaDetalhe("historico")}
                          className={`rounded-2xl px-4 py-2 text-sm ${
                            abaDetalhe === "historico"
                              ? "bg-white font-semibold text-zinc-950"
                              : "bg-zinc-950 text-zinc-300"
                          }`}
                        >
                          Histórico
                        </button>
                        <button
                          onClick={() => setAbaDetalhe("dados")}
                          className={`rounded-2xl px-4 py-2 text-sm ${
                            abaDetalhe === "dados"
                              ? "bg-white font-semibold text-zinc-950"
                              : "bg-zinc-950 text-zinc-300"
                          }`}
                        >
                          Dados
                        </button>
                      </div>
                    </div>

                    <div className="p-5">
                      {abaDetalhe === "visao" && (
                        <div className="space-y-5">
                          <div className="grid gap-3 md:grid-cols-2">
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                              <p className="text-sm text-zinc-500">Responsável</p>
                              <p className="mt-1 font-medium">{empresaSelecionada.responsavel}</p>
                            </div>
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                              <p className="text-sm text-zinc-500">Origem</p>
                              <p className="mt-1 font-medium">{empresaSelecionada.origem}</p>
                            </div>
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                              <p className="text-sm text-zinc-500">Cidade</p>
                              <p className="mt-1 font-medium">{empresaSelecionada.cidade}</p>
                            </div>
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                              <p className="text-sm text-zinc-500">Valor estimado</p>
                              <p className="mt-1 font-medium">
                                {formatarMoeda(empresaSelecionada.valor)}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-zinc-500">Score comercial</p>
                              <p className="text-sm font-semibold">
                                {empresaSelecionada.score}/100
                              </p>
                            </div>
                            <div className="mt-3 h-3 rounded-full bg-zinc-800">
                              <div
                                className={`h-3 rounded-full ${scoreCor(empresaSelecionada.score)}`}
                                style={{ width: `${empresaSelecionada.score}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <h4 className="mb-3 text-sm font-semibold">Observações</h4>
                            <div className="space-y-2">
                              {empresaSelecionada.observacoes.map((item, index) => (
                                <div
                                  key={index}
                                  className="rounded-2xl border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-300"
                                >
                                  {item}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {abaDetalhe === "historico" && (
                        <div className="space-y-3">
                          {atividadesDaEmpresa.length === 0 && (
                            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-400">
                              Nenhuma atividade registrada.
                            </div>
                          )}

                          {atividadesDaEmpresa.map((atividade) => (
                            <div
                              key={atividade.id}
                              className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4"
                            >
                              <p className="font-medium">{atividade.texto}</p>
                              <p className="mt-1 text-sm text-zinc-500">{atividade.data}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {abaDetalhe === "dados" && (
                        <div className="space-y-3">
                          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                            <p className="text-sm text-zinc-500">Telefone</p>
                            <p className="mt-1 font-medium">{empresaSelecionada.telefone}</p>
                          </div>
                          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                            <p className="text-sm text-zinc-500">E-mail</p>
                            <p className="mt-1 font-medium">{empresaSelecionada.email}</p>
                          </div>
                          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
                            <p className="text-sm text-zinc-500">Cidade</p>
                            <p className="mt-1 font-medium">{empresaSelecionada.cidade}</p>
                          </div>
                        </div>
                      )}

                      <div className="mt-5 flex gap-3">
                        <button
                          onClick={() => setMostrarRegistrarAtividade(true)}
                          className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950"
                        >
                          Registrar atividade
                        </button>
                        <button
                          onClick={() =>
                            alert("Aqui você pode ligar uma proposta em PDF ou página comercial depois.")
                          }
                          className="flex-1 rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm"
                        >
                          Abrir proposta
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {(menuAtivo === "dashboard" ||
              menuAtivo === "pipeline" ||
              menuAtivo === "atividades") && (
              <section className="space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setAbaInferior("pipeline");
                      setMenuAtivo("pipeline");
                    }}
                    className={`rounded-2xl px-4 py-2 text-sm ${
                      abaInferior === "pipeline"
                        ? "bg-white font-semibold text-zinc-950"
                        : "bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    Pipeline
                  </button>
                  <button
                    onClick={() => {
                      setAbaInferior("atividades");
                      setMenuAtivo("atividades");
                    }}
                    className={`rounded-2xl px-4 py-2 text-sm ${
                      abaInferior === "atividades"
                        ? "bg-white font-semibold text-zinc-950"
                        : "bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    Atividades
                  </button>
                  <button
                    onClick={() => setAbaInferior("tarefas")}
                    className={`rounded-2xl px-4 py-2 text-sm ${
                      abaInferior === "tarefas"
                        ? "bg-white font-semibold text-zinc-950"
                        : "bg-zinc-900 text-zinc-300"
                    }`}
                  >
                    Tarefas
                  </button>
                </div>

                {abaInferior === "pipeline" && (
                  <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
                    {etapas.map((etapa) => (
                      <div key={etapa} className="rounded-3xl border border-zinc-800 bg-zinc-900 p-4">
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-sm font-semibold">{etapa}</h3>
                          <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300">
                            {empresas.filter((item) => item.etapa === etapa).length}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {empresas
                            .filter((item) => item.etapa === etapa)
                            .map((item) => (
                              <button
                                key={item.id}
                                onClick={() => {
                                  setEmpresaSelecionadaId(item.id);
                                  setMenuAtivo("empresas");
                                }}
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-4 text-left hover:bg-zinc-900"
                              >
                                <p className="font-semibold">{item.nome}</p>
                                <p className="mt-1 text-sm text-zinc-500">{item.responsavel}</p>
                                <div className="mt-3 flex items-center justify-between">
                                  <span className="text-sm font-semibold">
                                    {formatarMoeda(item.valor)}
                                  </span>
                                  <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
                                    {item.segmento}
                                  </span>
                                </div>
                              </button>
                            ))}
                        </div>
                      </div>
                    ))}
                  </section>
                )}

                {abaInferior === "atividades" && (
                  <div className="space-y-3">
                    {atividades.map((atividade) => {
                      const empresa = empresas.find((e) => e.id === atividade.empresaId);
                      return (
                        <div
                          key={atividade.id}
                          className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
                        >
                          <p className="font-medium">{atividade.texto}</p>
                          <p className="mt-1 text-sm text-zinc-500">
                            {empresa?.nome} • {atividade.data}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {abaInferior === "tarefas" && (
                  <div className="space-y-3">
                    {tarefas.map((tarefa) => (
                      <button
                        key={tarefa.id}
                        onClick={() => alternarTarefa(tarefa.id)}
                        className="flex w-full items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4 text-left hover:bg-zinc-800"
                      >
                        <div>
                          <p className="font-medium">{tarefa.titulo}</p>
                          <p className="mt-1 text-sm text-zinc-500">Prazo: {tarefa.prazo}</p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            tarefa.concluida
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {tarefa.concluida ? "Concluída" : "Pendente"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {menuAtivo === "relatorios" && (
              <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5">
                  <p className="text-sm text-zinc-400">Total de empresas</p>
                  <p className="mt-2 text-3xl font-semibold">{empresas.length}</p>
                </div>
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5">
                  <p className="text-sm text-zinc-400">Taxa de fechamento</p>
                  <p className="mt-2 text-3xl font-semibold">
                    {empresas.length
                      ? `${Math.round(
                          (empresas.filter((e) => e.etapa === "Fechado").length / empresas.length) *
                            100
                        )}%`
                      : "0%"}
                  </p>
                </div>
                <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5">
                  <p className="text-sm text-zinc-400">Atividades registradas</p>
                  <p className="mt-2 text-3xl font-semibold">{atividades.length}</p>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      {mostrarNovaEmpresa && (
        <Modal titulo="Nova empresa" onClose={() => setMostrarNovaEmpresa(false)}>
          <FormularioEmpresa
            novoNome={novoNome}
            setNovoNome={setNovoNome}
            novoSegmento={novoSegmento}
            setNovoSegmento={setNovoSegmento}
            novoResponsavel={novoResponsavel}
            setNovoResponsavel={setNovoResponsavel}
            novoTelefone={novoTelefone}
            setNovoTelefone={setNovoTelefone}
            novoEmail={novoEmail}
            setNovoEmail={setNovoEmail}
            novoCidade={novoCidade}
            setNovoCidade={setNovoCidade}
            novoEtapa={novoEtapa}
            setNovoEtapa={setNovoEtapa}
            novoValor={novoValor}
            setNovoValor={setNovoValor}
            novaOrigem={novaOrigem}
            setNovaOrigem={setNovaOrigem}
          />
          <div className="mt-4 flex gap-3">
            <button
              onClick={salvarNovaEmpresa}
              className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950"
            >
              Salvar
            </button>
            <button
              onClick={() => setMostrarNovaEmpresa(false)}
              className="flex-1 rounded-2xl border border-zinc-700 px-4 py-3 text-sm"
            >
              Cancelar
            </button>
          </div>
        </Modal>
      )}

      {mostrarEditarEmpresa && (
        <Modal titulo="Editar empresa" onClose={() => setMostrarEditarEmpresa(false)}>
          <FormularioEmpresa
            novoNome={novoNome}
            setNovoNome={setNovoNome}
            novoSegmento={novoSegmento}
            setNovoSegmento={setNovoSegmento}
            novoResponsavel={novoResponsavel}
            setNovoResponsavel={setNovoResponsavel}
            novoTelefone={novoTelefone}
            setNovoTelefone={setNovoTelefone}
            novoEmail={novoEmail}
            setNovoEmail={setNovoEmail}
            novoCidade={novoCidade}
            setNovoCidade={setNovoCidade}
            novoEtapa={novoEtapa}
            setNovoEtapa={setNovoEtapa}
            novoValor={novoValor}
            setNovoValor={setNovoValor}
            novaOrigem={novaOrigem}
            setNovaOrigem={setNovaOrigem}
          />
          <div className="mt-4 flex gap-3">
            <button
              onClick={salvarEdicaoEmpresa}
              className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950"
            >
              Atualizar
            </button>
            <button
              onClick={() => setMostrarEditarEmpresa(false)}
              className="flex-1 rounded-2xl border border-zinc-700 px-4 py-3 text-sm"
            >
              Cancelar
            </button>
          </div>
        </Modal>
      )}

      {mostrarRegistrarAtividade && (
        <Modal titulo="Registrar atividade" onClose={() => setMostrarRegistrarAtividade(false)}>
          <textarea
            value={textoAtividade}
            onChange={(e) => setTextoAtividade(e.target.value)}
            placeholder="Descreva a atividade realizada"
            className="min-h-[120px] w-full rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
          />
          <div className="mt-4 flex gap-3">
            <button
              onClick={registrarAtividade}
              className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950"
            >
              Salvar atividade
            </button>
            <button
              onClick={() => setMostrarRegistrarAtividade(false)}
              className="flex-1 rounded-2xl border border-zinc-700 px-4 py-3 text-sm"
            >
              Cancelar
            </button>
          </div>
        </Modal>
      )}

      {mostrarEditarMeta && (
        <Modal titulo="Editar meta mensal" onClose={() => setMostrarEditarMeta(false)}>
          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={metaObjetivoInput}
              onChange={(e) => setMetaObjetivoInput(e.target.value)}
              placeholder="Meta mensal"
              type="number"
              className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
            />
            <input
              value={metaFechadoInput}
              onChange={(e) => setMetaFechadoInput(e.target.value)}
              placeholder="Valor já fechado"
              type="number"
              className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
            />
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={salvarMeta}
              className="flex-1 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950"
            >
              Salvar meta
            </button>
            <button
              onClick={() => setMostrarEditarMeta(false)}
              className="flex-1 rounded-2xl border border-zinc-700 px-4 py-3 text-sm"
            >
              Cancelar
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Modal({
  titulo,
  children,
  onClose,
}: {
  titulo: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl rounded-3xl border border-zinc-800 bg-zinc-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">{titulo}</h3>
          <button
            onClick={onClose}
            className="rounded-xl border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-800"
          >
            Fechar
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormularioEmpresa(props: {
  novoNome: string;
  setNovoNome: (v: string) => void;
  novoSegmento: string;
  setNovoSegmento: (v: string) => void;
  novoResponsavel: string;
  setNovoResponsavel: (v: string) => void;
  novoTelefone: string;
  setNovoTelefone: (v: string) => void;
  novoEmail: string;
  setNovoEmail: (v: string) => void;
  novoCidade: string;
  setNovoCidade: (v: string) => void;
  novoEtapa: Etapa;
  setNovoEtapa: (v: Etapa) => void;
  novoValor: string;
  setNovoValor: (v: string) => void;
  novaOrigem: string;
  setNovaOrigem: (v: string) => void;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <input
        value={props.novoNome}
        onChange={(e) => props.setNovoNome(e.target.value)}
        placeholder="Nome da empresa"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <input
        value={props.novoSegmento}
        onChange={(e) => props.setNovoSegmento(e.target.value)}
        placeholder="Segmento"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <input
        value={props.novoResponsavel}
        onChange={(e) => props.setNovoResponsavel(e.target.value)}
        placeholder="Responsável"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <input
        value={props.novoTelefone}
        onChange={(e) => props.setNovoTelefone(e.target.value)}
        placeholder="Telefone"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <input
        value={props.novoEmail}
        onChange={(e) => props.setNovoEmail(e.target.value)}
        placeholder="E-mail"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <input
        value={props.novoCidade}
        onChange={(e) => props.setNovoCidade(e.target.value)}
        placeholder="Cidade"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <select
        value={props.novoEtapa}
        onChange={(e) => props.setNovoEtapa(e.target.value as Etapa)}
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none"
      >
        {etapas.map((etapa) => (
          <option key={etapa} value={etapa}>
            {etapa}
          </option>
        ))}
      </select>
      <input
        value={props.novoValor}
        onChange={(e) => props.setNovoValor(e.target.value)}
        placeholder="Valor"
        type="number"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500"
      />
      <input
        value={props.novaOrigem}
        onChange={(e) => props.setNovaOrigem(e.target.value)}
        placeholder="Origem"
        className="rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500 md:col-span-2"
      />
    </div>
  );
}