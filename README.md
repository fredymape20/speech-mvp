# NexoVoz - Asistente de Voz Minimalista

![Status](https://img.shields.io/badge/status-MVP-blue)
![Angular](https://img.shields.io/badge/Angular-17+-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4+-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 Descripción

**NexoVoz** es una aplicación web de asistente de voz minimalista que permite capturar pensamientos hablados mediante transcripción en tiempo real. Utilizando la API Web Speech nativa del navegador, NexoVoz convierte voz a texto al instante, permitiendo a los usuarios documentar ideas, notas y conversaciones sin necesidad de escribir.

### Características Principales

✨ **Transcripción en Tiempo Real**

- Conversión de voz a texto usando Web Speech API
- Visualización de transcripciones parciales mientras hablas
- Consolidación automática en texto final al pausar
- Edición manual de transcripciones para correcciones

💾 **Gestión de Sesiones**

- Guardado automático de sesiones de transcripción
- Persistencia mediante backend API REST
- Sincronización periódica durante la transcripción
- Recuperación de sesiones al volver a la aplicación

📚 **Historial Completo**

- Navegación por todas las sesiones anteriores
- Búsqueda y filtrado de sesiones
- Vista previa con metadatos (fecha, duración, palabras)
- Eliminación segura con confirmación

📤 **Exportación Flexible**

- Exportar sesiones en formato TXT (texto plano)
- Exportar sesiones en formato JSON (con metadatos completos)
- Exportación rápida desde el historial o detalles de sesión

⌨️ **Atajos de Teclado**

- `Ctrl/Cmd + M`: Iniciar/Detener grabación
- `Ctrl/Cmd + S`: Guardar sesión
- `Ctrl/Cmd + K`: Limpiar transcripción
- Navegación eficiente sin usar el mouse

## 🛠️ Tecnologías Utilizadas

### Frontend

- **Angular 17+** - Framework principal con componentes standalone
- **TypeScript 5.4+** - Lenguaje con tipado estricto
- **Angular Signals** - Gestión de estado reactivo
- **SCSS** - Preprocesador CSS para estilos
- **RxJS** - Programación reactiva para llamadas HTTP

### APIs y Navegador

- **Web Speech API** - Reconocimiento de voz nativo del navegador
- **HttpClient** - Comunicación con backend REST API

### Herramientas de Desarrollo

- **Angular CLI** - Herramientas de desarrollo y build
- **Jasmine + Karma** - Testing unitario
- **TypeScript Compiler** - Compilación y verificación de tipos

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** 18.x o superior ([Descargar aquí](https://nodejs.org/))
- **npm** 9.x o superior (incluido con Node.js)
- **Git** ([Descargar aquí](https://git-scm.com/))
- **Chrome** o **Edge** (navegadores oficialmente soportados)
- **Backend API** corriendo en `http://localhost:5000/api` (ASP.NET Core)

### Extensiones Recomendadas para VS Code

```json
{
  "recommendations": [
    "angular.ng-template",
    "johnpapa.angular2",
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "streetsidesoftware.code-spell-checker",
    "eamodio.gitlens"
  ]
}
```

## 🚀 Instalación

### 1. Clonar el Repositorio

```bash
git clone <url-del-repositorio>
cd Speech
```

### 2. Instalar Dependencias

```bash
cd nexovoz-frontend
npm install
```

Este comando instalará todas las dependencias listadas en `package.json`, incluyendo:

- Angular framework y sus módulos
- TypeScript y sus definiciones de tipos
- Herramientas de desarrollo y testing

## ⚙️ Configuración

### Variables de Entorno

El proyecto utiliza dos archivos de configuración de entorno:

#### Desarrollo (`src/environments/environment.ts`)

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:5000/api",
};
```

#### Producción (`src/environments/environment.prod.ts`)

```typescript
export const environment = {
  production: true,
  apiUrl: "https://tu-api-produccion.com/api",
};
```

**Importante**: Asegúrate de que el backend ASP.NET Core esté corriendo en la URL configurada antes de iniciar el frontend.

### Configuración del Backend

El frontend espera que el backend exponga los siguientes endpoints:

- `POST /api/sessions` - Crear nueva sesión
- `GET /api/sessions` - Obtener todas las sesiones
- `GET /api/sessions/{id}` - Obtener sesión específica
- `PUT /api/sessions/{id}` - Actualizar sesión
- `DELETE /api/sessions/{id}` - Eliminar sesión
- `POST /api/sessions/{id}/export` - Exportar sesión

Ver más detalles en: [`specs/001-frontend-mvp/contracts/backend-api.md`](specs/001-frontend-mvp/contracts/backend-api.md)

## 🏃 Ejecución Local

### Modo Desarrollo

```bash
cd nexovoz-frontend
npm start
```

Esto iniciará el servidor de desarrollo en `http://localhost:4200/`. La aplicación se recargará automáticamente cuando realices cambios en los archivos fuente.

### Modo Desarrollo con Watch

```bash
npm run watch
```

Compila el proyecto en modo desarrollo y observa cambios sin servir la aplicación.

### Build de Producción

```bash
npm run build
```

Genera los archivos optimizados para producción en la carpeta `dist/`. Los archivos estarán minificados y optimizados para el mejor rendimiento.

## 📜 Scripts Disponibles

| Script          | Comando         | Descripción                                  |
| --------------- | --------------- | -------------------------------------------- |
| **Iniciar**     | `npm start`     | Inicia servidor de desarrollo en puerto 4200 |
| **Build**       | `npm run build` | Compila el proyecto para producción          |
| **Watch**       | `npm run watch` | Compila en modo watch sin servir             |
| **Test**        | `npm test`      | Ejecuta tests unitarios con Karma            |
| **Angular CLI** | `npm run ng`    | Ejecuta comandos de Angular CLI              |

### Comandos Angular CLI Útiles

```bash
# Generar un nuevo componente
npm run ng generate component features/mi-componente

# Generar un nuevo servicio
npm run ng generate service core/services/mi-servicio

# Generar un nuevo pipe
npm run ng generate pipe shared/pipes/mi-pipe

# Ver todas las opciones de generación
npm run ng generate --help
```

## 📁 Estructura del Proyecto

```
Speech/
├── nexovoz-frontend/          # Aplicación Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/          # Servicios singleton y lógica central
│   │   │   │   ├── models/    # Modelos TypeScript
│   │   │   │   ├── services/  # Servicios de negocio
│   │   │   │   ├── stores/    # Gestión de estado con Signals
│   │   │   │   ├── tokens/    # Tokens de inyección
│   │   │   │   └── utils/     # Utilidades y helpers
│   │   │   ├── features/      # Módulos de características
│   │   │   │   ├── assistant/ # Página principal de transcripción
│   │   │   │   ├── history/   # Historial de sesiones
│   │   │   │   ├── session-detail/ # Detalles de sesión
│   │   │   │   └── settings/  # Configuración de la app
│   │   │   └── shared/        # Componentes y utilidades compartidas
│   │   │       ├── components/
│   │   │       ├── directives/
│   │   │       ├── pipes/
│   │   │       └── utils/
│   │   ├── assets/            # Recursos estáticos
│   │   │   └── styles/        # Estilos globales y variables
│   │   └── environments/      # Configuración por entorno
│   ├── angular.json           # Configuración de Angular
│   ├── package.json           # Dependencias y scripts
│   └── tsconfig.json          # Configuración de TypeScript
│
└── specs/                     # Especificaciones del proyecto
    └── 001-frontend-mvp/
        ├── spec.md            # Especificación de características
        ├── plan.md            # Plan de implementación técnico
        ├── tasks.md           # Lista de tareas de desarrollo
        ├── data-model.md      # Modelo de datos
        ├── quickstart.md      # Guía de inicio rápido
        ├── research.md        # Investigación técnica
        ├── checklists/        # Listas de verificación
        └── contracts/         # Contratos de API y servicios
```

## 🧪 Testing

### Tests Unitarios

```bash
npm test
```

Ejecuta los tests unitarios usando Jasmine y Karma. Los tests se ejecutan en Chrome headless y generan reportes de cobertura.

### Escribir Tests

Los archivos de test están ubicados junto a sus componentes/servicios con extensión `.spec.ts`:

```
mi-componente/
├── mi-componente.component.ts
├── mi-componente.component.html
├── mi-componente.component.scss
└── mi-componente.component.spec.ts
```

## 🌐 Navegadores Soportados

### Oficialmente Soportados (MVP)

- ✅ **Google Chrome** (Desktop) - Versiones recientes
- ✅ **Microsoft Edge** (Desktop) - Versiones recientes

### Requisitos del Navegador

- Soporte para Web Speech API
- JavaScript habilitado
- Acceso a micrófono
- Conexión a internet

### Navegadores No Soportados en MVP

- ❌ Firefox (no soporta Web Speech API de forma estándar)
- ❌ Safari (soporte limitado de Web Speech API)
- ❌ Navegadores móviles (no incluidos en MVP)

## 🎯 Funcionalidades Principales

### 1. Asistente de Voz (`/assistant`)

- Iniciar/detener transcripción con botón de micrófono
- Ver transcripción parcial en tiempo real
- Editar transcripción final manualmente
- Guardar sesión en el backend
- Limpiar transcripción actual
- Indicadores visuales de estado (escuchando/pausado/error)

### 2. Historial (`/history`)

- Lista de todas las sesiones guardadas
- Búsqueda y filtrado de sesiones
- Vista de tarjetas con metadata
- Exportación rápida (TXT/JSON)
- Eliminación de sesiones
- Navegación a detalles de sesión

### 3. Detalles de Sesión (`/session/:id`)

- Visualización completa de la sesión
- Lista de segmentos de transcripción
- Estadísticas (duración, palabras, caracteres)
- Exportación en múltiples formatos
- Edición de transcripción
- Navegación de regreso al historial

### 4. Configuración (`/settings`)

- Configuración de idioma de reconocimiento
- Atajos de teclado personalizables (futura)
- Preferencias de interfaz (futura)

## 🔑 Atajos de Teclado

| Atajo   | Windows/Linux | macOS     | Acción                    |
| ------- | ------------- | --------- | ------------------------- |
| Grabar  | `Ctrl + M`    | `Cmd + M` | Iniciar/Detener grabación |
| Guardar | `Ctrl + S`    | `Cmd + S` | Guardar sesión actual     |
| Limpiar | `Ctrl + K`    | `Cmd + K` | Limpiar transcripción     |

## 📊 Objetivos de Rendimiento

- ⚡ **Transcripción parcial**: < 2s desde inicio de voz
- ⚡ **Consolidación final**: < 1s después de pausa
- ⚡ **Guardado de sesión**: < 3s con red normal
- ⚡ **Carga de historial**: < 2s para 100 sesiones
- ⚡ **Exportación**: < 5s para 10k palabras
- ⚡ **Respuesta de UI**: < 100ms para ediciones manuales
- ⚡ **Sesiones largas**: Soporta 2 horas continuas sin degradación

## 🐛 Solución de Problemas

### El micrófono no funciona

1. Verifica permisos del navegador para acceso al micrófono
2. Asegúrate de usar Chrome o Edge
3. Comprueba que el micrófono esté conectado y funcionando

### No se guardan las sesiones

1. Verifica que el backend esté corriendo en `http://localhost:5000/api`
2. Revisa la consola del navegador para errores de red
3. Confirma que el backend esté configurado con CORS habilitado

### La transcripción no aparece

1. Habla claramente y con volumen adecuado
2. Verifica el idioma configurado (español por defecto)
3. Comprueba la conexión a internet (Web Speech API requiere conexión)

### Errores de compilación

1. Elimina `node_modules` y `package-lock.json`
2. Ejecuta `npm install` nuevamente
3. Verifica que Node.js sea versión 18+ con `node --version`

## 🗺️ Roadmap

### ✅ MVP (Actual)

- [x] Transcripción en tiempo real
- [x] Gestión de sesiones
- [x] Historial de sesiones
- [x] Exportación TXT/JSON
- [x] Atajos de teclado básicos

### 🔮 Futuras Características

- [ ] Soporte para más navegadores (Firefox, Safari)
- [ ] Modo offline con almacenamiento local
- [ ] Autenticación y multi-usuario
- [ ] Tema oscuro
- [ ] Soporte móvil
- [ ] Exportación a PDF y DOCX
- [ ] Búsqueda de texto completo en sesiones
- [ ] Etiquetas y categorías para sesiones
- [ ] Análisis de sentimiento
- [ ] Integración con servicios de nube (Google Drive, OneDrive)

## 📄 Documentación Adicional

Para más detalles técnicos, consulta:

- **[Especificación Completa](specs/001-frontend-mvp/spec.md)** - Historias de usuario y requisitos funcionales
- **[Plan de Implementación](specs/001-frontend-mvp/plan.md)** - Arquitectura técnica y decisiones de diseño
- **[Modelo de Datos](specs/001-frontend-mvp/data-model.md)** - Estructuras de datos y contratos
- **[Guía de Inicio Rápido](specs/001-frontend-mvp/quickstart.md)** - Configuración paso a paso para desarrolladores
- **[Contratos de API](specs/001-frontend-mvp/contracts/)** - Especificaciones de integración

## 👥 Contribución

Este es un proyecto personal en desarrollo MVP. Si deseas contribuir:

1. Haz fork del repositorio
2. Crea una rama para tu característica (`git checkout -b feature/mi-caracteristica`)
3. Realiza commits con mensajes descriptivos
4. Haz push a tu rama (`git push origin feature/mi-caracteristica`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo licencia MIT. Ver archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- Angular Team por el excelente framework
- Comunidad de código abierto
- Web Speech API specification contributors

---

**Desarrollado con ❤️ usando Angular y TypeScript**

¿Preguntas o problemas? Abre un [issue](../../issues) en GitHub.
