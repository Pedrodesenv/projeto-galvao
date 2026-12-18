"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CAT_LABEL, type CatCategory, type CatalogItem } from "@/lib/conexao";
import { fmt, num } from "@/lib/admin-demo";
import { ProductPhoto } from "@/components/product-photo";
import { AHead, ATable, DemoLine, Toggle, useToast } from "./ui";

type Row = CatalogItem & { active: boolean };

export function WishlistAdmin({ initial }: { initial: CatalogItem[] }) {
  const params = useSearchParams();
  const { say, node } = useToast();
  const [items, setItems] = useState<Row[]>(initial.map((i) => ({ ...i, active: true })));
  const [form, setForm] = useState(params.get("novo") === "1");
  const [f, setF] = useState({ marca: "", nome: "", cat: "relogios" as CatCategory, pts: "", ativo: true, limite: false });
  const invalid = !f.marca.trim() || !f.nome.trim() || !num(f.pts);
  const active = items.filter((i) => i.active).length;

  return (
    <>
      <AHead eyebrow="Wishlist GA" title="Catálogo de premiações"
        sub={`${items.length} itens · ${active} ativos na vitrine · itens desativados saem da vitrine sem afetar pedidos em andamento.`}
        action={<button className="a-btn" type="button" onClick={() => setForm(true)}>Adicionar produto</button>} />
      {form && (
        <section className="a-form">
          <h2 className="text-[17px] font-semibold">Novo produto</h2>
          <div className="a-fgrid">
            <label className="a-lbl">Marca<input className="a-field" placeholder="Ex.: Montblanc" value={f.marca} onChange={(e) => setF({ ...f, marca: e.target.value })} /></label>
            <label className="a-lbl">Nome do item<input className="a-field" placeholder="Ex.: Caneta Meisterstück" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></label>
            <label className="a-lbl">Categoria<select className="a-field" value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value as CatCategory })}>
              {(Object.keys(CAT_LABEL) as CatCategory[]).map((k) => <option key={k} value={k}>{CAT_LABEL[k]}</option>)}</select></label>
            <label className="a-lbl">Pontos<input className="a-field" inputMode="numeric" placeholder="Ex.: 3825" value={f.pts} onChange={(e) => setF({ ...f, pts: e.target.value })} /></label>
          </div>
          <label className="a-lbl">Descrição<textarea className="a-field" placeholder="Detalhes do item" /></label>
          <div className="a-fgrid">
            <label className="a-lbl">Variações (separadas por vírgula)<input className="a-field" placeholder="Ex.: Tamanho: 75, 80, 85" /></label>
            <div className="a-lbl">Foto do produto<span className="a-upload">Enviar foto (fundo claro)</span></div>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="a-check"><input type="checkbox" checked={f.limite} onChange={(e) => setF({ ...f, limite: e.target.checked })} />Premiação com valor-limite (viagens, hospedagens)</label>
            <label className="a-check"><input type="checkbox" checked={f.ativo} onChange={(e) => setF({ ...f, ativo: e.target.checked })} />Ativo na vitrine</label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="a-btn" type="button" disabled={invalid} onClick={() => {
              setItems([...items, { id: `p${Date.now()}`, brand: f.marca, name: f.nome, category: f.cat, points: num(f.pts), desc: "", icon: "bag", limited: f.limite, active: f.ativo }]);
              setForm(false); setF({ ...f, marca: "", nome: "", pts: "" }); say("Produto adicionado à Wishlist GA.");
            }}>Salvar produto</button>
            <button className="a-btn2" type="button" onClick={() => setForm(false)}>Cancelar</button>
          </div>
        </section>
      )}
      <ATable minWidth={900} head={["", "Item", "Categoria", "Pontos", "Na vitrine", "Ações"]}>
        {items.map((p) => (
          <tr key={p.id}>
            <td className="w-[72px]"><span className="grid size-11 place-items-center overflow-hidden bg-surface-2 text-muted"><ProductPhoto item={p} iconClass="size-7" /></span></td>
            <td><span className="a-eyebrow block">{p.brand}</span><span className="mt-0.5 block font-semibold">{p.name}</span></td>
            <td className="text-[13px]">{CAT_LABEL[p.category]}</td>
            <td className="font-bold">{fmt(p.points)}</td>
            <td><Toggle on={p.active} label={`${p.active ? "Ocultar" : "Exibir"} ${p.name} na vitrine`} onClick={() => setItems(items.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x)))} /></td>
            <td><div className="flex flex-wrap gap-1.5">
              <button className="a-btn2 a-sm" type="button" onClick={() => say("Na versão final, abre o formulário de edição.")}>Editar</button>
              <button className="a-btn2 a-sm" type="button" onClick={() => { setItems(items.filter((x) => x.id !== p.id)); say("Produto removido do catálogo."); }}>Remover</button>
            </div></td>
          </tr>
        ))}
      </ATable>
      <DemoLine />
      {node}
    </>
  );
}
