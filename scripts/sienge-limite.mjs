// Faz UMA consulta leve ao Sienge e mostra o que ele diz sobre o limite de requisições.
// Não imprime a senha nem dados de clientes.
const sub = process.env.SIENGE_SUBDOMAIN;
const auth = "Basic " + Buffer.from(`${process.env.SIENGE_API_USER}:${process.env.SIENGE_API_PASSWORD}`).toString("base64");
const r = await fetch(`https://api.sienge.com.br/${sub}/public/api/v1/sales-contracts?limit=1&offset=0`, {
  headers: { Authorization: auth, Accept: "application/json" },
});
console.log("HTTP", r.status);
for (const [k, v] of r.headers) if (/retry|limit|remaining|reset|quota|date/i.test(k)) console.log(" ", k + ":", v);
const t = await r.text();
console.log("corpo:", t.slice(0, 300).replace(/\s+/g, " "));