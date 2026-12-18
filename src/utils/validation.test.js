import assert from "node:assert/strict";
import { test } from "node:test";
import { initialFormValues, validateField, validateForm } from "./validation.js";

const validValues = {
  nombre: "Juan Pérez",
  email: "juan@example.com",
  telefono: "+51 987 654 321",
  ubicacion: "Chiclayo",
  servicio: "Hogar",
  mensaje: "Necesito información sobre el plan Essential.",
};

test("acepta un formulario completo y válido", () => {
  assert.deepEqual(validateForm(validValues), {});
});

test("detecta todos los campos obligatorios vacíos", () => {
  const errors = validateForm(initialFormValues);
  assert.deepEqual(Object.keys(errors).sort(), ["email", "nombre", "servicio", "ubicacion"]);
});

test("rechaza nombres con números y correos con formato incorrecto", () => {
  assert.match(validateField("nombre", "Juan123"), /solo letras/);
  assert.match(validateField("email", "juan@correo"), /correo válido/);
});

test("acepta teléfono vacío porque es opcional", () => {
  assert.equal(validateField("telefono", ""), "");
});

test("valida la cantidad de dígitos del teléfono", () => {
  assert.match(validateField("telefono", "+51 123"), /7 y 15 dígitos/);
  assert.equal(validateField("telefono", "+51 987 654 321"), "");
});

test("limita el mensaje a 500 caracteres", () => {
  assert.equal(validateField("mensaje", "a".repeat(500)), "");
  assert.match(validateField("mensaje", "a".repeat(501)), /500 caracteres/);
});

test("rechaza un servicio que no está en el catálogo", () => {
  assert.match(validateField("servicio", "Empresa"), /opción válida/);
});

test("recorta espacios antes de validar", () => {
  assert.equal(validateField("nombre", "  Ana  "), "");
  assert.deepEqual(validateForm({ ...validValues, ubicacion: "  " }).ubicacion, "Ingresa tu ciudad o distrito.");
});

test("el nombre debe incluir letras", () => {
  assert.ok(validateField("nombre", "--"));
});
