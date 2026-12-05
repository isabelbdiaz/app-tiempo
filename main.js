const API_KEY = "bd9aa028ec89e4ed3056e44ba0baa726";

const formulario = document.getElementById("formulario");

// Buscar
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); 
  const ciudad = document.getElementById("ciudad").value;
  buscar(ciudad);
});

// Pedir los datos a la API
async function buscar(ciudad) {
  try {
    // Tiempo actual
    const urlActual = `https://api.openweathermap.org/data/2.5/weather?q=${ciudad}&appid=${API_KEY}&units=metric&lang=es`;
    const respuestaActual = await fetch(urlActual);
    const actual = await respuestaActual.json();
    console.log("ACTUAL", actual); 

    // Errores de la API 
    if (actual.cod == 401) {
      mostrarError("La API key no es válida o todavía no está activada.");
      return;
    }
    if (actual.cod != 200) {
      mostrarError("No se ha encontrado esa ciudad. Revisa cómo está escrita.");
      return;
    }

    // Pronóstico 
    const urlPronostico = `https://api.openweathermap.org/data/2.5/forecast?q=${ciudad}&appid=${API_KEY}&units=metric&lang=es`;
    const respuestaPronostico = await fetch(urlPronostico);
    const pronostico = await respuestaPronostico.json();
    console.log("PRONÓSTICO", pronostico);

    mostrarActual(actual);
    mostrarPronostico(pronostico);
  } catch (error) {
    mostrarError("No se ha podido conectar. Revisa tu conexión a internet.");
  }
}

// Enseñar el tiempo actual
function mostrarActual(datos) {
  const tiempo = datos.weather[0];
  const viento = Math.round(datos.wind.speed * 3.6); // la API da m/s, lo pasé a km/h

  document.getElementById("actual").innerHTML = `
    <h2>${datos.name}</h2>
    <div class="ahora">
      <img src="https://openweathermap.org/img/wn/${tiempo.icon}@2x.png" alt="${tiempo.description}">
      <p class="temperatura">${Math.round(datos.main.temp)}°C</p>
    </div>
    <p>${tiempo.description}</p>
    <div class="detalles">
      <p>Humedad: <strong>${datos.main.humidity} %</strong></p>
      <p>Viento: <strong>${viento} km/h</strong></p>
    </div>
  `;

  document.body.className = tiempo.main;
}

// Enseñar los próximos 4 días
function mostrarPronostico(datos) {
  const contenedor = document.getElementById("dias");
  contenedor.innerHTML = "";
  const hoy = nombreDia(new Date());

  // Me quedo con un dato por día (el de las 12:00)
  const mediodias = datos.list.filter(
    (dato) => dato.dt_txt.includes("12:00:00") && nombreDia(new Date(dato.dt * 1000)) != hoy
  );

  // Enseño los 4 primeros
  mediodias.slice(0, 4).forEach((dato) => {
    contenedor.innerHTML += `
      <div class="dia">
        <h3>${nombreDia(new Date(dato.dt * 1000))}</h3>
        <img src="https://openweathermap.org/img/wn/${dato.weather[0].icon}@2x.png" alt="${dato.weather[0].description}">
        <p><strong>${Math.round(dato.main.temp)}°C</strong></p>
        <p>${dato.weather[0].description}</p>
      </div>
    `;
  });

  document.getElementById("pronostico").hidden = false;
}

// Devuelve el nombre del día de la semana ("lunes", "martes"...)
function nombreDia(fecha) {
  return fecha.toLocaleDateString("es-ES", { weekday: "long" });
}

// Muestra un mensaje de error y oculta el pronóstico
function mostrarError(mensaje) {
  document.getElementById("actual").innerHTML = `<p class="error">${mensaje}</p>`;
  document.getElementById("pronostico").hidden = true;
  document.body.className = "";
}
