function resultado(ok, mensaje = "") {
  return { ok, mensaje };
}

function partesFecha(texto) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return { anio, mes, dia };
}

function partesHoy(hoy) {
  return { anio: hoy.getFullYear(), mes: hoy.getMonth() + 1, dia: hoy.getDate() };
}

export function validarCamposObligatorios(member) {
  const campos = [member.name, member.document, member.birthDate, member.plan];
  const hayVacios = campos.some((c) => !String(c ?? "").trim());
  if (hayVacios) {
    return resultado(false, "Todos los campos son obligatorios.");
  }
  return resultado(true);
}

export function validarDocumento(document) {
  if (!/^\d{6,10}$/.test(String(document ?? ""))) {
    return resultado(false, "El documento debe contener solo números y tener entre 6 y 10 dígitos.");
  }
  return resultado(true);
}

export function validarFechaNoFutura(birthDate, hoy = new Date()) {
  const n = partesFecha(birthDate);
  const h = partesHoy(hoy);
  const esFutura =
    n.anio > h.anio ||
    (n.anio === h.anio && n.mes > h.mes) ||
    (n.anio === h.anio && n.mes === h.mes && n.dia > h.dia);
  if (esFutura) {
    return resultado(false, "La fecha de nacimiento no puede ser futura.");
  }
  return resultado(true);
}

export function validarMayorDeEdad(birthDate, hoy = new Date()) {
  const n = partesFecha(birthDate);
  const h = partesHoy(hoy);
  let edad = h.anio - n.anio;
  if (h.mes < n.mes || (h.mes === n.mes && h.dia < n.dia)) {
    edad--;
  }
  if (edad < 18) {
    return resultado(false, "Debe inscribirse con un acudiente en la recepción.");
  }
  return resultado(true);
}

export function validarSocio(member, hoy = new Date()) {
  const validaciones = [
    () => validarCamposObligatorios(member),
    () => validarDocumento(member.document),
    () => validarFechaNoFutura(member.birthDate, hoy),
    () => validarMayorDeEdad(member.birthDate, hoy),
  ];
  for (const validar of validaciones) {
    const r = validar();
    if (!r.ok) return r;
  }
  return resultado(true);
}
