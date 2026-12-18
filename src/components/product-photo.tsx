"use client";

import { useState, useSyncExternalStore } from "react";
import { catalogImage, type CatalogItem } from "@/lib/conexao";
import { ProductIcon } from "@/components/product-icon";

/**
 * Foto do item (public/wishlist/<id>.jpg). Sem foto, mostra o ícone.
 * A foto só é pedida depois de abrir a página, para detectar com segurança as que ainda não existem.
 */
export function ProductPhoto({ item, iconClass, className = "" }: { item: Pick<CatalogItem, "id" | "brand" | "name" | "icon">; iconClass: string; className?: string }) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [failed, setFailed] = useState(false);
  if (mounted && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={catalogImage(item.id)} alt={`${item.brand} · ${item.name}`} loading="lazy" onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`} />
    );
  }
  return <ProductIcon name={item.icon} className={iconClass} />;
}
