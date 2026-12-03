import { getMembers, createMember, deleteMember, findMemberByDocument } from "./api.js";
import { validarSocio } from "./validators.js";

const lista = document.getElementById("lista-socios");
const mensaje = document.getElementById("mensaje");
const errorForm = document.getElementById("error-form");
const form = document.getElementById("form-inscripcion");
const btnEnviar = form.querySelector('button[type="submit"]');

function mostrarMensaje(texto) {
  mensaje.textContent = texto;
}

function renderSocios(socios) {
  lista.innerHTML = "";

  if (socios.length === 0) {
    mostrarMensaje("No hay socios registrados");
    return;
  }

  mostrarMensaje("");

  socios.forEach((socio) => {
    const item = document.createElement("div");

    const info = document.createElement("span");
    info.textContent = `${socio.name} - ${socio.document} - ${socio.plan} `;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Eliminar";
    btn.dataset.id = socio.id;

    item.append(info, btn);
    lista.appendChild(item);
  });
}

async function cargarSocios() {
  lista.innerHTML = "";
  mostrarMensaje("Cargando socios…");
  try {
    const socios = await getMembers();
    renderSocios(socios);
  } catch (error) {
    mostrarMensaje("No pudimos conectar con el servidor");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (btnEnviar.disabled) return;

  const nuevo = {
    name: form.nombre.value.trim(),
    document: form.documento.value.trim(),
    birthDate: form.nacimiento.value,
    plan: form.plan.value,
  };

  const validacion = validarSocio(nuevo);
  if (!validacion.ok) {
    errorForm.textContent = validacion.mensaje;
    return;
  }
  errorForm.textContent = "";

  btnEnviar.disabled = true;
  try {
    const existente = await findMemberByDocument(nuevo.document);
    if (existente) {
      errorForm.textContent = "Ya existe un socio con ese documento.";
      return;
    }

    await createMember(nuevo);
    form.reset();
    await cargarSocios();
  } catch (error) {
    mostrarMensaje("No pudimos conectar con el servidor");
  } finally {
    btnEnviar.disabled = false;
  }
});

lista.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;

  btn.disabled = true;
  try {
    await deleteMember(btn.dataset.id);
    await cargarSocios();
  } catch (error) {
    mostrarMensaje("No pudimos conectar con el servidor");
    btn.disabled = false;
  }
});

cargarSocios();
