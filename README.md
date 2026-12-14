# Ethic AI · Automatización de procesos e IA para pymes

Web profesional de Iván Herrero Galván: una landing orientada a que una pyme reserve el diagnóstico gratuito de 15 minutos, seis casos reales con vista general y vista técnica, y los textos legales.

## Tecnologías

- **HTML5** semántico, sin frameworks ni paso de compilación.
- **CSS** con un sistema de diseño compartido (`tokens.css`): tema oscuro con bandas más profundas, un solo acento, escala tipográfica fija y fuentes alojadas en local.
- **JavaScript** sin dependencias.

## Estructura

```text
├── index.html                  # Landing (11 bloques)
├── favicon.ico, robots.txt, sitemap.xml
├── legal/                      # Aviso legal, privacidad y cookies
├── projects/                   # Los seis casos: solo contenido y datos (window.SHOWCASE)
├── assets/
│   ├── css/
│   │   ├── tokens.css          # Sistema de diseño: color, tipografía, espaciado, botones, iconos
│   │   ├── styles.css          # Landing y páginas legales
│   │   └── showcase.css        # Componentes comunes de los casos
│   ├── js/
│   │   ├── site.js             # CONFIGURACIÓN (agenda, WhatsApp, formulario, analítica) y seguimiento
│   │   ├── script.js           # Landing: menú móvil, formulario
│   │   └── showcase.js         # Casos: vistas (#tecnica), pasos, diagrama, acordeón, caso anterior/siguiente
│   ├── fonts/                  # Inter y Outfit (woff2, licencia OFL)
│   └── img/                    # Isotipo, favicons e imágenes Open Graph (og/)
├── tools/
│   ├── icons.py                # Expande los iconos SVG en línea (Lucide)
│   └── images.py               # Regenera favicons e imágenes Open Graph
└── content/showcases/          # Fuentes de los casos (.md y .pdf); no se versiona
```

## Configuración

Todo lo que depende de cuentas externas está en `SITE_CONFIG`, al principio de `assets/js/site.js`. Mientras un valor esté vacío, la web funciona con la alternativa:

| Clave | Para qué | Si está vacía |
| --- | --- | --- |
| `bookingUrl` | Página de reservas de la agenda de citas de Google Calendar (o Cal.com / Calendly) | Los botones "Reservar" abren WhatsApp |
| `formEndpoint` | Endpoint de Formspree (o similar) | El formulario abre el correo del visitante con el mensaje preparado |
| `plausibleDomain` | Analítica sin cookies | No se mide nada |

Los botones de reserva llevan `data-booking` y `data-track="Reservar"`: con Plausible activo, cada clic se registra como evento con su ubicación.

La URL pública (`https://ivanher97.github.io/auditoria-ia/`) aparece en las etiquetas canónicas y Open Graph, en el JSON-LD, en `robots.txt` y en `sitemap.xml`. Si cambia el dominio, hay que sustituirla en esos sitios.

## Mantenimiento

- **Iconos:** en el HTML se escribe `<svg class="icon" data-icon="nombre"></svg>` (nombres de [lucide.dev](https://lucide.dev)) y se ejecuta `python tools/icons.py`.
- **Imágenes Open Graph y favicons:** `python tools/images.py` (requiere Pillow).
- **Contenido pendiente:** los huecos que faltan por rellenar están marcados con `class="todo"` (resaltados en amarillo) o con comentarios `Pendiente (material de Iván)`. Para listarlos:

  ```sh
  grep -rn 'class="todo"\|Pendiente (material' index.html projects legal
  ```

  No publicar mientras quede alguno.

## Desarrollado por

**Iván Herrero Galván** · Applied AI Engineer
- GitHub: [@ivanher97](https://github.com/ivanher97)
- Correo: ivan.herrero@proton.me
