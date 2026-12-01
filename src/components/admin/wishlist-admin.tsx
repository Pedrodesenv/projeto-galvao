"use client";
import { useState } from "react";
import { CAT_LABEL, nf, type CatCategory, type CatalogItem } from "@/lib/conexao";
import { DemoNote, Section } from "./admin-header";

type Row = CatalogItem & { active: boolean };

export function WishlistAdmin({ initial }: { initial: CatalogItem[] }) {
  const [items, setItems] = useState<Row[]>(initial.map((i) => ({ ...i, active: true })));
  const [f, setF] = useState({ brand: "", name: "", points: 0, category: "casa" as CatCategory });
  const patch = (id: string, p: Partial<Row>) => setItems(items.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setItems([...items, { id: `i-${Date.now()}`, ...f, active: true }].sort((a, b) => a.points - b.points));
    setF({ brand: "", name: "", points: 0, category: "casa" });
  };

  return (
    <>
      <DemoNote />
      <Section title="Novo item" className="mb-4"><form onSubmit={add} className="grid gap-4 md:grid-cols-[1fr_2fr_140px_200px_auto] md:items-end">
        <div><label className="label">Marca</label><input required className="input" value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} /></div>
        <div><label className="label">Item</label><input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Pontos</label><input type="number" min={1} required className="input" value={f.points || ""} onChange={(e) => setF({ ...f, points: Number(e.target.value) })} /></div>
        <div><label className="label">Categoria</label>
          <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as CatCategory })}>
            {(Object.keys(CAT_LABEL) as CatCategory[]).map((k) => <option key={k} value={k}>{CAT_LABEL[k]}</option>)}</select></div>
        <button className="btn">Adicionar</button>
      </form></Section>

      <Section title="Itens do catálogo"><div className="overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="th">Marca</th><th className="th">Item</th><th className="th">Categoria</th><th className="th text-right">Pontos</th><th className="th">Status</th><th className="th" /></tr></thead>
          <tbody className="divide-y divide-line">
            {items.map((i) => (
              <tr key={i.id} className={i.active ? "" : "opacity-50"}>
                <td className="td text-muted">{i.brand}</td>
                <td className="td font-semibold">{i.name}{i.limited && <span className="ml-2 text-[10px] uppercase text-muted">1 por corretor</span>}</td>
                <td className="td">{CAT_LABEL[i.category]}</td>
                <td className="td text-right">
                  <input type="number" className="input w-28 text-right" value={i.points} onChange={(e) => patch(i.id, { points: Number(e.target.value) })} />
                </td>
                <td className="td">{i.active ? "Ativo" : "Oculto"}</td>
                <td className="td space-x-3 text-right text-xs">
                  <button className="underline" onClick={() => patch(i.id, { active: !i.active })}>{i.active ? "Ocultar" : "Mostrar"}</button>
                  <button className="underline" onClick={() => setItems(items.filter((x) => x.id !== i.id))}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="mt-3 border-t border-line pt-3 text-xs text-muted">{items.length} itens · {nf(items.filter((i) => i.active).length)} visíveis para os corretores</p>
      </Section>
    </>
  );
}