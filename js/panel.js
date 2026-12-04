import { getMembers, createMember, deleteMember, findMemberByDocument } from "./api.js";
import { validarSocio } from "./validators.js";

const lista = document.getElementById("lista-socios");
const mensaje = document.getElementById("mensaje");
const form = document.getElementById("form-inscripcion");
const btnEnviar = form.querySelector('button[type="submit"]');

function mostrarMensaje(texto) {
  mensaje.textContent = texto;
}

function alertaError(titulo, texto) {
  return Swal.fire({ icon: "error", title: titulo, text: texto });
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
    btn.dataset.name = socio.name;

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
    await Swal.fire({
      icon: "warning",
      title: "Datos no válidos",
      text: validacion.mensaje,
    });
    return;
  }

  btnEnviar.disabled = true;
  try {
    const existente = await findMemberByDocument(nuevo.document);
    if (existente) {
      await Swal.fire({
        icon: "warning",
        title: "Documento repetido",
        text: "Ya existe un socio con ese documento.",
      });
      return;
    }

    await createMember(nuevo);
    form.reset();
    await cargarSocios();
    await Swal.fire({
      icon: "success",
      title: "Socio inscrito",
      text: `${nuevo.name} quedó inscrito correctamente.`,
    });
  } catch (error) {
    await alertaError("Error del servidor", "No pudimos conectar con el servidor");
  } finally {
    btnEnviar.disabled = false;
  }
});

lista.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;

  const confirmacion = await Swal.fire({
    icon: "question",
    title: "Eliminar socio",
    text: `¿Seguro que deseas eliminar a ${btn.dataset.name}?`,
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
  });
  if (!confirmacion.isConfirmed) return;

  btn.disabled = true;
  try {
    await deleteMember(btn.dataset.id);
    await cargarSocios();
  } catch (error) {
    btn.disabled = false;
    await alertaError("Error del servidor", "No pudimos conectar con el servidor");
  }
});

cargarSocios();
