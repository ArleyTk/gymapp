import { API_URL } from "./config.js";

const MEMBERS_URL = `${API_URL}/members`;

export async function getMembers() {
  const res = await fetch(MEMBERS_URL);
  if (!res.ok) {
    throw new Error(`No se pudo obtener la lista de socios (HTTP ${res.status})`);
  }
  return res.json();
}

export async function createMember(member) {
  const res = await fetch(MEMBERS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(member),
  });
  if (!res.ok) {
    throw new Error(`No se pudo crear el socio (HTTP ${res.status})`);
  }
  return res.json();
}

export async function deleteMember(id) {
  const res = await fetch(`${MEMBERS_URL}/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`No se pudo eliminar el socio (HTTP ${res.status})`);
  }
}

export async function findMemberByDocument(document) {
  const res = await fetch(`${MEMBERS_URL}?document=${encodeURIComponent(document)}`);
  if (!res.ok) {
    throw new Error(`No se pudo consultar el documento (HTTP ${res.status})`);
  }
  const resultados = await res.json();
  return resultados.length > 0 ? resultados[0] : null;
}
