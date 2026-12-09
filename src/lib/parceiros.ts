 /**
 * Cadastro de corretores parceiros (DEMONSTRAÇÃO).
 * Na integração, vira a tabela de corretores no banco, com a coluna `tier` (ga | haus)
 * e o vínculo com o credor do Sienge para conferir as vendas.
 */
import type { Tier } from "@/lib/tier-shared";

export type Partner = {
  id: string;
  name: string;
  cpf: string;
  creci: string;
  email: string;
  phone: string;
  birthday: string; // yyyy-mm-dd
  tier: Tier;
  /** Vendas encontradas no Sienge no ciclo (ajuda o admin a decidir a promoção). */
  salesInSienge: number;
  /** Ainda usa a senha provisória enviada pela Galvão. */
  mustChangePassword: boolean;
  active: boolean;
};

const p = (id: string, name: string, tier: Tier, sales: number, birthday: string, must = false): Partner => ({
  id, name, tier, salesInSienge: sales, birthday, mustChangePassword: must, active: true,
  cpf: "***.***.***-**", creci: `${10000 + Number(id.slice(1)) * 37}-PB`,
  email: `${name.split(" ")[0].toLowerCase()}@exemplo.com.br`, phone: "(83) 9****-****",
});

const PARTNERS: Partner[] = [
  p("p1", "Ana Beatriz Coutinho", "haus", 6, "1988-03-14"),
  p("p2", "Rafael Medeiros", "haus", 5, "1985-07-02"),
  p("p3", "Juliana Falcão", "haus", 4, "1991-12-20"),
  p("p4", "Thiago Brandão", "haus", 3, "1990-01-09"),
  p("p5", "Camila Nóbrega", "haus", 3, "1993-05-27"),
  p("p6", "Eduardo Vilar", "haus", 2, "1982-10-11"),
  p("p7", "Bruno Lino", "haus", 2, "1989-12-09"),
  p("p8", "Felipe Araújo", "ga", 1, "1994-08-18"),
  p("p9", "Marina Cavalcanti", "ga", 0, "1996-02-03", true),
  p("p10", "Pedro Ramalho", "ga", 0, "1987-12-15", true),
  p("p11", "Larissa Quirino", "ga", 0, "1998-06-30"),
];

export async function getPartners() {
  return PARTNERS;
}