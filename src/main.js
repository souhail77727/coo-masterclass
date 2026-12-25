/* Point d'entrée. L'ordre compte : les moteurs, puis le contenu, puis la correction, puis l'interface. */
import "@fontsource/rubik/latin-700.css";
import "@fontsource/rubik/latin-900.css";
import "@fontsource-variable/inter/wght.css";
import "./styles/app.css";
import "./donnees.js";
import { start } from "./app/routeur.js";

start();
